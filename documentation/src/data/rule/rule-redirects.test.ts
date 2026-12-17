import { describe, it } from "vitest";

import { ruleManifest } from "$documentation/data/rule/rule-manifest";
import { createRuleRedirects, ruleRedirects } from "$documentation/data/rule/rule-redirects";

import type { RuleManifest } from "$documentation/data/rule/rule-manifest";

const fixtureManifest = {
	categories: [
		{
			key: "english",
			description: "English rules.",
			label: "English",
			rules: [{ name: "prevent-abbreviations", movedFrom: ["naming", "general"] }, { name: "starts-with-verb" }],
		},
		{
			key: "roblox",
			description: "Roblox rules.",
			label: "Roblox",
			rules: [{ name: "no-print" }],
		},
	],
} satisfies RuleManifest;

describe(createRuleRedirects, () => {
	it("should redirect every previous category path to the current rule path", ({ expect }) => {
		expect.assertions(1);

		expect(createRuleRedirects(fixtureManifest, "/small-rules")).toStrictEqual({
			"/rules/general/prevent-abbreviations": "/small-rules/rules/english/prevent-abbreviations/",
			"/rules/naming/prevent-abbreviations": "/small-rules/rules/english/prevent-abbreviations/",
		});
	});

	it("should create no redirects for rules that never moved", ({ expect }) => {
		expect.assertions(1);

		const unmovedManifest = {
			categories: [
				{ key: "roblox", description: "Roblox rules.", label: "Roblox", rules: [{ name: "no-print" }] },
			],
		} satisfies RuleManifest;

		expect(createRuleRedirects(unmovedManifest, "/small-rules")).toStrictEqual({});
	});
});

describe("ruleRedirects", () => {
	it("should keep the old naming links for rules moved to the English category", ({ expect }) => {
		expect.assertions(3);

		expect(ruleRedirects["/rules/naming/consistent-compound-words"]).toBe(
			"/small-rules/rules/english/consistent-compound-words/",
		);

		expect(ruleRedirects["/rules/naming/prefer-singular-enums"]).toBe(
			"/small-rules/rules/english/prefer-singular-enums/",
		);

		expect(ruleRedirects["/rules/naming/prevent-abbreviations"]).toBe(
			"/small-rules/rules/english/prevent-abbreviations/",
		);
	});

	it("should never redirect away from a page that still exists", ({ expect }) => {
		expect.assertions(1);

		const currentPaths = ruleManifest.categories.flatMap((category) =>
			category.rules.map((entry) => `/rules/${category.key}/${entry.name}`),
		);

		expect(currentPaths.filter((path) => path in ruleRedirects)).toStrictEqual([]);
	});
});
