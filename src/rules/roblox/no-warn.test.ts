import { describe } from "vitest";
import { js, ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-warn";

describe("no-warn", () => {
	js.run("no-warn", rule, {
		invalid: [
			{
				code: "warn('Hello');",
				errors: [{ messageId: "noWarn" }],
				documentation: { id: "fail", title: "global warn call" },
			},
			{
				code: "warn(value);",
				errors: [{ messageId: "noWarn" }],
			},
			{
				code: "warn();",
				errors: [{ messageId: "noWarn" }],
			},
			{
				code: "warn('test', 'multiple', 'args');",
				errors: [{ messageId: "noWarn" }],
			},
			{
				code: "const x = warn(123);",
				errors: [{ messageId: "noWarn" }],
			},
			{
				code: "condition ? warn('yes') : warn('no');",
				errors: [{ messageId: "noWarn" }, { messageId: "noWarn" }],
			},
		],
		valid: [
			{
				code: 'import { warn } from "./log"; warn("message");',
				documentation: { id: "pass", title: "imported warn binding" },
			},
			{
				code: "function run(warn) { warn('message'); }",
				documentation: { id: "pass-parameter", title: "warn as a parameter name" },
			},
			"function warn(message) { return message; } warn('message');",
			{
				code: "Log.warn('Hello');",
				documentation: { id: "pass-logger-call", title: "logger warn call" },
			},
			"Log.Warning(value);",
			"console.log('test');",
			"const warn = 'string';",
			"const warnMessage = () => value;",
			"obj.warn();",
			"obj['warn']();",
			"warner();",
			"warning = true;",
		],
	});

	ts.run("no-warn type-only bindings", rule, {
		invalid: [
			{ code: 'type warn = string;\nwarn("a");', errors: [{ messageId: "noWarn" }] },
			{ code: 'interface warn {}\nwarn("a");', errors: [{ messageId: "noWarn" }] },
		],
		valid: [],
	});
});
