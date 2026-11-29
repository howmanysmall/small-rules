import { describe } from "vitest";
import { createRuleTester } from "@small-rules/rule-harness";
import { defineRule } from "oxlint-plugin-utilities";

import {
	countExpectCalls,
	getTestCallback,
	hasShortCircuitedExpectCall,
	isExpectAssertionsCall,
	isExpectHasAssertionsCall,
	isTestCaseCall,
} from "$oxc-utilities/jest-utilities";

import type { Visitor } from "oxlint-plugin-utilities";

const tester = createRuleTester({ language: "js", sourceType: "module" });

describe("jest utilities", () => {
	const testCaseMessages = {
		callback: "callback",
		"expect-assertions": "expect-assertions",
		"has-assertions": "has-assertions",
		none: "none",
		"not-test": "not-test",
		test: "test",
	};

	const testCaseRule = defineRule({
		create(context): Visitor {
			return {
				CallExpression(node): void {
					if (isExpectAssertionsCall(node)) {
						context.report({ messageId: "expect-assertions", node });

						return;
					}

					if (isExpectHasAssertionsCall(node)) {
						context.report({ messageId: "has-assertions", node });

						return;
					}

					if (!isTestCaseCall(node)) {
						context.report({ messageId: "not-test", node });

						return;
					}

					context.report({ messageId: getTestCallback(node) === undefined ? "none" : "callback", node });
				},
			} satisfies Visitor;
		},
		meta: { messages: testCaseMessages, schema: [], type: "problem" },
	});

	describe("test case call detection", () => {
		tester.run("jest-utilities-test-cases", testCaseRule, {
			invalid: [
				{ code: "it('works', () => {});", errors: [{ messageId: "callback" }] },
				{ code: "test.only('works', () => {});", errors: [{ messageId: "callback" }] },
				{ code: "it.skip('works', () => {});", errors: [{ messageId: "callback" }] },
				{
					code: "test.each([[1]])('works', () => {});",
					errors: [{ messageId: "callback" }, { messageId: "not-test" }],
				},
				{
					code: "it()('works', () => {});",
					errors: [{ messageId: "not-test" }, { messageId: "none" }],
				},
				{ code: "it('works');", errors: [{ messageId: "none" }] },
				{ code: "describe('group', () => {});", errors: [{ messageId: "not-test" }] },
				{ code: "expect.assertions(1);", errors: [{ messageId: "expect-assertions" }] },
				{ code: "expect.hasAssertions();", errors: [{ messageId: "has-assertions" }] },
			],
			valid: [],
		});
	});

	const countMessages = {
		callback: "callback",
		deterministic: "deterministic",
		indeterminate: "indeterminate",
		loop: "loop",
	};

	const countRule = defineRule({
		create(context): Visitor {
			return {
				FunctionDeclaration(node): void {
					if (node.body === null) return;

					const count = countExpectCalls(node.body, ["assert"]);

					if (count.hasExpectInLoop) {
						context.report({ messageId: "loop", node });

						return;
					}

					if (count.hasExpectInCallback) {
						context.report({ messageId: "callback", node });

						return;
					}

					if (count.hasIndeterminate) {
						context.report({ messageId: "indeterminate", node });

						return;
					}

					if (count.deterministic > 0) {
						context.report({ messageId: "deterministic", node });
					}
				},
			} satisfies Visitor;
		},
		meta: { messages: countMessages, schema: [], type: "problem" },
	});

	describe("expect call counting", () => {
		tester.run("jest-utilities-expect-count", countRule, {
			invalid: [
				{
					code: "function run() { expect(value).toBe(true); assert(value); }",
					errors: [{ messageId: "deterministic" }],
				},
				{
					code: "function run() { if (value) expect(value).toBe(true); }",
					errors: [{ messageId: "indeterminate" }],
				},
				{
					code: "function run() { for (const value of values) expect(value).toBe(true); }",
					errors: [{ messageId: "loop" }],
				},
				{
					code: "function run() { values.map((value) => expect(value).toBe(true)); }",
					errors: [{ messageId: "callback" }],
				},
			],
			valid: ["function run() { assert.notAnAssertion(); }"],
		});
	});

	const shortCircuitRule = defineRule({
		create(context): Visitor {
			return {
				FunctionDeclaration(node): void {
					if (node.body === null) return;

					if (hasShortCircuitedExpectCall(node.body, ["assert"])) {
						context.report({ messageId: "short-circuited", node });
					}
				},
			} satisfies Visitor;
		},
		meta: { messages: { "short-circuited": "short-circuited" }, schema: [], type: "problem" },
	});

	describe("short-circuited expect detection", () => {
		tester.run("jest-utilities-short-circuit", shortCircuitRule, {
			invalid: [
				{
					code: "function run() { enabled && expect(value).toBe(true); }",
					errors: [{ messageId: "short-circuited" }],
				},
				{
					code: "function run() { fallback ?? assert(value); }",
					errors: [{ messageId: "short-circuited" }],
				},
				{
					code: "function run() { helper?.(expect(value).toBe(true)); }",
					errors: [{ messageId: "short-circuited" }],
				},
			],
			valid: [
				"function run() { expect(value).toBe(true); }",
				"function run() { if (enabled) expect(value).toBe(true); }",
				"function run() { enabled && check(); expect(value).toBe(true); }",
				"function run() { enabled && notExpect(value); }",
			],
		});
	});
});
