import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/directive/directive-no-duplicate-disable";

describe("directive-no-duplicate-disable", () => {
	js.run("directive-no-duplicate-disable", rule, {
		invalid: [
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;\n/* oxlint-disable no-console */",
				errors: [{ messageId: "duplicateRule" }],
				documentation: { id: "fail", title: "Duplicate rule disable directive" },
			},
			{
				code: "/* oxlint-disable */\nconst x = 1;\n/* oxlint-disable */",
				errors: [{ messageId: "duplicate" }],
			},
		],
		valid: [
			{
				code: "/* oxlint-disable no-console */\nconst x = 1;\n/* oxlint-enable no-console */",
				documentation: { id: "pass", title: "Paired disable and enable" },
			},
			"/* oxlint-disable */\nconst x = 1;\n/* oxlint-enable */",
			"const x = 1;\n// oxlint-disable-line no-console",
		],
	});
});
