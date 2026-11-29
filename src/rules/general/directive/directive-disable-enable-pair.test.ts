import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/directive/directive-disable-enable-pair";

describe("directive-disable-enable-pair", () => {
	js.run("directive-disable-enable-pair", rule, {
		invalid: [
			{
				code: "const z = 0;\n/* oxlint-disable no-console */\nconst x = 1;",
				errors: [{ messageId: "missingRulePair" }],
				documentation: { id: "fail", title: "Unpaired block disable directive" },
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;\n/* oxlint-disable no-console */\nconst y = 2;",
				errors: [{ messageId: "missingRulePair" }, { messageId: "missingRulePair" }],
			},
			{
				code: "const x = 1;\n/* oxlint-disable no-console */\nconst y = 2;",
				errors: [{ messageId: "missingRulePair" }],
			},
			{
				code: "/* oxlint-disable */\nconst x = 1;",
				errors: [{ messageId: "missingPair" }],
			},
			{
				code: "/* eslint-disable no-console, */\nconst x = 1;",
				errors: [{ data: { ruleId: "no-console" }, messageId: "missingRulePair" }],
				documentation: { id: "fail-trailing-comma", title: "Trailing comma names no extra rule" },
			},
			{
				code: "/* eslint-disable */\nconst x = 1;",
				errors: [{ messageId: "missingPair" }],
			},
		],
		valid: [
			{
				code: "",
				options: [{ allowWholeFile: true }],
			},
			{
				code: "/* oxlint-disable no-console */",
				options: [{ allowWholeFile: true }],
				documentation: {
					id: "pass-comment-only-file",
					title: "Comment-only file has no first token, so the directive covers the whole file",
				},
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;",
				options: [{ allowWholeFile: true }],
			},
			{
				code: "// oxlint-disable no-console\nconst x = 1;",
				options: [{ allowWholeFile: true }],
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;\n/* oxlint-enable no-console */",
				documentation: { id: "pass", title: "Properly paired disable directive" },
			},
			{
				code: "/* oxlint-disable */\nconst x = 1;\n/* oxlint-enable */",
			},
			{
				code: "const x = 1;\n// oxlint-disable-line no-console",
			},
			{
				code: "/* eslint-disable no-console, */\nconst x = 1;\n/* eslint-enable no-console */",
				documentation: {
					id: "pass-trailing-comma",
					title: "Trailing comma names no extra rule to enable",
				},
			},
			{
				code: "/* eslint-disable */\nconst x = 1;\n/* eslint-enable */",
			},
			{
				code: "const x = 1;\n// oxlint-disable-next-line no-console\nconst y = 2;",
			},
		],
	});
});
