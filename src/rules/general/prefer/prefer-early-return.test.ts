import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/prefer/prefer-early-return";

const error = {
	message:
		"Function body is wrapped in a single conditional without an else branch. This increases nesting depth and cognitive load. Invert the condition and return early: if (!condition) return; then place the main logic at the top level.",
};

describe("prefer-early-return", () => {
	js.run("prefer-early-return", rule, {
		invalid: [
			{
				code: [
					"function foo() {",
					"  if (something) {",
					"    doSomething();",
					"    doSomethingElse();",
					"  }",
					"}",
				].join("\n"),
				errors: [
					{
						message:
							"Function body is wrapped in a single conditional without an else branch. This increases nesting depth and cognitive load. Invert the condition and return early: if (!condition) return; then place the main logic at the top level.",
					},
				],
				documentation: { id: "fail", title: "Function body needs guard clause" },
			},
			{
				code: "function foo() { if (something) doSomething(); }",
				options: [{ maximumStatements: 0 }],
				errors: [error],
			},
			{
				code: "function foo() { if (something) { doSomething(); } }",
				options: [{ maximumStatements: 0 }],
				errors: [error],
			},
			{
				code: "var foo = function() { if (something) { doSomething(); doSomethingElse(); } }",
				errors: [error],
			},
			{
				code: "var foo = () => { if (something) { doSomething(); doSomethingElse(); } }",
				errors: [error],
			},
			{
				code: "callback(function() { if (something) { doSomething(); doSomethingElse(); } })",
				errors: [error],
			},
		],
		valid: [
			{
				code: [
					"function foo() {",
					"  if (!something) {",
					"    return;",
					"  }",
					"  doSomething();",
					"  doSomethingElse();",
					"}",
				].join("\n"),
				documentation: { id: "pass", title: "Early return guard clause" },
			},
			{ code: "function foo() { if (something) { doSomething(); } }" },
			{ code: "function foo() { if (something) doSomething(); }" },
			{
				code: "function foo() { if (something) { doSomething(); doSomethingElse(); } }",
				options: [{ maximumStatements: 2 }],
			},
			{ code: "function foo() { if (something) { doSomething(); doSomethingElse(); } someOtherThing(); }" },
			{
				code: "function foo() { if (something) { doSomething(); doSomethingElse(); } else { doAnotherThing(); } }",
			},
			{ code: "var foo = function() { if (something) { doSomething(); } }" },
			{ code: "var foo = () => { if (something) { doSomething(); } }" },
			{ code: "var foo = () => 'bar'" },
		],
	});
});
