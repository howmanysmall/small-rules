import { describe, it } from "vitest";

import { ruleManifest } from "$documentation/data/rule/rule-manifest";
import smallRules from "$small-rules";

function getManifestRuleNames(): ReadonlyArray<string> {
	return ruleManifest.categories.flatMap((category) => category.rules.map((entry) => entry.name));
}

describe("rule manifest integrity", () => {
	it("should derive every documented rule from the plugin", ({ expect }) => {
		expect.assertions(1);

		function compareNames(left: string, right: string): number {
			return left.localeCompare(right);
		}

		expect(getManifestRuleNames().toSorted(compareNames)).toStrictEqual(
			Object.keys(smallRules.rules).toSorted(compareNames),
		);
	});

	it("should register each rule exactly once", ({ expect }) => {
		expect.assertions(1);

		const names = getManifestRuleNames();

		expect(new Set(names).size).toBe(names.length);
	});

	it("should keep category keys unique", ({ expect }) => {
		expect.assertions(1);

		const keys = ruleManifest.categories.map((category) => category.key);

		expect(new Set(keys).size).toBe(keys.length);
	});

	const allCategoriesForEach = ruleManifest.categories.map(
		(category) => [category.key, category.description, category.label] as const,
	);

	it.for(allCategoriesForEach)("should keep category %s unique", ([key, description, label], { expect }) => {
		expect.assertions(2);

		expect(description.trim(), `${key} description`).not.toBe("");
		expect(label.trim(), `${key} label`).not.toBe("");
	});
});
