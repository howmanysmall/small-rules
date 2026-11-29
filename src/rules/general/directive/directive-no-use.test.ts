import { describe } from "vitest";
import { js, tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/directive/directive-no-use";

describe("directive-no-use", () => {
	describe("block directives", () => {
		js.run("directive-no-use", rule, {
			invalid: [
				{
					code: "/* oxlint-disable no-console */\nconst x = 1;",
					errors: [{ messageId: "disallow" }],
					documentation: { id: "fail", title: "Disallow block directive comments" },
				},
			],
			valid: [
				{
					code: "/* oxlint-disable no-console */\nconst x = 1;",
					options: [{ allow: ["oxlint-disable"] }],
					documentation: { id: "pass", title: "Allow configured directive comment" },
				},
			],
		});
	});

	describe("line directives", () => {
		tsx.run("directive-no-use line directives", rule, {
			invalid: [],
			valid: [
				{
					code: "// oxlint-disable-next-line typescript/ban-ts-comment -- lol\n// @ts-nocheck\nexport const value = <div />;",
				},
			],
		});
	});
});
