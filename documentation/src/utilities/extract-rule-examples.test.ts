import { readdir, readFile } from "node:fs/promises";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { extractRuleExamples } from "$documentation/utilities/extract-rule-examples";

import type { RuleExample } from "$documentation/utilities/extract-rule-examples";

const fixtureDirectory = nodePath.join(
	import.meta.dirname,
	"..",
	"..",
	"..",
	"test",
	"fixtures",
	"documentation-rule-extractor",
);

const fixtureNames = await readdir(fixtureDirectory);

const fixtureSources = new Map(
	await Promise.all(
		fixtureNames.map(
			async (fixtureName) =>
				[fixtureName, await readFile(nodePath.join(fixtureDirectory, fixtureName), "utf8")] as const,
		),
	),
);

function extractFixture(fixtureName: string): ReturnType<typeof extractRuleExamples> {
	const relativePath = `test/fixtures/documentation-rule-extractor/${fixtureName}`;
	const sourceText = fixtureSources.get(fixtureName);

	if (sourceText === undefined) {
		throw new Error(`Fixture not found: ${nodePath.join(fixtureDirectory, fixtureName)}`);
	}

	return extractRuleExamples(sourceText, relativePath);
}

function getFixtureExamples(fixtureName: string): ReadonlyArray<RuleExample> | undefined {
	const [extraction] = extractFixture(fixtureName);

	return extraction?.examples;
}

describe(extractRuleExamples, () => {
	it("should extract every supported static expression and orders examples by kind then ID", ({ expect }) => {
		expect.assertions(1);

		expect(getFixtureExamples("static-values.fixture.ts")).toStrictEqual([
			{
				id: "joined",
				code: "const\nvalue = 1;",
				errors: [{ messageId: "joined" }, { message: "A second diagnostic" }],
				kind: "invalid",
				language: "ts",
				output: "const\nvalue = 2;",
				title: "Joined source",
			},
			{
				id: "literal",
				code: "const value = 1;",
				errors: [{ messageId: "literal" }],
				kind: "invalid",
				language: "ts",
				title: "String literal",
			},
			{
				id: "raw",
				code: "const raw = `value`;",
				errors: [
					{
						messageId: "raw",
						suggestions: [{ messageId: "replaceRaw", output: "const raw = 'value';" }],
					},
				],
				kind: "invalid",
				language: "ts",
				title: "Raw template",
			},
			{
				id: "template",
				code: "const valid = true;",
				filename: "example.ts",
				kind: "valid",
				language: "ts",
				options: [{ enabled: true, limit: 2, nothing: null, values: ["first", "second"] }],
				settings: { feature: { enabled: true } },
				sourceType: "script",
				title: "Template literal",
			},
		]);
	});

	it("should ignore unmarked cases even when they contain unsupported expressions", ({ expect }) => {
		expect.assertions(1);

		expect(getFixtureExamples("unmarked-unsupported.fixture.ts")).toStrictEqual([
			{
				id: "pass",
				code: "const valid = true;",
				kind: "valid",
				language: "ts",
				title: "Static case",
			},
		]);
	});

	it("should reject duplicate example IDs within a rule", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("duplicate-id.fixture.ts")).toThrow(
			'test/fixtures/documentation-rule-extractor/duplicate-id.fixture.ts:16:25: duplicate documentation example ID "same".',
		);
	});

	it("should reject interpolated template literals in marked cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("interpolated-template.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/interpolated-template.fixture.ts:9:10: interpolated template literals are not supported.",
		);
	});

	it("should reject identifier references in marked cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("identifier-reference.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/identifier-reference.fixture.ts:9:10: identifier references are not supported.",
		);
	});

	it("should reject spreads in marked cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("spread.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/spread.fixture.ts:11:4: spread properties are not supported.",
		);
	});

	it("should reject function calls other than supported join calls", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("call.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/call.fixture.ts:9:10: function calls are not supported.",
		);
	});

	it("should reject computed keys in marked cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("computed-key.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/computed-key.fixture.ts:12:4: computed object keys are not supported.",
		);
	});

	it("should reject documentation markers without static id and title strings", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("invalid-marker.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/invalid-marker.fixture.ts:11:25: documentation.id must evaluate to a string.",
		);
	});

	it("should reject marked focused cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("only.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/only.fixture.ts:11:4: documented cases cannot use only.",
		);
	});

	it("should reject marked skipped cases", ({ expect }) => {
		expect.assertions(1);

		expect(() => extractFixture("skip.fixture.ts")).toThrow(
			"test/fixtures/documentation-rule-extractor/skip.fixture.ts:11:4: documented cases cannot use skip.",
		);
	});

	it("should extract preserveFormatting when set to true", ({ expect }) => {
		expect.assertions(1);

		const sourceText = [
			'import { ts } from "@small-rules/rule-harness/rule-testers";',
			'ts.run("preserve-example", rule, {',
			"\tinvalid: [",
			"\t\t{",
			'\t\t\tcode: "for (const item of items)\\n\\tvisit(item);",',
			"\t\t\terrors: [{ messageId: 'loopBody' }],",
			'\t\t\tdocumentation: { id: "fail", preserveFormatting: true, title: "Preserved" },',
			"\t\t},",
			"\t],",
			'\tvalid: [{ code: "ok();", documentation: { id: "pass", preserveFormatting: false, title: "Default" } }],',
			"});",
		].join("\n");

		expect(extractRuleExamples(sourceText, "src/rules/general/preserve-example.test.ts")).toStrictEqual([
			{
				examples: [
					{
						id: "fail",
						code: "for (const item of items)\n\tvisit(item);",
						errors: [{ messageId: "loopBody" }],
						kind: "invalid",
						language: "ts",
						preserveFormatting: true,
						title: "Preserved",
					},
					{
						id: "pass",
						code: "ok();",
						kind: "valid",
						language: "ts",
						title: "Default",
					},
				],
				ruleName: "preserve-example",
			},
		]);
	});

	it("should reject non-boolean preserveFormatting in documentation metadata", ({ expect }) => {
		expect.assertions(1);

		const sourceText = [
			'import { ts } from "@small-rules/rule-harness/rule-testers";',
			'ts.run("preserve-example", rule, {',
			"\tinvalid: [],",
			'\tvalid: [{ code: "ok();", documentation: { id: "pass", preserveFormatting: "yes", title: "Bad" } }],',
			"});",
		].join("\n");

		expect(() => extractRuleExamples(sourceText, "src/rules/general/preserve-example.test.ts")).toThrow(
			"src/rules/general/preserve-example.test.ts:4:76: documentation.preserveFormatting must evaluate to a boolean.",
		);
	});

	it("should reject unsupported documentation metadata fields", ({ expect }) => {
		expect.assertions(1);

		const sourceText = [
			'import { ts } from "@small-rules/rule-harness/rule-testers";',
			'ts.run("preserve-example", rule, {',
			"\tinvalid: [],",
			'\tvalid: [{ code: "ok();", documentation: { id: "pass", title: "Bad", extra: true } }],',
			"});",
		].join("\n");

		expect(() => extractRuleExamples(sourceText, "src/rules/general/preserve-example.test.ts")).toThrow(
			"src/rules/general/preserve-example.test.ts:4:70: documentation only supports id, preserveFormatting, and title.",
		);
	});
});
