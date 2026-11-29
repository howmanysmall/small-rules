import { describe, it } from "vitest";
import { fc } from "@fast-check/vitest";
import { PROPERTY_RUNS } from "@small-rules/rule-harness";

import { toPascalCase } from "$oxc-utilities/casing-utilities";

const twoLetterPlusLowercaseWordsArbitrary = fc.array(fc.stringMatching(/^[a-z]{2,}$/u), {
	minLength: 1,
});

const alphanumericNameArbitrary = fc.stringMatching(/^[A-Za-z][A-Za-z0-9]*$/u);

describe("toPascalCase", () => {
	it("should return an empty string for blank input", ({ expect }) => {
		expect.assertions(1);

		expect(toPascalCase(" ".repeat(3))).toBe("");
	});

	it("should split camel and acronym boundaries", ({ expect }) => {
		expect.assertions(1);

		expect(toPascalCase("httpRequestURLParser")).toBe("HttpRequestUrlParser");
	});

	it("should ignore empty internal separators", ({ expect }) => {
		expect.assertions(1);

		// oxlint-disable-next-line unicorn/prefer-code-point -- slop rule
		const separator = String.fromCharCode(0);
		const value = `${separator}already${separator}${separator}Split${separator}`;

		expect(toPascalCase(value)).toBe("AlreadySplit");
	});

	it("should return an empty string when separators contain no words", ({ expect }) => {
		expect.assertions(1);

		// oxlint-disable-next-line unicorn/prefer-code-point -- slop rule
		expect(toPascalCase(String.fromCharCode(0).repeat(2))).toBe("");
	});

	it("should join a one-letter word with the next one when they would read as an acronym", ({ expect }) => {
		expect.assertions(2);

		expect(toPascalCase("aA")).toBe("Aa");
		expect(toPascalCase("Aa")).toBe("Aa");
	});

	it("should separate words that start with digits", ({ expect }) => {
		expect.assertions(1);

		// oxlint-disable-next-line unicorn/prefer-code-point -- slop rule
		const separator = String.fromCharCode(0);
		const value = `phase${separator}2${separator}complete`;

		expect(toPascalCase(value)).toBe("Phase_2Complete");
	});
});

describe("toPascalCase properties", () => {
	it("should capitalize each word of a camelCase name", ({ expect }) => {
		expect.hasAssertions();

		const report = fc.defaultReportMessage(
			fc.check(
				fc.property(twoLetterPlusLowercaseWordsArbitrary, (words) => {
					const camelCase = toCamelCase(words);
					const pascalCase = toPascalCase(camelCase);

						expect(pascalCase).toBe(words.map(capitalize).join(""));
				}),
				{ numRuns: PROPERTY_RUNS },
			),
		);

		expect(report).toBeUndefined();
	});

	it("should only change letter case for alphanumeric names", ({ expect }) => {
		expect.hasAssertions();

		const report = fc.defaultReportMessage(
			fc.check(
				fc.property(alphanumericNameArbitrary, (name) => {
					const pascalCase = toPascalCase(name);

						expect(pascalCase.toLowerCase()).toBe(name.toLowerCase());
				}),
				{ numRuns: PROPERTY_RUNS },
			),
		);

		expect(report).toBeUndefined();
	});

	it("should leave its own output unchanged", ({ expect }) => {
		expect.hasAssertions();

		const report = fc.defaultReportMessage(
			fc.check(
				fc.property(alphanumericNameArbitrary, (name) => {
					const once = toPascalCase(name);
					const twice = toPascalCase(once);

						expect(twice).toBe(once);
				}),
				{ numRuns: PROPERTY_RUNS },
			),
		);

		expect(report).toBeUndefined();
	});
});

function capitalize(word: string): string {
	return word.charAt(0).toUpperCase() + word.slice(1);
}

function toCamelCase([head = "", ...tail]: ReadonlyArray<string>): string {
	return head + tail.map(capitalize).join("");
}
