import { describe, it } from "vitest";

import { parseCategories, readCategoriesAsync } from "./read-categories";

const MANIFEST = [
	"export const manifest = {",
	"\tcategories: [",
	"\t\t{",
	'\t\t\tkey: "alpha",',
	"\t\t},",
	"\t\t{",
	'\t\t\tkey: "beta",',
	"\t\t},",
	"\t],",
	"};",
].join("\n");

describe(parseCategories, () => {
	it("should read the category keys in manifest order", ({ expect }) => {
		expect.assertions(1);

		expect(parseCategories(MANIFEST)).toStrictEqual(["alpha", "beta"]);
	});

	it("should ignore keys that are not category entries", ({ expect }) => {
		expect.assertions(1);

		const manifest = ['\t\tkey: "shallow",', '\t\t\tkey: "alpha",', '\t\t\t\tkey: "deep",'].join("\n");

		expect(parseCategories(manifest)).toStrictEqual(["alpha"]);
	});
});

describe(readCategoriesAsync, () => {
	it("should reject when the manifest cannot be read", async ({ expect }) => {
		expect.assertions(1);

		await expect(readCategoriesAsync(`${import.meta.dirname}/missing-manifest.ts`)).rejects.toThrow();
	});
});
