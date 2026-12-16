import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "vitest";

import { existsAsync, isFileAccessibleAsync } from "./index.ts";

const existingFilePath = fileURLToPath(new URL("../package.json", import.meta.url));

const pathThroughFileAnswersEnotdir = fileURLToPath(new URL("../package.json/child", import.meta.url));

describe(existsAsync, () => {
	it("should return true for an existing file", async ({ expect }) => {
		expect.assertions(1);

		const result = await existsAsync(existingFilePath);

		expect(result).toBe(true);
	});

	it("should return false for a missing path", async ({ expect }) => {
		expect.assertions(1);

		const missingPath = path.join(tmpdir(), `small-rules-fs-utilities-missing-${randomUUID()}`);

		const result = await existsAsync(missingPath);

		expect(result).toBe(false);
	});

	it("should rethrow failures that are not a missing path", async ({ expect }) => {
		expect.assertions(1);

		await expect(existsAsync(pathThroughFileAnswersEnotdir)).rejects.toMatchObject({ code: "ENOTDIR" });
	});
});

describe(isFileAccessibleAsync, () => {
	it("should return true for an existing file", async ({ expect }) => {
		expect.assertions(1);

		const result = await isFileAccessibleAsync(existingFilePath);

		expect(result).toBe(true);
	});

	it("should return false for a missing path", async ({ expect }) => {
		expect.assertions(1);

		const missingPath = path.join(tmpdir(), `small-rules-fs-utilities-inaccessible-${randomUUID()}`);

		const result = await isFileAccessibleAsync(missingPath);

		expect(result).toBe(false);
	});
});
