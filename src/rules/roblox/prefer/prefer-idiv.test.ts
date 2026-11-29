import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/prefer/prefer-idiv";

describe("prefer-idiv", () => {
	ts.run("prefer-idiv", rule, {
		invalid: [
			{
				code: "math.floor(x / y);",
				output: "x.idiv(y);",
				errors: [{ messageId: "useIdiv" }],
				documentation: { id: "fail", title: "floor division expression" },
			},
			{
				code: "const result = math.floor(a / b);",
				output: "const result = a.idiv(b);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((a + b) / c);",
				output: "(a + b).idiv(c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / (b + c));",
				output: "a.idiv(b + c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(foo() / bar());",
				output: "foo().idiv(bar());",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(100 / 3);",
				output: "(100).idiv(3);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x / 2);",
				output: "x.idiv(2);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((x * y) / (z + w));",
				output: "(x * y).idiv(z + w);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(-x / y);",
				output: "(-x).idiv(y);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((a && b) / c);",
				output: "(a && b).idiv(c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((x = y) / z);",
				output: "(x = y).idiv(z);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(value * 0.5);",
				output: "value.idiv(2);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x * 0.25);",
				output: "x.idiv(4);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x * 0.1);",
				output: "x.idiv(10);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x * 0.2);",
				output: "x.idiv(5);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(0.5 * x);",
				output: "x.idiv(2);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((a + b) * 0.5);",
				output: "(a + b).idiv(2);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(foo() * 0.125);",
				output: "foo().idiv(8);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x * (0.5));",
				output: "x.idiv(2);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: 'math["floor"](x / y);',
				output: "x.idiv(y);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "(math.floor(x / y) as number);",
				output: "(x.idiv(y) as number);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((x / y) as number);",
				output: "x.idiv(y);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((x / y)!);",
				output: "x.idiv(y);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / b) + math.floor(c / d);",
				output: "a.idiv(b) + c.idiv(d);",
				errors: [{ messageId: "useIdiv" }, { messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / b / c);",
				output: "(a / b).idiv(c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x / y / z / w);",
				output: "(x / y / z).idiv(w);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "const result = math.floor(a / b / c);",
				output: "const result = (a / b).idiv(c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / (b / c));",
				output: "a.idiv(b / c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / (b, c));",
				output: "a.idiv((b, c));",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(a / ((b, c)));",
				output: "a.idiv((b, c));",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor((a, b) / c);",
				output: "(a, b).idiv(c);",
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(x /* half */ / 2);",
				output: null,
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "math.floor(value * /* half */ 0.5);",
				output: null,
				errors: [{ messageId: "useIdiv" }],
			},
			{
				code: "/* half */ math.floor(x / 2); // rounded down",
				output: "/* half */ x.idiv(2); // rounded down",
				errors: [{ messageId: "useIdiv" }],
			},
		],
		valid: [
			{
				code: "x.idiv(y);",
				documentation: { id: "pass", title: "integer division method" },
			},
			"a.idiv(b).idiv(c);",
			"math.floor(x);",
			"math.floor(x * y);",
			"math.floor(x * 0.3);",
			"math.floor(x * 2);",
			"math.floor(x * 0);",
			"math.floor(x * -0.5);",
			'math.floor(x * "0.5");',
			"math.floor(2 * 0.5);",
			"math.floor(0.5 * 2);",
			"math.floor(0.5 * 0.5);",
			"math.floor(x + y);",
			"math.floor(x - y);",
			"math.floor(x % y);",
			"math.floor(x ** y);",
			"math.floor();",
			"math.floor(...values);",
			"math.floor(x / y, z);",
			{
				code: "const math = { floor: () => 0 }; math.floor(x / y);",
			},
			"math?.floor(x / y);",
			"math.floor?.(x / y);",
			"math.ceil(x / y);",
			"math.round(x / y);",
			"obj.floor(x / y);",
			"myMath.floor(x / y);",
			"math[0](x / y);",
			"math[123](x / y);",
		],
	});
});
