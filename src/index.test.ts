import { describe, it } from "vitest";

import smallRules from "$small-rules";

const DOCS_URL_PATTERN =
	/^https:\/\/docs\.howmanysmall\.com\/small-rules\/rules\/[a-z-]+(?:\/[a-z-]+)?\/[a-z0-9-]+\/$/u;

const KEBAB_CASE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

interface RuleLike {
	readonly meta?: { readonly docs?: { readonly url?: string } };
}

function getUnconfigurableRuleNames<RuleEntry extends RuleLike>(rules: Record<string, RuleEntry>): Array<string> {
	return Object.keys(rules).filter((name) => !KEBAB_CASE_PATTERN.test(name));
}

function getRulesWithoutDocsUrl<RuleEntry extends RuleLike>(rules: Record<string, RuleEntry>): Array<string> {
	return Object.entries(rules)
		.filter(([, rule]) => rule.meta?.docs?.url === undefined || !DOCS_URL_PATTERN.test(rule.meta.docs.url))
		.map(([name]) => name);
}

describe("small-rules plugin", () => {
	describe("plugin metadata", () => {
		it("should have the correct plugin name", ({ expect }) => {
			expect.assertions(1);

			expect(smallRules.meta?.name).toBe("small-rules");
		});

		it("should register at least one rule", ({ expect }) => {
			expect.assertions(1);

			expect(Object.keys(smallRules.rules).length).toBeGreaterThan(0);
		});

		it("should register every rule under a kebab-case name users can configure", ({ expect }) => {
			expect.assertions(1);

			expect(getUnconfigurableRuleNames(smallRules.rules)).toStrictEqual([]);
		});

		it("should ship every rule through createRule with a docs URL on the docs site", ({ expect }) => {
			expect.assertions(1);

			expect(getRulesWithoutDocsUrl(smallRules.rules)).toStrictEqual([]);
		});

		it("should link no-reset-all-state-on-prop-change to its own docs page", ({ expect }) => {
			expect.assertions(1);

			const rule = smallRules.rules["no-reset-all-state-on-prop-change"];

			expect(rule.meta?.docs?.url).toMatch(/\/react\/no-reset-all-state-on-prop-change\/$/u);
		});
	});
});
