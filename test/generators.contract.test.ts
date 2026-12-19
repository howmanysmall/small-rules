import nodePath from "node:path";
import { describe, it } from "vitest";

import { readCategoriesAsync } from "../turbo/generators/src/read-categories";

const MANIFEST_PATH = nodePath.join(import.meta.dirname, "..", "documentation/src/data/rule/rule-manifest.ts");

describe("turbo/generators category contract", () => {
	it("should read the categories from the real rule manifest", async ({ expect }) => {
		expect.assertions(1);

		await expect(readCategoriesAsync(MANIFEST_PATH)).resolves.toEqual(
			expect.arrayContaining(["anti-slop", "roblox"]),
		);
	});
});
