import { describe } from "vitest";
import { createRuleTester } from "@small-rules/rule-harness";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/prefer-module-scope-constants";

const script = createRuleTester({ language: "js", sourceType: "script" });

const moduleScopeErrors = [
	{
		message:
			"You must place screaming snake case at module scope. If this is not meant to be a module-scoped variable, use camelcase instead.",
	},
];

const nonConstErrors = [
	{
		message:
			"You must use `const` when defining screaming snake case variables. If this is not a constant, use camelcase instead.",
	},
];

describe("prefer-module-scope-constants", () => {
	js.run("prefer-module-scope-constants", rule, {
		invalid: [
			{ code: "let FOO = true;", errors: nonConstErrors },
			{ code: "{ let FOO = true; }", errors: nonConstErrors },
			{ code: "function foo() { let FOO = true; }", errors: nonConstErrors },
			{ code: "let foo = false, FOO = true;", errors: nonConstErrors },

			{ code: "{ const FOO = true; }", errors: moduleScopeErrors },
			{
				code: "function foo() { const FOO = true; }",
				errors: [
					{
						message:
							"You must place screaming snake case at module scope. If this is not meant to be a module-scoped variable, use camelcase instead.",
					},
				],
				documentation: { id: "fail", title: "Function constant at local scope" },
			},
			{ code: "{ const foo = false, FOO = true; }", errors: moduleScopeErrors },
		],
		valid: [
			{ code: "const FOO = true;", documentation: { id: "pass", title: "Module-scoped screaming constant" } },
			{ code: "const foo = true;" },
			{ code: "{ const foo = true; }" },
			{ code: "const foo = true, FOO = true;" },

			{ code: "const {FOO} = bar" },
			{ code: "{ const {FOO} = bar; }" },
			{ code: "function foo() { const {FOO} = bar; }" },
			{ code: "{ let {FOO} = bar; }" },
			{ code: "function foo() { let {FOO} = bar; }" },

			{ code: "const [FOO] = bar" },
			{ code: "{ const [FOO] = bar; }" },
			{ code: "function foo() { const [FOO] = bar; }" },
			{ code: "{ let [FOO] = bar; }" },
			{ code: "function foo() { let [FOO] = bar; }" },

			{ code: "const MY_VALUE = true; module.exports = () => { console.log(MY_VALUE); };" },
		],
	});

	script.run("prefer-module-scope-constants (script)", rule, {
		invalid: [
			{ code: "function foo() { function bar() { const FOO = true; } }", errors: moduleScopeErrors },
		],
		valid: [
			{ code: "const FOO = true;" },
			{ code: "function foo() { const FOO = true; }" },
		],
	});
});
