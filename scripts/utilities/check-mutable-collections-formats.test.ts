import { stripVTControlCharacters } from "node:util";
import { describe, it } from "vitest";

import { formatFindings, isOutputFormat, OUTPUT_FORMATS } from "./check-mutable-collections-formats";

import type { MutableCollectionFinding } from "./check-mutable-collections";

const FINDINGS: ReadonlyArray<MutableCollectionFinding> = [
	{
		name: "coveredPaths",
		column: 33,
		file: "/repo/src/rules/no-dead-store.ts",
		kind: "Array",
		length: 12,
		line: 299,
		message: "Prefer `ReadonlyArray` over `Array`.",
		rule: "mutable-array",
	},
	{
		name: "names",
		column: 8,
		file: "/repo/src/rules/no-dead-store.ts",
		kind: "Set",
		length: 5,
		line: 563,
		message: "Prefer `ReadonlySet` over `Set`.",
		rule: "mutable-set",
	},
];

const SOURCE =
	"function findFirstMergeablePair(coveredPaths: Array<ReadonlyArray<BranchStep>>): void {}\nconst names = computeNames();\nreturn names.size;\n";

describe("check-mutable-collections-formats", () => {
	it("should recognize every oxlint format name", ({ expect }) => {
		expect.assertions(3);

		expect(OUTPUT_FORMATS).toStrictEqual([
			"agent",
			"checkstyle",
			"default",
			"github",
			"gitlab",
			"json",
			"junit",
			"sarif",
			"stylish",
			"unix",
		]);

		expect(isOutputFormat("sarif")).toBe(true);
		expect(isOutputFormat("yaml")).toBe(false);
	});

	it("should render unix and agent formats as one line per finding", ({ expect }) => {
		expect.assertions(2);

		expect(formatFindings(FINDINGS, "unix", new Map())).toBe(
			"/repo/src/rules/no-dead-store.ts:299:33: Prefer `ReadonlyArray` over `Array`. [mutable-array]\n" +
				"/repo/src/rules/no-dead-store.ts:563:8: Prefer `ReadonlySet` over `Set`. [mutable-set]\n",
		);

		expect(formatFindings(FINDINGS, "agent", new Map())).toBe(
			"/repo/src/rules/no-dead-store.ts:299:33: mutable-array: Prefer `ReadonlyArray` over `Array`.\n" +
				"/repo/src/rules/no-dead-store.ts:563:8: mutable-set: Prefer `ReadonlySet` over `Set`.\n",
		);
	});

	it("should render the github workflow command format", ({ expect }) => {
		expect.assertions(1);

		expect(formatFindings(FINDINGS, "github", new Map())).toContain(
			"::warning file=/repo/src/rules/no-dead-store.ts,line=299,col=33,title=mutable-array::Prefer `ReadonlyArray` over `Array`.",
		);
	});

	it("should render json, gitlab, sarif, checkstyle, and junit as structured markup", ({ expect }) => {
		expect.assertions(6);

		const parsed = JSON.parse(formatFindings(FINDINGS, "json", new Map()));

		expect(parsed).toMatchObject([
			{ line: 299, rule: "mutable-array" },
			{ line: 563, rule: "mutable-set" },
		]);

		const gitlab = JSON.parse(formatFindings(FINDINGS, "gitlab", new Map()));

		expect(gitlab).toMatchObject([
			{ check_name: "mutable-array", severity: "minor" },
			{ check_name: "mutable-set", severity: "minor" },
		]);

		const sarif = JSON.parse(formatFindings(FINDINGS, "sarif", new Map()));

		expect(sarif).toMatchObject({
			runs: [{ results: [{ ruleId: "mutable-array" }, { ruleId: "mutable-set" }] }],
		});

		expect(formatFindings(FINDINGS, "checkstyle", new Map())).toContain('source="mutable-set"');
		expect(formatFindings(FINDINGS, "junit", new Map())).toContain("<failure");
		expect(formatFindings(FINDINGS, "junit", new Map())).toContain('tests="2"');
	});

	it("should render the default format like oxlint with a source snippet and underline", ({ expect }) => {
		expect.assertions(6);

		const output = stripVTControlCharacters(
			formatFindings(
				FINDINGS.map((finding) => ({ ...finding, line: 1 })).slice(0, 1),
				"default",
				new Map([["/repo/src/rules/no-dead-store.ts", SOURCE]]),
				{
					cwd: "/repo",
					durationSeconds: 0.42,
					fileCount: 1,
				},
			),
		);

		expect(output).toContain("mutable-array: Prefer `ReadonlyArray` over `Array`.");
		expect(output).toContain("[src/rules/no-dead-store.ts:1:33]");
		expect(output).toContain("coveredPaths: Array<ReadonlyArray<BranchStep>>");
		expect(output).toContain("────────────");
		expect(output).toContain("Found 1 finding.");
		expect(output).toContain("Finished in 0.4s on 1 file.");
	});

	it("should render the stylish format with a findings summary", ({ expect }) => {
		expect.assertions(2);

		const output = formatFindings(FINDINGS, "stylish", new Map());

		expect(output).toContain("299:33");
		expect(output).toContain("2 findings.");
	});
});
