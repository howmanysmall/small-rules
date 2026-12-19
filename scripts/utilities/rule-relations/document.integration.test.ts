import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { parseGeneratedRelations } from "$documentation/data/rule/rule-relations";
import {
	createCacheKey,
	createJudgmentCache,
	createReasonCache,
	toStringStable,
} from "$script-utilities/rule-relations/cache";
import { createReasonMessages, validateReason } from "$script-utilities/rule-relations/reasons";
import { createRelationDocument, renderRelationDocument } from "$script-utilities/rule-relations/render";
import { checkRelationsDocument } from "$script-utilities/rule-relations/validate";

import { createJudgments } from "./fixtures";

import type { RuleRelation } from "$documentation/data/rule/rule-relations";
import type { RuleCard } from "$script-utilities/rule-relations/types";

const cacheKeyPattern = /^[0-9a-f]{64}$/u;

function recordFromEntries<TValue>(entries: ReadonlyArray<readonly [string, TValue]>): Record<string, TValue> {
	return Object.fromEntries(entries);
}

const cardFixtures = {
	"no-print": {
		name: "no-print",
		category: "roblox",
		description: "Use Log instead of print().",
		examples: [],
		messages: ["Use Log instead of print()."],
		options: "{}",
		rationale: "Raw logging has no levels.",
		sharedUtilities: ["createBannedGlobalCallRule"],
		title: "No Print",
	},
	"no-warn": {
		name: "no-warn",
		category: "roblox",
		description: "Use Log instead of warn().",
		examples: [],
		messages: ["Use Log instead of warn()."],
		options: "{}",
		rationale: "Raw logging has no levels.",
		sharedUtilities: ["createBannedGlobalCallRule"],
		title: "No Warn",
	},
} satisfies Record<string, RuleCard>;

const supersedesDraft = {
	from: "directive-no-use",
	kind: "supersedes",
	reason: "Banning block directives removes the surface directive-disable-enable-pair refines.",
	to: "directive-disable-enable-pair",
} satisfies RuleRelation;

const relatedDraft = {
	from: "no-print",
	kind: "related",
	reason: "Shared factory and shared destination.",
	to: "no-warn",
} satisfies RuleRelation;

const judgmentsFixture = createJudgments();

const evidenceFixture = {
	judgments: judgmentsFixture,
	left: "no-print",
	right: "no-warn",
	strength: 0.9,
} satisfies NonNullable<Parameters<typeof createRelationDocument>[0]["edges"][number]["evidence"]>;

const firstEdgeFixture = {
	evidence: evidenceFixture,
	from: "no-print",
	kind: "related",
	reason: "Shared factory and shared destination.",
	to: "no-warn",
} satisfies Parameters<typeof createRelationDocument>[0]["edges"][number];

const secondEdgeFixture = {
	from: "no-error",
	kind: "related",
	reason: "Failure flow.",
	to: "no-print",
} satisfies Parameters<typeof createRelationDocument>[0]["edges"][number];

const modelsFixture = { decisions: "~typesafe/jev-latest", reasons: "anthropic/claude-sonnet-5" };

describe("stableStringify", () => {
	it("should be independent of object key order", ({ expect }) => {
		expect.assertions(2);

		const reorderedNested = recordFromEntries([
			["y", 2],
			["x", 1],
		]);

		const reorderedObject = recordFromEntries<number | Record<string, number>>([
			["nested", reorderedNested],
			["a", 1],
		]);

		const reorderedPair = recordFromEntries([
			["b", 2],
			["a", 1],
		]);

		expect(toStringStable({ a: 1, nested: { x: 1, y: 2 } })).toBe(toStringStable(reorderedObject));
		expect(createCacheKey({ a: 1, b: 2 })).toBe(createCacheKey(reorderedPair));
	});

	it("should distinguish different values", ({ expect }) => {
		expect.assertions(2);

		expect(createCacheKey({ a: 1 })).not.toBe(createCacheKey({ a: 2 }));
		expect(createCacheKey({ a: 1 })).toMatch(cacheKeyPattern);
	});
});

describe("file caches", () => {
	it("should round-trip judgment and reason values", async ({ expect, onTestFinished }) => {
		expect.assertions(4);

		const directory = await mkdtemp(nodePath.join(tmpdir(), "rule-relations-cache-"));

		onTestFinished(async () => {
			await rm(directory, { force: true, recursive: true });
		});

		const judgmentCache = createJudgmentCache(nodePath.join(directory, "judgments"));
		const reasonCache = createReasonCache(nodePath.join(directory, "reasons"));

		await Promise.all([judgmentCache.set("pair", judgmentsFixture), reasonCache.set("pair", "One sentence.")]);

		const [judgment, missingJudgment, reason, missingReason] = await Promise.all([
			judgmentCache.get("pair"),
			judgmentCache.get("missing"),
			reasonCache.get("pair"),
			reasonCache.get("missing"),
		]);

		expect(judgment).toStrictEqual(judgmentsFixture);
		expect(missingJudgment).toBeUndefined();
		expect(reason).toBe("One sentence.");
		expect(missingReason).toBeUndefined();
	});

	it("should treat corrupt cache files as misses", async ({ expect, onTestFinished }) => {
		expect.assertions(2);

		const directory = await mkdtemp(nodePath.join(tmpdir(), "rule-relations-cache-"));

		onTestFinished(async () => {
			await rm(directory, { force: true, recursive: true });
		});

		await Promise.all([
			writeFile(nodePath.join(directory, "broken.json"), "not json", "utf8"),
			writeFile(nodePath.join(directory, "wrong.json"), '{"unexpected": true}', "utf8"),
		]);

		const cache = createJudgmentCache(directory);

		const [broken, wrong] = await Promise.all([cache.get("broken"), cache.get("wrong")]);

		expect(broken).toBeUndefined();
		expect(wrong).toBeUndefined();
	});
});

describe(createReasonMessages, () => {
	it("should ask for one sentence grounded in both rule cards", ({ expect }) => {
		expect.assertions(4);

		const messages = createReasonMessages({
			left: cardFixtures["no-print"],
			relation: relatedDraft,
			right: cardFixtures["no-warn"],
		});

		expect(messages).toHaveLength(1);
		expect(messages[0]?.role).toBe("user");
		expect(messages[0]?.content).toContain("no-print");
		expect(messages[0]?.content).toContain("no-warn");
	});

	it("should ask for both rule names in backticks", ({ expect }) => {
		expect.assertions(1);

		const [message] = createReasonMessages({
			left: cardFixtures["no-print"],
			relation: relatedDraft,
			right: cardFixtures["no-warn"],
		});

		expect(message?.content).toContain("Write both rule names in backticks");
	});

	it("should quote a rejected sentence and its problems on a retry", ({ expect }) => {
		expect.assertions(4);

		const base = { left: cardFixtures["no-print"], relation: relatedDraft, right: cardFixtures["no-warn"] };
		const [first] = createReasonMessages(base);

		const [retry] = createReasonMessages({
			...base,
			previous: {
				problems: ["Reason exceeds 160 characters (190).", 'Reason mentions unrelated rule "no-error".'],
				reason: "An overlong sentence.",
			},
		});

		expect(retry?.content.startsWith(`${first?.content}\n`)).toBe(true);
		expect(retry?.content).toContain('"An overlong sentence."');
		expect(retry?.content).toContain("Reason exceeds 160 characters (190).");
		expect(retry?.content).toContain('Reason mentions unrelated rule "no-error".');
	});
});

describe(validateReason, () => {
	const allNames = ["directive-disable-enable-pair", "directive-no-use", "no-error", "no-print", "no-warn"];

	it("should accept a grounded one-liner", ({ expect }) => {
		expect.assertions(1);

		expect(
			validateReason({
				allNames,
				reason: "Both rules push raw output toward structured Log calls.",
				relation: relatedDraft,
			}),
		).toStrictEqual([]);
	});

	it("should reject third-rule mentions, empty text, newlines, and overlong text", ({ expect }) => {
		expect.assertions(4);

		expect(validateReason({ allNames, reason: "See no-error for failures.", relation: relatedDraft })).toHaveLength(
			1,
		);

		expect(validateReason({ allNames, reason: "  ", relation: relatedDraft })).toHaveLength(1);
		expect(validateReason({ allNames, reason: "One\ntwo.", relation: relatedDraft })).toHaveLength(1);
		expect(validateReason({ allNames, reason: "x".repeat(161), relation: relatedDraft })).toHaveLength(1);
	});

	it("should allow naming both endpoints of a directed relation", ({ expect }) => {
		expect.assertions(1);

		expect(
			validateReason({
				allNames,
				reason: "Banning block directives removes the surface directive-disable-enable-pair refines.",
				relation: supersedesDraft,
			}),
		).toStrictEqual([]);
	});
});

describe(createRelationDocument, () => {
	it("should sort edges deterministically regardless of input order", ({ expect }) => {
		expect.assertions(1);

		expect(
			createRelationDocument({ edges: [firstEdgeFixture, secondEdgeFixture], models: modelsFixture }),
		).toStrictEqual(
			createRelationDocument({ edges: [secondEdgeFixture, firstEdgeFixture], models: modelsFixture }),
		);
	});

	it("should emit edges the documentation parser accepts", ({ expect }) => {
		expect.assertions(2);

		const document = createRelationDocument({ edges: [firstEdgeFixture], models: modelsFixture });

		expect(document.generator).toBe("scripts/regenerate-relations.ts");
		expect(parseGeneratedRelations(document.edges)).toHaveLength(1);
	});
});

describe(renderRelationDocument, () => {
	it("should serialize the document with a trailing newline", ({ expect }) => {
		expect.assertions(2);

		const output = renderRelationDocument({
			edges: [firstEdgeFixture],
			models: modelsFixture,
		});

		expect(output.endsWith("\n")).toBe(true);
		expect(output.startsWith('{\n\t"edges"')).toBe(true);
	});
});

describe(checkRelationsDocument, () => {
	it("should accept a well-formed document", ({ expect }) => {
		expect.assertions(1);

		expect(
			checkRelationsDocument({
				denylist: [],
				edges: [{ from: "no-print", kind: "related", reason: "Shared factory.", to: "no-warn" }],
				maxRelationsPerRule: 8,
				pins: [],
			}),
		).toStrictEqual([]);
	});

	it("should report unparseable edges, conflicting pins, and cap violations", ({ expect }) => {
		expect.assertions(3);

		const broken = checkRelationsDocument({
			denylist: [],
			edges: [{ from: "no-such-rule", kind: "related", reason: "Nope.", to: "no-warn" }],
			maxRelationsPerRule: 8,
			pins: [],
		});

		const duplicatePins = checkRelationsDocument({
			denylist: [],
			edges: [],
			maxRelationsPerRule: 8,
			pins: [relatedDraft, { ...relatedDraft, reason: "Second." }],
		});

		const overCap = checkRelationsDocument({
			denylist: [],
			edges: [
				{ from: "no-error", kind: "related", reason: "One.", to: "no-print" },
				{ from: "no-print", kind: "related", reason: "Two.", to: "no-warn" },
			],
			maxRelationsPerRule: 1,
			pins: [],
		});

		expect(broken.join("\n")).toContain("Unknown rule name");
		expect(duplicatePins).toHaveLength(1);
		expect(overCap).toHaveLength(1);
	});

	it("should report pins that their own denylist would suppress", ({ expect }) => {
		expect.assertions(1);

		const problems = checkRelationsDocument({
			denylist: [{ from: "no-warn", to: "no-print" }],
			edges: [],
			maxRelationsPerRule: 8,
			pins: [relatedDraft],
		});

		expect(problems).toHaveLength(1);
	});
});
