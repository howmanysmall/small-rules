import { describe, it } from "vitest";

import { checkNameAsync } from "./check-name";

import type { NamedAnswers, PathExists } from "./check-name";

const ROOT = "/root";

function getTargets(answers: NamedAnswers): ReadonlyArray<string> {
	return [`taken/${answers.name}`];
}

async function checkIsPathExistsAsync(path: string): Promise<boolean> {
	return path.endsWith("taken/taken-name");
}

const pathExists: PathExists = checkIsPathExistsAsync;

describe(checkNameAsync, () => {
	it("should reject a name that is not kebab-case", async ({ expect }) => {
		expect.assertions(1);

		await expect(checkNameAsync({ name: "NotKebab" }, getTargets, ROOT, pathExists)).resolves.toBe(
			"Use kebab-case, like `string-utilities`.",
		);
	});

	it("should accept a free kebab-case name", async ({ expect }) => {
		expect.assertions(1);

		await expect(checkNameAsync({ name: "free-name" }, getTargets, ROOT, pathExists)).resolves.toBe(true);
	});

	it("should reject a name whose target already exists", async ({ expect }) => {
		expect.assertions(1);

		await expect(checkNameAsync({ name: "taken-name" }, getTargets, ROOT, pathExists)).resolves.toBe(
			"taken/taken-name already exists.",
		);
	});

	it("should default to checking the real filesystem", async ({ expect }) => {
		expect.assertions(1);

		await expect(checkNameAsync({ name: "no-such-name-here" }, getTargets, ROOT)).resolves.toBe(true);
	});
});
