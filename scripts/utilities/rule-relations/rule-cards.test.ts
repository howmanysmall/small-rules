import { describe, it } from "vitest";

import { ruleManifest } from "$documentation/data/rule/rule-manifest";
import { buildRuleCardsAsync } from "$script-utilities/rule-relations/rule-cards";

describe(buildRuleCardsAsync, () => {
	it("should keep the configuration that makes a documented example invalid", async ({ expect }) => {
		expect.assertions(1);

		const cards = await buildRuleCardsAsync();

		const example = cards.get("ban-instances")?.examples.find((entry) => entry.kind === "invalid");

		expect(example).toMatchObject({ options: [{ bannedInstances: ["Part"] }] });
	});

	it("should build a card for every manifest rule", async ({ expect }) => {
		expect.assertions(2);

		const cards = await buildRuleCardsAsync();

		const manifestRuleCount = ruleManifest.categories.reduce((count, category) => count + category.rules.length, 0);

		expect(cards.size).toBe(manifestRuleCount);
		expect(cards.get("no-print")?.name).toBe("no-print");
	});

	it("should capture the documented facts, examples, and rationale for no-print", async ({ expect }) => {
		expect.assertions(5);

		const cards = await buildRuleCardsAsync();

		const card = cards.get("no-print");

		expect(card?.description).toBe("Use Log instead of print().");
		expect(card?.rationale).toContain("Log");
		expect(card?.examples[0]?.kind).toBe("invalid");
		expect(card?.examples[0]?.code).toContain("print(");
		expect(card?.examples.length).toBeLessThanOrEqual(4);
	});

	it("should record shared utilities from rule sources", async ({ expect }) => {
		expect.assertions(1);

		const cards = await buildRuleCardsAsync();

		const card = cards.get("no-print");

		expect(card?.sharedUtilities).toContain("banned-global-call-rule");
	});
});
