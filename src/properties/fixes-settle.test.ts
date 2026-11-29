import { describe, it } from "vitest";
import { fc } from "@fast-check/vitest";
import { PROPERTY_RUNS } from "@small-rules/rule-harness";
import { createRuleExecutor } from "@small-rules/rule-harness/execute";
import { compareWithLocale } from "@small-rules/string-utilities/compare-with-locale";

import smallRules from "$small-rules";

import { isValidProgram, runFixLoop } from "./support/fix-loop";
import { FIXABLE_CASES } from "./support/fixable-cases";

const MINIMUM_FIX_TRIGGER_RATIO = 0.5;

describe("fixable rules", () => {
	it("should cover every rule that declares meta.fixable", ({ expect }) => {
		expect.assertions(1);

		const fixableRules = Object.entries(smallRules.rules)
			.filter(([, rule]) => rule.meta?.fixable !== undefined)
			.map(([name]) => name);

		const covered = FIXABLE_CASES.map(({ rule }) => rule);

		expect(covered.toSorted(compareWithLocale)).toStrictEqual(fixableRules.toSorted(compareWithLocale));
	});

	it.for(FIXABLE_CASES)(
		"should settle $rule fixes into valid code within the pass limit",
		({ createCase, program, rule }, { expect }) => {
			expect.hasAssertions();

			const execute = createRuleExecutor(rule, smallRules.rules[rule]);
			let runs = 0;
			let triggered = 0;

			fc.assert(
				fc.property(program, (code) => {
					const testCase = createCase(code);

					fc.pre(isValidProgram(testCase));

					const { output, passes, status } = runFixLoop(execute, testCase);

					runs += 1;

					triggered += Math.min(passes, 1);

					expect({ output, status }).toStrictEqual({ output, status: "settled" });
				}),
				{ numRuns: PROPERTY_RUNS },
			);

			expect(triggered / runs).toBeGreaterThanOrEqual(MINIMUM_FIX_TRIGGER_RATIO);
		},
	);
});
