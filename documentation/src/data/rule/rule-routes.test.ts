import { existsSync, readdirSync, readFileSync } from "node:fs";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { getRulePath, ruleManifest } from "$documentation/data/rule/rule-manifest";

const docsContentDirectory = nodePath.join(import.meta.dirname, "..", "..", "content", "docs");
const rulePagesDirectory = nodePath.join(docsContentDirectory, "rules");
const RULE_PAGE_PROPS = /<RulePage\s+rule="(?<name>[^"]+)"/gu;

interface RulePageSource {
	readonly name: string | undefined;
	readonly path: string;
	readonly propCount: number;
}

function isRulePageMismatch(
	{ name, path, propCount }: RulePageSource,
	expectedRulePagePaths: ReadonlyMap<string, string>,
): boolean {
	return propCount !== 1 || expectedRulePagePaths.get(path) !== name;
}

function formatRulePageMismatch(name: string | undefined, path: string): string {
	return `${nodePath.relative(docsContentDirectory, path)}: ${name ?? ""}`;
}

function getExpectedRulePagePaths(): ReadonlyMap<string, string> {
	const paths = new Map<string, string>();

	for (const category of ruleManifest.categories) {
		for (const entry of category.rules) {
			paths.set(nodePath.join(docsContentDirectory, `${getRulePath(category, entry.name)}.mdx`), entry.name);
		}
	}

	return paths;
}

function getRulePageSources(): ReadonlyArray<RulePageSource> {
	const relativePaths = readdirSync(rulePagesDirectory, { encoding: "utf8", recursive: true });
	const pages = new Array<RulePageSource>();

	for (const relativePath of relativePaths) {
		if (!relativePath.endsWith(".mdx") || nodePath.basename(relativePath) === "index.mdx") continue;

		const path = nodePath.join(rulePagesDirectory, relativePath);
		const source = readFileSync(path, "utf8");
		const props = [...source.matchAll(RULE_PAGE_PROPS)];

		pages.push({ name: props[0]?.groups?.name, path, propCount: props.length });
	}

	return pages;
}

describe("rule page routes", () => {
	it("should keep one authored MDX page per manifest rule", ({ expect }) => {
		expect.assertions(1);

		expect([...getExpectedRulePagePaths().keys()].filter((path) => !existsSync(path))).toStrictEqual([]);
	});

	it("should not contain orphan rule pages", ({ expect }) => {
		expect.assertions(1);

		const expectedRulePagePaths = getExpectedRulePagePaths();

		expect(
			getRulePageSources()
				.map(({ path }) => path)
				.filter((path) => !expectedRulePagePaths.has(path)),
		).toStrictEqual([]);
	});

	it("should bind exactly one RulePage wrapper per page to the route's rule", ({ expect }) => {
		expect.assertions(2);

		const expectedRulePagePaths = getExpectedRulePagePaths();
		const mismatches = getRulePageSources().filter((source) => isRulePageMismatch(source, expectedRulePagePaths));

		expect(mismatches.filter(({ propCount }) => propCount !== 1).map(({ path }) => path)).toStrictEqual([]);

		expect(
			mismatches
				.filter(({ propCount }) => propCount === 1)
				.map(({ name, path }) => formatRulePageMismatch(name, path)),
		).toStrictEqual([]);
	});

	it("should provide an all-rules page and one landing page per category", ({ expect }) => {
		expect.assertions(1);

		const indexPaths = [
			nodePath.join(rulePagesDirectory, "index.mdx"),
			...ruleManifest.categories.map((category) => nodePath.join(rulePagesDirectory, category.key, "index.mdx")),
		];

		expect(indexPaths.filter((path) => !existsSync(path))).toStrictEqual([]);
	});
});
