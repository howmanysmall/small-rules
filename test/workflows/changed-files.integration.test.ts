import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { describe, it } from "vitest";
import { isMaybeString, isString, isUndefined } from "@small-rules/arktype-utilities";
import { type } from "arktype";
import { parseYAML } from "confbox";
import { exec } from "tinyexec";

const isSteps = type({ "name?": isMaybeString, "run?": isMaybeString }).array();

const isChecksJob = type({
	"steps?": isSteps.or(isUndefined),
});

const isChecks = type({
	"jobs?": type({ "[string]": isChecksJob }).or(isUndefined),
});

const checks = isChecks.assert(parseYAML(await readFile(".github/workflows/checks.yaml", "utf8")));

async function gitAsync(repository: string, ...arguments_: ReadonlyArray<string>): Promise<string> {
	const { stdout } = await exec("git", arguments_, {
		nodeOptions: { cwd: repository },
		nodePath: false,
		throwOnError: true,
	});

	return stdout.trim();
}

async function collectChangedFilesAsync(command: string): Promise<Buffer> {
	const repository = await mkdtemp(nodePath.join(tmpdir(), "small-rules-changed-files-"));

	try {
		await gitAsync(repository, "init", "--initial-branch=main");

		await gitAsync(repository, "config", "user.name", "CI Test");

		await gitAsync(repository, "config", "user.email", "ci@example.com");

		await gitAsync(repository, "config", "commit.gpgsign", "false");

		await writeFile(nodePath.join(repository, "example.txt"), "base\n");

		await gitAsync(repository, "add", "example.txt");

		await gitAsync(repository, "commit", "-m", "base");

		await gitAsync(repository, "checkout", "-b", "feature");

		await writeFile(nodePath.join(repository, "docs.txt"), "pull request\n");

		await gitAsync(repository, "add", "docs.txt");

		await gitAsync(repository, "commit", "-m", "pull request");

		const head = await gitAsync(repository, "rev-parse", "HEAD");

		await gitAsync(repository, "checkout", "main");

		await gitAsync(repository, "mv", "example.txt", "renamed.txt");

		await gitAsync(repository, "commit", "-m", "advance base");

		const base = await gitAsync(repository, "rev-parse", "HEAD");

		await exec("bash", ["--noprofile", "--norc", "-e", "-c", command], {
			inheritEnv: false,
			nodeOptions: {
				cwd: repository,
				env: { BASE_SHA: base, HEAD_SHA: head, PATH: "/usr/bin:/bin", RUNNER_TEMP: repository },
			},
			nodePath: false,
			throwOnError: true,
		});

		return await readFile(nodePath.join(repository, "changed-files"));
	} finally {
		await rm(repository, { force: true, recursive: true });
	}
}

const collectChangedFilesCommand = isString.assert(
	checks.jobs?.check?.steps?.find((step) => step.name === "Collect changed files")?.run,
);

const changedFiles = await collectChangedFilesAsync(collectChangedFilesCommand);

describe("changed file collection", () => {
	it("should select only pull request changes after the base branch advances", ({ expect }) => {
		expect.assertions(1);

		expect(changedFiles).toStrictEqual(Buffer.from("docs.txt\0"));
	});
});
