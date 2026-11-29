import { describe, it } from "vitest";
import { fc } from "@fast-check/vitest";
import { PROPERTY_RUNS } from "@small-rules/rule-harness";
import { createRuleExecutor } from "@small-rules/rule-harness/execute";
import { compareWithLocale } from "@small-rules/string-utilities/compare-with-locale";

import smallRules from "$small-rules";

import { isValidProgram } from "./support/fix-loop";
import { FIXABLE_CASES } from "./support/fixable-cases";
import {
	lineSeparatorArbitrary,
	renameGeneratedIdentifiers,
	renameSuffixArbitrary,
	separateLines,
} from "./support/harmless-changes";

import type { RuleExecutionResult } from "@small-rules/rule-harness/types";

const MINIMUM_NON_VACUOUS_ALTERED_RATIO = 0.5;

const STRUCTURE_ONLY_RULES = new Set<string>([
	"array-type-generic",
	"no-array-constructor-elements",
	"no-array-size-assignment",
	"no-color3-constructor",
	"no-increment-decrement",
	"prefer-idiv",
	"prefer-math-min-max",
	"prefer-sequence-overloads",
	"prefer-ternary-conditional-rendering",
	"prefer-udim2-shorthand",
	"require-switch-case-braces",
]);

const STRUCTURE_ONLY_CASES = FIXABLE_CASES.filter(({ rule }) => STRUCTURE_ONLY_RULES.has(rule));

describe("harmless changes", () => {
	it("should cover every structure-only rule", ({ expect }) => {
		expect.assertions(1);

		const listed = [...STRUCTURE_ONLY_RULES];
		const covered = STRUCTURE_ONLY_CASES.map(({ rule }) => rule);

		expect(covered.toSorted(compareWithLocale)).toStrictEqual(listed.toSorted(compareWithLocale));
	});

	it.for(STRUCTURE_ONLY_CASES)(
		"should report the same $rule messages when comments or blank lines separate statements",
		({ createCase, program, rule }, { expect }) => {
			expect.hasAssertions();

			const execute = createRuleExecutor(rule, smallRules.rules[rule]);
			let runs = 0;
			let altered = 0;

			fc.assert(
				fc.property(program, fc.array(lineSeparatorArbitrary, { minLength: 1 }), (code, separators) => {
					const original = createCase(code);

					fc.pre(isValidProgram(original));

					const separatedCode = separateLines(code, separators);
					const separated = execute(createCase(separatedCode));

					runs += 1;

					altered += Number(separatedCode !== code);

					expect(getMessageIds(separated)).toStrictEqual(getMessageIds(execute(original)));
				}),
				{ numRuns: PROPERTY_RUNS },
			);

			expect(altered / runs).toBeGreaterThanOrEqual(MINIMUM_NON_VACUOUS_ALTERED_RATIO);
		},
	);

	it.for(STRUCTURE_ONLY_CASES)(
		"should report the same $rule messages when generated identifiers are renamed",
		({ createCase, program, rule }, { expect }) => {
			expect.hasAssertions();

			const execute = createRuleExecutor(rule, smallRules.rules[rule]);
			let runs = 0;
			let altered = 0;

			fc.assert(
				fc.property(program, renameSuffixArbitrary, (code, suffix) => {
					const original = createCase(code);

					fc.pre(isValidProgram(original));

					const renamedCode = renameGeneratedIdentifiers(original, suffix);
					const renamed = execute(createCase(renamedCode));

					runs += 1;

					altered += Number(renamedCode !== code);

					expect(getMessageIds(renamed)).toStrictEqual(getMessageIds(execute(original)));
				}),
				{ numRuns: PROPERTY_RUNS },
			);

			expect(altered / runs).toBeGreaterThanOrEqual(MINIMUM_NON_VACUOUS_ALTERED_RATIO);
		},
	);
});

function getMessageIds({ diagnostics }: RuleExecutionResult): ReadonlyArray<string> {
	return diagnostics.map(({ messageId }) => messageId ?? "").toSorted(compareWithLocale);
}
