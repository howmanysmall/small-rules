import { readdir, readFile } from "node:fs/promises";
import nodePath from "node:path";
import { cwd } from "node:process";

import { extractRuleExamples } from "$documentation/utilities/extract-rule-examples";
import { formatRuleExampleAsync } from "$documentation/utilities/format-rule-example";

import { ruleManifest } from "./rule-manifest";

import type { RuleExample } from "$documentation/utilities/extract-rule-examples";

import type { RuleManifestEntry, RuleName } from "./rule-manifest";

const workingDirectory = cwd();
const repositoryRoot = nodePath.basename(workingDirectory) === "documentation" ? ".." : ".";
const RULES_DIRECTORY = "src/rules";
const rulesDirectory = nodePath.resolve(workingDirectory, repositoryRoot, RULES_DIRECTORY);

type ExamplesByRuleName = ReadonlyMap<string, ReadonlyArray<RuleExample>>;

async function loadExamplesByRuleNameAsync(): Promise<ExamplesByRuleName> {
	const allRelativePaths = await readdir(rulesDirectory, { encoding: "utf8", recursive: true });
	const testFileRelativePaths = allRelativePaths
		.filter((relativePath) => relativePath.endsWith(".test.ts"))
		.toSorted();
	const testFiles = await Promise.all(
		testFileRelativePaths.map(async (testFileRelativePath) => ({
			relativePath: `${RULES_DIRECTORY}/${testFileRelativePath}`,
			sourceText: await readFile(nodePath.join(rulesDirectory, testFileRelativePath), "utf8"),
		})),
	);
	const examplesByRuleName = new Map<string, Array<RuleExample>>();

	for (const { relativePath, sourceText } of testFiles) {
		for (const extraction of extractRuleExamples(sourceText, relativePath)) {
			const examples = examplesByRuleName.get(extraction.ruleName) ?? new Array<RuleExample>();
			examplesByRuleName.set(extraction.ruleName, examples);

			for (const example of extraction.examples) {
				examples.push(example);
			}
		}
	}

	return examplesByRuleName;
}

const collator = new Intl.Collator();

function orderExamples(examples: ReadonlyArray<RuleExample>): Array<RuleExample> {
	return examples.toSorted(
		(left, right) => collator.compare(left.kind, right.kind) || collator.compare(left.id, right.id),
	);
}

async function formatRuleEntryAsync(
	entry: RuleManifestEntry,
	examplesByRuleName: ExamplesByRuleName,
): Promise<readonly [RuleName, ReadonlyArray<RuleExample>]> {
	const rawExamples = orderExamples(examplesByRuleName.get(entry.name) ?? []);
	const formattedExamples = await Promise.all(rawExamples.map(formatRuleExampleAsync));
	return [entry.name, formattedExamples];
}

async function loadRuleExamplesAsync(): Promise<ReadonlyMap<RuleName, ReadonlyArray<RuleExample>>> {
	const examplesByRuleName = await loadExamplesByRuleNameAsync();
	const entryPromises = new Array<Promise<readonly [RuleName, ReadonlyArray<RuleExample>]>>();

	for (const category of ruleManifest.categories) {
		for (const entry of category.rules) {
			entryPromises.push(formatRuleEntryAsync(entry, examplesByRuleName));
		}
	}

	const formattedEntries = await Promise.all(entryPromises);
	return new Map<RuleName, ReadonlyArray<RuleExample>>(formattedEntries);
}

// oxlint-disable-next-line antfu/no-top-level-await -- Formats extracted rule examples once at module load.
export const ruleExamples = await loadRuleExamplesAsync();
