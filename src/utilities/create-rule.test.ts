import { describe, it } from "vitest";

import noPrint from "$oxc-rules/roblox/no-print";
import { createRule } from "$oxc-utilities/create-rule";

import type { CreateRule } from "oxlint-plugin-utilities";

function makeExampleRule(): CreateRule {
	return {
		create: () => ({}),
		meta: {
			docs: { description: "Keeps its description." },
			messages: { issue: "Example message." },
			type: "problem",
		},
	};
}

describe(createRule, () => {
	it("should publish the documented docs URL for a registered rule", ({ expect }) => {
		expect.assertions(1);

		expect(noPrint.meta?.docs?.url).toBe("https://docs.howmanysmall.com/small-rules/rules/roblox/no-print/");
	});

	it("should add the docs URL without discarding the description", ({ expect }) => {
		expect.assertions(2);

		const decorated = createRule("example-rule", "general", makeExampleRule());

		expect(decorated.meta?.docs?.url).toBe("https://docs.howmanysmall.com/small-rules/rules/general/example-rule/");
		expect(decorated.meta?.docs?.description).toBe("Keeps its description.");
	});

	it("should return a rule without meta unchanged", ({ expect }) => {
		expect.assertions(2);

		const bare: CreateRule = { create: () => ({}) };
		const decorated = createRule("example-rule", "general", bare);

		expect(decorated.meta).toBeUndefined();
		expect(decorated.create).toBeTypeOf("function");
	});

	it("should not mutate the rule it decorates", ({ expect }) => {
		expect.assertions(1);

		const original = makeExampleRule();

		createRule("example-rule", "general", original);

		expect(original.meta?.docs?.url).toBeUndefined();
	});
});
