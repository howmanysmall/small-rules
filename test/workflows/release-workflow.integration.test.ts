import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { describe, it, onTestFinished } from "vitest";
import { type } from "arktype";
import { parseYAML } from "confbox";
import { $ } from "zx";

const TAR_BLOCK_SIZE = 512;

const RELEASE_YAML = await readFile(".github/workflows/release.yaml", "utf8");

const PACKAGE_JSON = await readFile("package.json", "utf8");

const gunzipAsync = promisify(gunzip);

const isSteps = type({
	"name?": "string | undefined",
	"run?": "string | undefined",
})
	.readonly()
	.array()
	.readonly();

const isPublish = type({
	"steps?": isSteps.or("undefined"),
}).readonly();

const isWorkflow = type({
	"concurrency?": type({
		"cancel-in-progress?": "boolean | undefined",
		"group?": "string | undefined",
	})
		.readonly()
		.or("undefined"),
	"jobs?": type({
		"publish?": isPublish.or("undefined"),
	})
		.readonly()
		.or("undefined"),
}).readonly();

const isDependencyMap = type("Record<string, string>").readonly().or("undefined");

const isRuntimeDependencies = type({
	"dependencies?": isDependencyMap,
	"optionalDependencies?": isDependencyMap,
	"peerDependencies?": isDependencyMap,
}).readonly();

const isWorkspacePackages = type({ name: "string" }).readonly().array().readonly();

const isPackageScripts = type({
	"scripts?": type({
		"prepublish?": "string | undefined",
		"prepublishOnly?": "string | undefined",
	})
		.readonly()
		.or("undefined"),
}).readonly();

async function readPackageManifestAsync(archivePath: string): Promise<string> {
	const archive = await gunzipAsync(await readFile(archivePath));

	let offset = 0;

	while (offset < archive.length) {
		const header = archive.subarray(offset, offset + TAR_BLOCK_SIZE);
		const path = header.subarray(0, 100).toString("utf8").replaceAll("\0", "");
		const size = Number.parseInt(header.subarray(124, 136).toString("utf8"), 8);
		const contentOffset = offset + TAR_BLOCK_SIZE;

		if (path === "package/package.json") {
			return archive.subarray(contentOffset, contentOffset + size).toString("utf8");
		}

		offset = contentOffset + Math.ceil(size / TAR_BLOCK_SIZE) * TAR_BLOCK_SIZE;
	}

	const error = new Error("Packed archive does not contain package/package.json");

	Error.captureStackTrace(error, readPackageManifestAsync);

	throw error;
}

async function packManifestAsync(): Promise<string> {
	const destination = await mkdtemp(nodePath.join(tmpdir(), "small-rules-pack-"));

	// oxlint-disable-next-line flawless/prefer-vitest-local-context -- no lol
	onTestFinished(async () => rm(destination, { force: true, recursive: true }));

	await $`pnpm pack --pack-destination ${destination}`;

	const archiveNames = await readdir(destination);

	const archives = archiveNames.filter((name) => name.endsWith(".tgz"));

	if (archives.length !== 1) {
		const error = new Error(`Expected one packed archive, found ${archives.length}`);

		Error.captureStackTrace(error, packManifestAsync);

		throw error;
	}

	return readPackageManifestAsync(nodePath.join(destination, archives[0]!));
}

function getRuntimeDependencyNames(manifest: string): ReadonlyArray<string> {
	const { dependencies, optionalDependencies, peerDependencies } = isRuntimeDependencies.assert(JSON.parse(manifest));

	return [dependencies, optionalDependencies, peerDependencies].flatMap((map) => Object.keys(map ?? {}));
}

async function getWorkspacePackageNamesAsync(): Promise<ReadonlySet<string>> {
	const { stdout } = await $`pnpm --recursive list --depth -1 --json`;

	return new Set(isWorkspacePackages.assert(JSON.parse(stdout)).map(({ name }) => name));
}

describe("release workflow", () => {
	it("should serialize all releases through one never-cancelling concurrency group", ({ expect }) => {
		expect.assertions(2);

		const workflow = isWorkflow.assert(parseYAML(RELEASE_YAML));

		expect(workflow.concurrency?.group).toBeDefined();
		expect(workflow.concurrency?.["cancel-in-progress"]).toBe(false);
	});

	it("should publish with provenance through pnpm rather than npm", ({ expect }) => {
		expect.assertions(2);

		const workflow = isWorkflow.assert(parseYAML(RELEASE_YAML));

		const publishStep = workflow.jobs?.publish?.steps?.find(
			({ name }) => name === "Publish to NPM (Trusted Publishing)",
		);

		expect(publishStep?.run?.startsWith("pnpm publish")).toBe(true);
		expect(publishStep?.run).toContain("--provenance");
	});

	it("should not rerun CI checks for a tag already validated on main", ({ expect }) => {
		expect.assertions(1);

		expect(RELEASE_YAML).not.toContain("uses: ./.github/workflows/checks.yaml");
	});

	it("should wait for the matching main-branch CI run before publishing", ({ expect }) => {
		expect.assertions(2);

		expect(RELEASE_YAML).toContain('gh run list --workflow ci.yaml --commit "$GITHUB_SHA"');
		expect(RELEASE_YAML).toContain('gh run watch "$CI_RUN_ID" --exit-status');
	});

	it("should commit release notes to main before publishing the tag so the docs deployment sees them", ({
		expect,
	}) => {
		expect.assertions(3);

		const worktreeIndex = RELEASE_YAML.indexOf("git worktree add");
		const publishIndex = RELEASE_YAML.indexOf("pnpm publish --provenance");

		expect(worktreeIndex).toBeGreaterThan(-1);
		expect(publishIndex).toBeGreaterThan(worktreeIndex);
		expect(RELEASE_YAML).toContain('git -C "$RELEASE_WORKTREE" push origin HEAD:main');
	});

	it("should keep dry runs read-only", ({ expect }) => {
		expect.assertions(2);

		expect(RELEASE_YAML).toContain("env.DRY_RUN != 'true'");
		expect(RELEASE_YAML).not.toContain("env.DRY_RUN == 'true'\n        run: git");
	});

	it("should use prepublishOnly as the single real-release build instead of a prepublish script or Build step", ({
		expect,
	}) => {
		expect.assertions(3);

		const manifest = isPackageScripts.assert(JSON.parse(PACKAGE_JSON));

		expect(manifest.scripts?.prepublishOnly).toBeDefined();
		expect(manifest.scripts?.prepublish).toBeUndefined();
		expect(RELEASE_YAML).not.toContain("name: Build");
	});

	it("should resolve catalog dependencies to registry-compatible versions", async ({ expect }) => {
		expect.assertions(1);

		await expect(packManifestAsync()).resolves.not.toContain("catalog:");
	});

	it("should depend at runtime only on packages published to the registry, never on workspace packages", async ({
		expect,
	}) => {
		expect.assertions(1);

		const [manifest, workspacePackages] = await Promise.all([packManifestAsync(), getWorkspacePackageNamesAsync()]);

		expect(getRuntimeDependencyNames(manifest).filter((name) => workspacePackages.has(name))).toStrictEqual([]);
	});
});
