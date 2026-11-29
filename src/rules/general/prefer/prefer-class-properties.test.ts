import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/general/prefer/prefer-class-properties";

const classPropertyErrors = [
	{
		message:
			"Class property declarations are disabled by rule configuration (mode: 'never'). Move initialization into the constructor: this.propertyName = value; inside constructor().",
	},
];

const assignErrors = [
	{
		message:
			"Constructor assigns a literal value to this.property. Literals are static and known at class definition time. Move to a class property declaration: propertyName = value; at class level. This clarifies intent and reduces constructor complexity.",
	},
];

describe("prefer-class-properties", () => {
	js.run("prefer-class-properties", rule, {
		invalid: [
			{ code: 'class Foo { foo = "bar"; }', options: ["never"], errors: classPropertyErrors },
			{ code: "class Foo { foo = bar(); }", options: ["never"], errors: classPropertyErrors },
			{ code: "class Foo { foo = 123; }", options: ["never"], errors: classPropertyErrors },

			{
				code: "class Foo { constructor() { this.foo = 123; } }",
				options: ["always"],
				errors: [
					{
						message:
							"Constructor assigns a literal value to this.property. Literals are static and known at class definition time. Move to a class property declaration: propertyName = value; at class level. This clarifies intent and reduces constructor complexity.",
					},
				],
				documentation: { id: "fail", title: "Constructor literal class property" },
			},
			{
				code: "const Foo = class { constructor() { this.foo = 123; } };",
				options: ["always"],
				errors: assignErrors,
			},
			{ code: "class Foo { constructor() { this.foo = false; } }", options: ["always"], errors: assignErrors },
			{
				code: "class Foo { constructor() { this.foo = /something/; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{ code: "class Foo { constructor() { this.foo = '123'; } }", options: ["always"], errors: assignErrors },
			{
				code: "class Foo { constructor() { this.foo = '123'.toUpperCase(); } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = 'bar'.length; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{ code: "class Foo { constructor() { this.foo = []; } }", options: ["always"], errors: assignErrors },
			{ code: "class Foo { constructor() { this.foo = [, 123]; } }", options: ["always"], errors: assignErrors },
			{ code: "class Foo { constructor() { this.foo = {}; } }", options: ["always"], errors: assignErrors },
			{
				code: "class Foo { constructor() { this.foo = [123, 456, 789]; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = [123, [456, 789]]; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = {foo: 123, bar: {baz: '456'}}; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{ code: "class Foo { constructor() { this['foo'] = 123; } }", options: ["always"], errors: assignErrors },

			{
				code: "class Foo { constructor() { this.foo = 'a'.concat('b', 1); } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = [].concat(...[1, 2]); } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = [10, 20][1]; } }",
				options: ["always"],
				errors: assignErrors,
			},
			{
				code: "class Foo { constructor() { this.foo = 'abc'['length']; } }",
				options: ["always"],
				errors: assignErrors,
			},
		],
		valid: [
			{
				code: 'class Foo { foo = "bar"; }',
				options: ["always"],
				documentation: { id: "pass", title: "Existing class property declaration" },
			},
			{ code: "class Foo { foo = bar(); }", options: ["always"] },
			{ code: "class Foo { foo = 123; }", options: ["always"] },

			{ code: "class Foo { count = 0; constructor() { this.count += 1; } }", options: ["always"] },
			{ code: 'class Foo { name; constructor() { this.name ??= "none"; } }', options: ["always"] },

			{ code: "class Foo { constructor(extra) { this.list = [].concat(extra); } }", options: ["always"] },
			{ code: "class Foo { constructor(index) { this.pick = [10, 20][index]; } }", options: ["always"] },
			{ code: "class Foo { constructor(name) { this.text = 'abc'[name](); } }", options: ["always"] },
			{ code: "class Foo { constructor(extra) { this.list = [].concat(...extra); } }", options: ["always"] },

			{ code: 'class Foo { static foo = "bar"; }', options: ["never"] },

			{ code: 'class Foo { static foo = "bar"; }', options: ["always"] },

			{ code: "class Foo { constructor() { this.foo = 123; } }", options: ["never"] },
			{ code: "class Foo { constructor() { this.foo = '123'; } }", options: ["never"] },

			{ code: "class Foo { constructor() { this[foo] = 123; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo[bar] = 123; } }", options: ["always"] },

			{ code: "class Foo { constructor() { this.foo[bar].baz = 123; } }", options: ["always"] },

			{ code: "class Foo { constructor() { initialize(); } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = foo(); } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = this.defaults.theme; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = { ...defaults }; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = [123, ...values]; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = factory.create(); } }", options: ["always"] },

			{ code: "class Foo { constructor() { if (something) { this.foo = 123; } } }", options: ["always"] },

			{ code: "class Foo { somethingElse() { this.foo = 123; } }", options: ["always"] },

			{ code: "class Foo { constructor() { this.foo = [123, bar, 456]; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = {foo: 123, bar: baz}; } }", options: ["always"] },
			{ code: "class Foo { constructor() { this.foo = {[foo]: 123}; } }", options: ["always"] },
		],
	});
});
