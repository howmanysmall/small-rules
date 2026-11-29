import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-unsupported-syntax";

describe("no-unsupported-syntax", () => {
	ts.run("no-unsupported-syntax", rule, {
		invalid: [
			{
				code: "globalThis.foo;",
				errors: [{ messageId: "globalThis" }],
				documentation: { id: "fail-globalthis-identifier", title: "globalThis identifier" },
			},
			{
				code: "foo.globalThis;",
				errors: [{ messageId: "globalThis" }],
				documentation: { id: "fail-globalthis-member-name", title: "globalThis as member name" },
			},
			{
				code: "const value = globalThis;",
				errors: [{ messageId: "globalThis" }],
				documentation: { id: "fail-globalthis-value", title: "globalThis as a value" },
			},
			{
				code: "const x = { globalThis: 1 };",
				errors: [{ messageId: "globalThis" }],
				documentation: { id: "fail-object-key-globalthis", title: "Object property key named globalThis" },
			},
			{
				code: "outer: while (true) { break outer; }",
				errors: [{ messageId: "label" }],
				documentation: { id: "fail-label", title: "Labeled statement" },
			},
			{
				code: "Foo.prototype;",
				errors: [{ messageId: "prototype" }],
				documentation: { id: "fail-prototype", title: ".prototype member access" },
			},
			{
				code: "Foo.prototype.bar;",
				errors: [{ messageId: "prototype" }],
				documentation: { id: "fail-prototype-chained", title: ".prototype member access, chained" },
			},
			{
				code: "const r = /abc/u;",
				errors: [{ messageId: "regexLiteral" }],
				documentation: { id: "fail-regex-literal", title: "Regex literal" },
			},
			{
				code: "const { a, ...rest } = obj;",
				errors: [{ messageId: "spreadDestructuring" }],
				documentation: { id: "fail-rest-object", title: "Rest element in object destructuring" },
			},
			{
				code: "const [a, ...rest] = arr;",
				errors: [{ messageId: "spreadDestructuring" }],
				documentation: { id: "fail-rest-array", title: "Rest element in array destructuring" },
			},
			{
				code: "const [a, , ...rest] = arr;",
				errors: [{ messageId: "spreadDestructuring" }],
				documentation: {
					id: "fail-rest-array-elision",
					title: "Rest element in array destructuring with elision",
				},
			},
			{
				code: "const { a, ...restA } = obj; const { b, ...restB } = obj2;",
				errors: [{ messageId: "spreadDestructuring" }, { messageId: "spreadDestructuring" }],
				documentation: { id: "fail-rest-multiple", title: "Multiple rest elements" },
			},
			{
				code: "[a, ...rest] = arr;",
				errors: [{ messageId: "spreadDestructuring" }],
				documentation: { id: "fail-rest-assignment", title: "Rest element in destructuring assignment target" },
			},
			{
				code: "globalThis.foo;",
				options: [{ spreadDestructuring: false }],
				errors: [{ messageId: "globalThis" }],
				documentation: {
					id: "fail-option-disabled",
					title: "Disabling one check leaves the others active",
				},
			},
			{
				code: "globalThis.foo;",
				options: [
					{
						globalThis: true,
						labels: true,
						prototype: true,
						regexLiterals: true,
						spreadDestructuring: true,
					},
				],
				errors: [{ messageId: "globalThis" }],
				documentation: {
					id: "fail-option-explicit",
					title: "Explicit true option values take the defined branch",
				},
			},
		],
		valid: [
			{
				code: "foo.bar;",
				documentation: { id: "pass", title: "No unsupported syntax" },
			},
			{
				code: "const value = 42;",
				documentation: { id: "pass-numeric-literal", title: "Numeric literal is not a regex literal" },
			},
			{
				code: 'const s = "abc";',
				documentation: { id: "pass-string-literal", title: "String literal is not a regex literal" },
			},
			{
				code: "const q = a / b;",
				documentation: { id: "pass-division", title: "Division, not a regex literal" },
			},
			{
				code: 'Foo["prototype"];',
				documentation: { id: "pass-computed-member", title: "Computed member access is not .prototype" },
			},
			{
				code: "class C { #p = 0; read() { return this.#p; } }",
				documentation: {
					id: "pass-private-member",
					title: "Private identifier member access is not .prototype",
				},
			},
			{
				code: "const { a, b } = obj;",
				documentation: { id: "pass-explicit-properties", title: "Explicit properties" },
			},
			{
				code: "const [a, b] = arr;",
				documentation: { id: "pass-array-no-rest", title: "Array destructuring without rest elements" },
			},
			{
				code: "switch (x) { case 1: break; }",
				documentation: { id: "pass-case-label", title: "Case labels are not labeled statements" },
			},
			{
				code: "const { a, ...rest } = obj;",
				options: [{ spreadDestructuring: false }],
				documentation: {
					id: "pass-spread-disabled-object",
					title: "Spread destructuring disabled (object pattern)",
				},
			},
			{
				code: "const [a, ...rest] = arr;",
				options: [{ spreadDestructuring: false }],
				documentation: {
					id: "pass-spread-disabled-array",
					title: "Spread destructuring disabled (array pattern)",
				},
			},
			{
				code: "globalThis.foo;",
				options: [{ globalThis: false }],
				documentation: { id: "pass-globalthis-disabled", title: "globalThis disabled" },
			},
			{
				code: "outer: while (true) { break outer; }",
				options: [{ labels: false }],
				documentation: { id: "pass-labels-disabled", title: "Labels disabled" },
			},
			{
				code: "Foo.prototype;",
				options: [{ prototype: false }],
				documentation: { id: "pass-prototype-disabled", title: "Prototype check disabled" },
			},
			{
				code: "const r = /abc/u;",
				options: [{ regexLiterals: false }],
				documentation: { id: "pass-regex-disabled", title: "Regex literals disabled" },
			},
		],
	});
});
