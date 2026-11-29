import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import noRecursive from "$oxc-rules/general/no-recursive";

describe("no-recursive", () => {
	js.run("no-recursive", noRecursive, {
		invalid: [
			{
				code: "function walk(node) { return node ? walk(node.next) : undefined; }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "const descend = function descend(depth) { return depth > 0 ? descend(depth - 1) : 0; };",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: [
					"function factorial(n) {",
					"  if (n <= 1) return 1;",
					"  return n * factorial(n - 1);",
					"}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }],
				documentation: { id: "fail", title: "Direct recursive function call" },
			},
			{
				code: "function fib(n) { if (n <= 1) return n; return fib(n - 1) + fib(n - 2); }",
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"function isEven(n) { if (n === 0) return true; return isOdd(n - 1); }",
					"function isOdd(n) { if (n === 0) return false; return isEven(n - 1); }",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"function a() { return b(); }",
					"function b() { return c(); }",
					"function c() { return a(); }",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: Array.from(
					{ length: 5001 },
					(_, index) => `function f${index}() { f${(index + 1) % 5001}(); }`,
				).join("\n"),
				errors: Array.from({ length: 5001 }, () => ({ messageId: "noRecursive" })),
			},
			{
				code: [
					"function a() { b(); }",
					"function b() { c(); a(); }",
					"function c() { d(); }",
					"function d() {}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: "async function fetchData(url) { if (url == null) return null; return fetchData(url); }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "function* count(n) { if (n > 0) { yield n; yield* count(n - 1); } }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "const factorial = (n) => { if (n <= 1) return 1; return n * factorial(n - 1); };",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "class Calculator { factorial(n) { if (n <= 1) return 1; return n * this.factorial(n - 1); } }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "const factorial = function factorial(n) { if (n <= 1) return 1; return n * factorial(n - 1); };",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: ["class Walker {", "  first() { this.second(); }", "  second() { this.first(); }", "}"].join(
					"\n",
				),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"class Walker {",
					"  first() { this.second(); }",
					"  second() { this.third(); }",
					"  third() { this.first(); }",
					"}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: "class Counter { first() { this.first(); this.second(); } second() {} }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: [
					"class Counter {",
					"  first() { this.first(); }",
					"  second() { this.first(); this.third(); }",
					"  third() {}",
					"}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: [
					"function loop() { loop(); }",
					"class Counter { run() { this.helper(); loop(); } helper() {} }",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }],
			},

			{
				code: "class First { run() { this.run(); } } class Second { run() {} }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "class First { run() { this.run(); } } class Second { run() { this.run(); } }",
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: "function run() {} class Runner { run() { run(); } }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "const run = make(); class Runner { run() { run(); } }",
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "class Looper { step() { const again = () => this.step(); again(); } }",
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"class Parent {",
					"  update() {}",
					"  render() { this.update(); }",
					"}",
					"class Child extends Parent {",
					"  render() { super.render(); }",
					"  update() { this.render(); }",
					"}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"class Grand {",
					"  update() {}",
					"  render() { this.update(); }",
					"}",
					"class Middle extends Grand {}",
					"class Leaf extends Middle {",
					"  render() { super.render(); }",
					"  update() { this.render(); }",
					"}",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }, { messageId: "noRecursive" }],
			},
			{
				code: [
					"class First extends Second { run() { this.run(); } }",
					"class Second extends First { run() {} }",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: [
					"class First extends Second { run() { this.run(); } }",
					"class Second extends Third { run() {} }",
					"class Third extends Second { run() {} }",
				].join("\n"),
				errors: [{ messageId: "noRecursive" }],
			},
			{
				code: "function a() { b(); c(); } function b() { a(); } function c() { b(); }",
				errors: [
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
				],
			},
			{
				code: "function a() { b(); } function b() { a(); c(); } function c() { d(); } function d() { c(); }",
				errors: [
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
					{ messageId: "noRecursive" },
				],
			},
		],
		valid: [
			"const helper = make(); function start() { helper(); }",
			'import { log } from "./logger"; export class Logger { log(message) { log(message); } }',
			"class Runner { run(run) { run(); } }",
			"class Walker { first() { this.second(); } second() {} }",
			"class Walker { run() { this.missing(); } }",
			[
				"export class Parent {",
				"  update() {}",
				"  render() { this.update(); }",
				"}",
				"export class Child {",
				"  render() {}",
				"  update() { this.render(); }",
				"}",
			].join("\n"),
			"class First { run() { this.helper(); } helper() {} } class Second { helper() { this.run(); } run() {} }",
			"export default class { first() { this.second(); } second() { this.first(); } }",
			[
				'import { Base } from "./base";',
				"class First extends Base { run() { this.helper(); } helper() {} }",
				"class Second extends Base { helper() { this.run(); } run() {} }",
			].join("\n"),
			{
				code: "function foo() { return 1; }",
				documentation: { id: "pass", title: "Simple non-recursive function" },
			},
			'function greet() { console.log("hello"); }',
			"const add = (a, b) => a + b;",
			"const result = [1, 2, 3].map(x => x * x);",
			"function foo() { return external(); }",
			"function Array() { return [1, 2, 3]; }",
			"function foo(id) { function bar() { return id; } return bar; }",
			"function empty() {}",
			'class Greeter { sayHi() { return "hi"; } }',
			"function foo() { helper.method(); getHandler()(); this[0](); }",
			"async function noop() { return null; }",
			"function* range() { yield 1; }",
			'const Greeter = class { sayHi() { return this.sayHiOutside(); } sayHiOutside() { return "hi"; } };',
			[
				...Array.from({ length: 5000 }, (_, index) => `function f${index}() { f${index + 1}(); }`),
				"function f5000() {}",
			].join("\n"),
		],
	});
});
