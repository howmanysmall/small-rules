import { access, readdir, readFile } from "node:fs/promises";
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

async function checkPathExistsAsync(path: string): Promise<boolean> {
	try {
		await access(path);

		return true;
	} catch {
		return false;
	}
}

async function getMissingPathsAsync(paths: ReadonlyArray<string>): Promise<ReadonlyArray<string>> {
	const existing = await Promise.all(paths.map(async (path) => checkPathExistsAsync(path)));

	return paths.filter((_, index) => existing[index] !== true);
}

async function getRulePageSourcesAsync(): Promise<ReadonlyArray<RulePageSource>> {
	const relativePaths = await readdir(rulePagesDirectory, { encoding: "utf8", recursive: true });

	const pagePaths = relativePaths
		.filter((relativePath) => relativePath.endsWith(".mdx") && nodePath.basename(relativePath) !== "index.mdx")
		.map((relativePath) => nodePath.join(rulePagesDirectory, relativePath));

	return Promise.all(
		pagePaths.map(async (path) => {
			const source = await readFile(path, "utf8");

			const props = [...source.matchAll(RULE_PAGE_PROPS)];

			return { name: props[0]?.groups?.name, path, propCount: props.length };
		}),
	);
}

describe("rule page routes", () => {
	it("should keep one authored MDX page per manifest rule", async ({ expect }) => {
		expect.assertions(1);

		expect(await getMissingPathsAsync([...getExpectedRulePagePaths().keys()])).toStrictEqual([]);
	});

	it("should not contain orphan rule pages", async ({ expect }) => {
		expect.assertions(1);

		const expectedRulePagePaths = getExpectedRulePagePaths();

		const rulePageSources = await getRulePageSourcesAsync();

		expect(
			rulePageSources.map(({ path }) => path).filter((path) => !expectedRulePagePaths.has(path)),
		).toStrictEqual([]);
	});

	it("should bind exactly one RulePage wrapper per page to the route's rule", async ({ expect }) => {
		expect.assertions(2);

		const expectedRulePagePaths = getExpectedRulePagePaths();

		const rulePageSources = await getRulePageSourcesAsync();

		const mismatches = rulePageSources.filter((source) => isRulePageMismatch(source, expectedRulePagePaths));

		expect(mismatches.filter(({ propCount }) => propCount !== 1).map(({ path }) => path)).toStrictEqual([]);

		expect(
			mismatches
				.filter(({ propCount }) => propCount === 1)
				.map(({ name, path }) => formatRulePageMismatch(name, path)),
		).toStrictEqual([]);
	});

	it("should provide an all-rules page and one landing page per category", async ({ expect }) => {
		expect.assertions(1);

		const indexPaths = [
			nodePath.join(rulePagesDirectory, "index.mdx"),
			...ruleManifest.categories.map((category) => nodePath.join(rulePagesDirectory, category.key, "index.mdx")),
		];

		expect(await getMissingPathsAsync(indexPaths)).toStrictEqual([]);
	});
});
