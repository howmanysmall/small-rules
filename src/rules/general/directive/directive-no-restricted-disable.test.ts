import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/directive/directive-no-restricted-disable";

describe("directive-no-restricted-disable", () => {
	js.run("directive-no-restricted-disable", rule, {
		invalid: [
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;",
				options: ["no-console"],
				errors: [{ messageId: "disallow" }],
				documentation: { id: "fail", title: "Restricted rule disable" },
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;",
				options: ["no-*"],
				errors: [{ messageId: "disallow" }],
			},
			{
				code: "/* oxlint-disable */\nconst x = 1;",
				options: ["no-console"],
				errors: [{ messageId: "disallow" }],
			},
			{
				code: "/* eslint-disable no-console, */\nconsole.log(1);",
				options: ["no-console"],
				errors: [{ messageId: "disallow" }],
			},
			{
				code: "console.log(1); // eslint-disable-line no-*,",
				options: ["no-*"],
				errors: [{ messageId: "disallow" }],
			},
		],
		valid: [
			{
				code: "/* eslint-disable no-alert, */\nalert(1);",
				options: ["no-console"],
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;\n/* oxlint-enable no-console */",
			},
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;",
				options: ["no-alert"],
				documentation: { id: "pass", title: "Non-restricted rule disable" },
			},
		],
	});
});
