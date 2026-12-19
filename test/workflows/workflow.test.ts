import { access, glob, readFile } from "node:fs/promises";
import { describe, it } from "vitest";
import {
	isMaybeBoolean,
	isMaybeReadonlyArrayOfStrings,
	isMaybeReadonlyDictionaryOfStrings,
	isMaybeString,
	isReadonlyDictionaryOfStrings,
	isString,
	isUndefined,
	isUnknown,
} from "@small-rules/arktype-utilities";
import { type } from "arktype";
import { parseYAML } from "confbox";
import { Predicate } from "effect";
import { minimatch } from "minimatch";

const isSteps = type({
	"name?": isMaybeString,
	"run?": isMaybeString,
	"uses?": isMaybeString,
	"with?": type({
		"persist-credentials?": isMaybeBoolean,
	}).or(isUndefined),
	"working-directory?": isMaybeString,
}).array();

type Steps = typeof isSteps.infer;

const isCiJob = type({
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
	"steps?": isSteps.or(isUndefined),
	"uses?": isMaybeString,
});

const isCi = type({
	"jobs?": type({ "[string]": isCiJob }).or(isUndefined),
	"on?": type({
		"push?": type({ "paths?": isMaybeReadonlyArrayOfStrings }).or(isUndefined),
	}).or(isUndefined),
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
});

const isChecksJob = type({
	"name?": isMaybeString,
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
	"steps?": isSteps.or(isUndefined),
});

const isChecks = type({
	"jobs?": type({ "[string]": isChecksJob }).or(isUndefined),
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
});

const isReleaseStepJob = type({
	"steps?": isSteps.or(isUndefined),
});

const isDeployDocumentation = type({
	"if?": isMaybeString,
	"needs?": isMaybeReadonlyArrayOfStrings.or(isString),
	"permissions?": isReadonlyDictionaryOfStrings.or(isUndefined),
	"uses?": isMaybeString,
});

const isRelease = type({
	"jobs?": type({
		"deploy-documentation?": isDeployDocumentation.or(isUndefined),
		"publish?": isReleaseStepJob.or(isUndefined),
	}).or(isUndefined),
});

const isDeployJob = type({
	"environment?": isMaybeString,
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
	"steps?": isSteps.or(isUndefined),
});

const isDocs = type({
	"jobs?": type({
		"deploy?": isDeployJob.or(isUndefined),
	}).or(isUndefined),
	"on?": type({
		"pull_request?": isUnknown,
		"push?": isUnknown,
		"workflow_call?": isUnknown,
	}).or(isUndefined),
	"permissions?": isMaybeReadonlyDictionaryOfStrings,
});

const DOCS_WORKFLOW_PATH = ".github/workflows/docs.yaml";

const ciRaw = await readFile(".github/workflows/ci.yaml", "utf8");

const checksRaw = await readFile(".github/workflows/checks.yaml", "utf8");

const releaseRaw = await readFile(".github/workflows/release.yaml", "utf8");

const ci = isCi.assert(parseYAML(ciRaw));
const checks = isChecks.assert(parseYAML(checksRaw));
const release = isRelease.assert(parseYAML(releaseRaw));

type Docs = typeof isDocs.infer;

type Permissions = typeof isReadonlyDictionaryOfStrings.infer;

interface DocsTriggers {
	readonly call: unknown;
	readonly pullRequest: unknown;
	readonly push: unknown;
}

interface CheckoutFinding {
	readonly job: string;
	readonly step: string;
	readonly workflow: string;
}

interface CheckoutAudit {
	readonly leaking: ReadonlyArray<CheckoutFinding>;
	readonly total: number;
}

interface WriteViolation {
	readonly job: string;
	readonly scopes: ReadonlyArray<string>;
	readonly workflow: string;
}

async function loadDocsAsync(): Promise<Docs> {
	try {
		await access(DOCS_WORKFLOW_PATH);
	} catch (error) {
		throw new TypeError(`Docs workflow not found at ${DOCS_WORKFLOW_PATH}`, { cause: error });
	}

	const docsRaw = await readFile(DOCS_WORKFLOW_PATH, "utf8");

	return isDocs.assert(parseYAML(docsRaw));
}

const docsWorkflow = await loadDocsAsync();

function normalizeLocalRef(ref: string): string {
	return ref.replace(/^\$\//u, "").replace(/^\.\//u, "");
}

interface EffectivePermissionsInput {
	readonly job: Permissions | undefined;
	readonly top: Permissions | undefined;
}

function getEffectivePermissions({ job, top }: EffectivePermissionsInput): Permissions {
	return { ...top, ...job };
}

function writeScopes(permissions: Permissions): ReadonlyArray<string> {
	return Object.keys(permissions).filter((scope) => permissions[scope] === "write" || permissions[scope] === "admin");
}

function getCiPushPaths(): ReadonlyArray<string> {
	return ci.on?.push?.paths ?? [];
}

const isWorkspace = type({
	"+": "ignore",
	packages: isString.array(),
});

const isManifestScripts = type({
	"+": "ignore",
	"scripts?": type({ "[string]": isString }).or(isUndefined),
});

const CI_TASKS: ReadonlyArray<string> = ["build", "check", "test", "test:browser", "test:unit", "type-check"];

function isExcludedFromSample(path: string): boolean {
	return path.includes("node_modules") || path.includes("/dist/");
}

function isSelectedByCi(file: string): boolean {
	return getCiPushPaths().some((pattern) => minimatch(file, pattern, { dot: true }));
}

async function collectMatchesAsync(pattern: string): Promise<ReadonlyArray<string>> {
	const matches = new Array<string>();
	const matchingPaths = glob(pattern, { exclude: isExcludedFromSample });

	for await (const match of matchingPaths) {
		matches.push(match);
	}

	return matches;
}

async function getSampleSourceFileAsync(directory: string): Promise<string | undefined> {
	const [sourceFile] = await collectMatchesAsync(`${directory}/**/*.{ts,tsx,astro}`);

	return sourceFile;
}

async function getWorkspacesRunByCiAsync(): Promise<ReadonlyArray<string>> {
	const { packages } = isWorkspace.assert(parseYAML(await readFile("pnpm-workspace.yaml", "utf8")));

	const matchesByPattern = await Promise.all(packages.map(async (pattern) => collectMatchesAsync(pattern)));

	const directories = matchesByPattern.flat();

	const selected = await Promise.all(
		directories.map(async (directory) => {
			const manifestPath = `${directory}/package.json`;

			try {
				await access(manifestPath);
			} catch {
				return undefined;
			}

			const { scripts = {} } = isManifestScripts.assert(JSON.parse(await readFile(manifestPath, "utf8")));

			return CI_TASKS.some((task) => task in scripts) ? directory : undefined;
		}),
	);

	return selected.filter((directory): directory is string => directory !== undefined);
}

async function getUnselectedWorkspacesAsync(): Promise<ReadonlyArray<string>> {
	const workspaces = await getWorkspacesRunByCiAsync();

	const unselected = await Promise.all(
		workspaces.map(async (directory) => {
			const sourceFile = await getSampleSourceFileAsync(directory);

			return sourceFile === undefined || !isSelectedByCi(sourceFile) ? directory : undefined;
		}),
	);

	return unselected.filter((directory): directory is string => directory !== undefined);
}

function getDeployNeeds(): ReadonlyArray<string> {
	const needs = release.jobs?.["deploy-documentation"]?.needs;

	if (needs === undefined) {
		return [];
	}

	return Predicate.isString(needs) ? [needs] : needs;
}

function getDeployCondition(): string {
	return release.jobs?.["deploy-documentation"]?.if ?? "";
}

function getCiJobsCallingDocs(): ReadonlyArray<string> {
	const target = normalizeLocalRef(DOCS_WORKFLOW_PATH);

	return Object.keys(ci.jobs ?? {}).filter((name) => normalizeLocalRef(ci.jobs?.[name]?.uses ?? "") === target);
}

function getDocsTriggers(): DocsTriggers {
	return {
		call: docsWorkflow.on?.workflow_call,
		pullRequest: docsWorkflow.on?.pull_request,
		push: docsWorkflow.on?.push,
	};
}

function getDeployEffectivePermissions(): Permissions {
	return getEffectivePermissions({ job: docsWorkflow.jobs?.deploy?.permissions, top: docsWorkflow.permissions });
}

interface AuditCandidate extends CheckoutFinding {
	readonly persist?: boolean | undefined;
}

function getLeaking(candidates: ReadonlyArray<AuditCandidate>): ReadonlyArray<CheckoutFinding> {
	const leaking = new Array<CheckoutFinding>();
	let size = 0;

	for (const { persist, ...candidate } of candidates) {
		if (persist !== false) {
			leaking[size++] = candidate;
		}
	}

	return leaking;
}

type Collect = (workflow: string, job: string, steps?: Steps) => void;

function collectCiJobs(collect: Collect): void {
	if (ci.jobs === undefined) return;

	for (const [job, definition] of Object.entries(ci.jobs)) {
		collect("ci", job, definition.steps);
	}
}

function collectChecksJobs(collect: Collect): void {
	if (checks.jobs === undefined) return;

	for (const [job, definition] of Object.entries(checks.jobs)) {
		collect("checks", job, definition.steps);
	}
}

function collectDocsJobs(collect: Collect): void {
	if (docsWorkflow.jobs === undefined) return;

	for (const [job, definition] of Object.entries(docsWorkflow.jobs)) {
		if (definition === undefined) continue;

		collect("docs", job, definition.steps);
	}
}

function checkoutAudit(): CheckoutAudit {
	const candidates = new Array<AuditCandidate>();
	let total = 0;

	const collect: Collect = function collect(workflow, job, steps?: Steps): void {
		if (steps === undefined) return;

		for (const step of steps) {
			if (step.uses?.startsWith("actions/checkout") !== true) continue;

			candidates[total++] = {
				job,
				persist: step.with?.["persist-credentials"],
				step: step.name ?? "(unnamed step)",
				workflow,
			};
		}
	};

	collectCiJobs(collect);

	collectChecksJobs(collect);

	collectDocsJobs(collect);

	const publish = release.jobs?.publish;

	if (publish !== undefined) {
		collect("release", "publish", publish.steps);
	}

	return {
		leaking: getLeaking(candidates),
		total,
	};
}

const ALLOWED_WRITE_SCOPES: ReadonlyMap<string, ReadonlySet<string>> = new Map([
	["ci/coverage", new Set(["id-token"])],
	["docs/deploy", new Set(["id-token", "pages"])],
]);

const NO_WRITE_SCOPES: ReadonlySet<string> = new Set();

function writeViolations(): ReadonlyArray<WriteViolation> {
	const violations = new Array<WriteViolation>();

	function collect(workflow: string, job: string, effective: Permissions): void {
		const allowed = ALLOWED_WRITE_SCOPES.get(`${workflow}/${job}`) ?? NO_WRITE_SCOPES;
		const scopes = writeScopes(effective).filter((scope) => !allowed.has(scope));

		if (scopes.length > 0) {
			violations.push({ job, scopes, workflow });
		}
	}

	const ciJobs = Object.entries(ci.jobs ?? {});

	for (const [job, definition] of ciJobs) {
		collect("ci", job, getEffectivePermissions({ job: definition.permissions, top: ci.permissions }));
	}

	const checksJobs = Object.entries(checks.jobs ?? {});

	for (const [job, definition] of checksJobs) {
		collect("checks", job, getEffectivePermissions({ job: definition.permissions, top: checks.permissions }));
	}

	const docsJobs = Object.entries(docsWorkflow.jobs ?? {});

	for (const [job, definition] of docsJobs) {
		if (definition === undefined) continue;

		collect("docs", job, getEffectivePermissions({ job: definition.permissions, top: docsWorkflow.permissions }));
	}

	return violations;
}

describe("validation workflow triggers", () => {
	it("should run for every workspace package that CI tests or type-checks", async ({ expect }) => {
		expect.assertions(2);

		const workspaces = await getWorkspacesRunByCiAsync();

		const unselectedWorkspaces = await getUnselectedWorkspacesAsync();

		expect(workspaces.length).toBeGreaterThan(0);
		expect(unselectedWorkspaces).toStrictEqual([]);
	});
});

describe("documentation deployment workflow", () => {
	it("should release docs only for version tags, after publish succeeds", ({ expect }) => {
		expect.assertions(2);

		expect(getDeployCondition()).toContain("refs/tags/");
		expect(getDeployNeeds()).toContain("publish");
	});

	it("should never be called by ordinary CI", ({ expect }) => {
		expect.assertions(1);

		expect(getCiJobsCallingDocs()).toStrictEqual([]);
	});

	it("should be callable for releases, not for pull requests", ({ expect }) => {
		expect.assertions(3);

		const triggers = getDocsTriggers();

		expect(triggers.call).toBeDefined();
		expect(triggers.push).toBeUndefined();
		expect(triggers.pullRequest).toBeUndefined();
	});

	it("should deploy to GitHub Pages with only the permissions Pages requires", ({ expect }) => {
		expect.assertions(1);

		expect(getDeployEffectivePermissions()).toStrictEqual({
			contents: "read",
			"id-token": "write",
			pages: "write",
		});
	});

	it("should never persist checkout credentials", ({ expect }) => {
		expect.assertions(2);

		const audit = checkoutAudit();

		expect(audit.leaking).toStrictEqual([]);
		expect(audit.total).toBeGreaterThan(0);
	});

	it("should grant validation workflows no write access", ({ expect }) => {
		expect.assertions(1);

		expect(writeViolations()).toStrictEqual([]);
	});
});
