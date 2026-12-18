import { describe } from "vitest";
import { ts, tsx } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-array-constructor-elements";

describe("no-array-constructor-elements", () => {
	tsx.run("no-array-constructor-elements", rule, {
		invalid: [
			{
				code: 'const values = new Array("a", "b");',
				output: 'const values = ["a", "b"];',
				errors: [{ messageId: "avoidConstructorEnumeration" }],
				documentation: { id: "fail", title: "array constructor with elements" },
			},
			{
				code: "const short: Array<string> = [];",
				output: "const short = new Array<string>();",
				errors: [{ messageId: "preferNewArrayForEmptyArray" }],
				documentation: { id: "fail-annotated-empty-array", title: "annotated empty array literal" },
			},
			{
				code: "let values: Array<Array<number | undefined>> = [];",
				output: "let values = new Array<Array<number | undefined>>();",
				errors: [{ messageId: "preferNewArrayForEmptyArray" }],
			},
			{
				code: "const values: Array<string> = [/* element */];",
				output: null,
				errors: [{ messageId: "preferNewArrayForEmptyArray" }],
			},
			{
				code: "const values: Array</* element */ string> = [];",
				output: null,
				errors: [{ messageId: "preferNewArrayForEmptyArray" }],
			},
			{
				code: 'const values = new Array<string>("a", "b");',
				output: 'const values = ["a", "b"];',
				errors: [{ messageId: "avoidConstructorEnumeration" }],
			},
			{
				code: 'const value = new Array("a");',
				output: 'const value = ["a"];',
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(size);",
				output: null,
				options: [{ environment: "standard" }],
				errors: [
					{
						messageId: "avoidLengthConstructorInStandard",
						suggestions: [
							{
								messageId: "suggestArrayFromLength",
								output: "const value = Array.from({ length: size });",
							},
						],
					},
				],
			},
			{
				code: "const value = new Array(3);",
				output: null,
				options: [{ environment: "standard" }],
				errors: [
					{
						messageId: "avoidLengthConstructorInStandard",
						suggestions: [
							{
								messageId: "suggestArrayFromLength",
								output: "const value = Array.from({ length: 3 });",
							},
						],
					},
				],
			},
			{
				code: "const value = new Array(256, -1);",
				output: "const value = [256, -1];",
				options: [{ environment: "standard" }],
				errors: [
					{
						messageId: "avoidConstructorEnumeration",
					},
				],
			},
			{
				code: "const value = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value = new Array(256, (first, second));",
				output: "const value = [256, (first, second)];",
				options: [{ environment: "standard" }],
				errors: [{ messageId: "avoidConstructorEnumeration" }],
			},
			{
				code: "const value = new Array(...(first, second));",
				output: null,
				errors: [
					{
						messageId: "avoidSingleArgumentConstructor",
						suggestions: [
							{
								messageId: "suggestArrayLiteral",
								output: "const value = [...(first, second)];",
							},
						],
					},
				],
			},
			{
				code: "const value = new Array((first, size));",
				output: null,
				options: [{ environment: "standard" }],
				errors: [
					{
						messageId: "avoidLengthConstructorInStandard",
						suggestions: [
							{
								messageId: "suggestArrayFromLength",
								output: "const value = Array.from({ length: (first, size) });",
							},
						],
					},
				],
			},
			{
				code: "const value = new Array(...items);",
				output: null,
				errors: [
					{
						messageId: "avoidSingleArgumentConstructor",
						suggestions: [
							{
								messageId: "suggestArrayLiteral",
								output: "const value = [...items];",
							},
						],
					},
				],
			},
			{
				code: 'const value = new Array("a", ...items);',
				output: null,
				errors: [
					{
						messageId: "avoidConstructorEnumeration",
						suggestions: [
							{
								messageId: "suggestArrayLiteral",
								output: 'const value = ["a", ...items];',
							},
						],
					},
				],
			},
			{
				code: "const value = new Array(() => value);",
				output: "const value = [() => value];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array({ value });",
				output: "const value = [{ value }];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(class Value {});",
				output: "const value = [class Value {}];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(`static`);",
				output: "const value = [`static`];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(void value);",
				output: "const value = [void value];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: `
const array = new Array<string>();
array.push("a");
array.push("b");
array.push("c", "d", "e", "f");
`,
				output: `
const array = ["a", "b", "c", "d", "e", "f"];
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const array = new Array<string>();
array.push(this.value, item.value, item[key], +value, value ? first : second, \`\${value}\`, [value], { value }, (first, second));
`,
				output: `
const array = [this.value, item.value, item[key], +value, value ? first : second, \`\${value}\`, [value], { value }, (first, second)];
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const array = new Array<string>();
array.push(getValue());
array.push("b");
`,
				output: null,
				errors: [
					{
						messageId: "collapseArrayPushInitialization",
						suggestions: [
							{
								messageId: "suggestCollapseArrayPushInitialization",
								output: `
const array = [getValue(), "b"];
`,
							},
						],
					},
				],
			},
			{
				code: `
const array = new Array<string>();
array.push(...items);
array.push("b");
`,
				output: null,
				errors: [
					{
						messageId: "collapseArrayPushInitialization",
						suggestions: [
							{
								messageId: "suggestCollapseArrayPushInitialization",
								output: `
const array = [...items, "b"];
`,
							},
						],
					},
				],
			},
			{
				code: `
const array = new Array<string>();
	array.push("a");
	array.push("b");
`,
				output: `
const array = ["a", "b"];
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<"a" | "b">();
items.push("a");
if (flag) items.push("b");
`,
				output: `
const items: Array<"a" | "b"> = ["a"];
if (flag) items.push("b");
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
let items = new Array<number | undefined>();
items.push(1);
consume(items);
`,
				output: `
let items: Array<number | undefined> = [1];
consume(items);
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items: Array<number> = new Array<number>();
items.push(1);
consume(items);
`,
				output: `
const items: Array<number> = [1];
consume(items);
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array();
items.push(1);
consume(items);
`,
				output: `
const items = [1];
consume(items);
`,
				options: [{ requireExplicitGenericOnNewArray: false }],
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<number>();
items.push(1);
items.push(items.length);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<Array<string>>();
items.push(items);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<() => number>();
items.push(() => items.length);
`,
				output: null,
				errors: [
					{
						messageId: "collapseArrayPushInitialization",
						suggestions: [
							{
								messageId: "suggestCollapseArrayPushInitialization",
								output: `
const items = [() => items.length];
`,
							},
						],
					},
				],
			},
			{
				code: `
const items = new Array<number>();
items.push((() => items.size())());
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization", suggestions: [] }],
			},
			{
				code: `
const items = new Array<number>();
items.push(readItems());
function readItems() {
	return items.size();
}
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization", suggestions: [] }],
			},
			{
				code: `
const v = new Array<number>();
v.push(v.size());
v.push(1);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization", suggestions: [] }],
			},
			{
				code: "const { values }: { values: string } = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "consume(new Array());",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value = new Array() as unknown;",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value: Promise<string> = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value: readonly string[] = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value: Array = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value: Collections.Array<string> = new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
			{
				code: "const value = new Array(typeof x);",
				output: "const value = [typeof x];",
				options: [{ environment: "standard" }],
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(typeof x);",
				output: "const value = [typeof x];",
				errors: [{ messageId: "avoidSingleArgumentConstructor" }],
			},
			{
				code: "const value = new Array(-size);",
				output: null,
				options: [{ environment: "standard" }],
				errors: [
					{
						messageId: "avoidLengthConstructorInStandard",
						suggestions: [
							{
								messageId: "suggestArrayFromLength",
								output: "const value = Array.from({ length: -size });",
							},
						],
					},
				],
			},
			{
				code: `
const items = new Array<number>();
items.push(1); // first
// keep me
items.push(2);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<number>();
items.push(1 /* one */);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<number>();
items.push(getValue()); // first
items.push(2);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization", suggestions: [] }],
			},
			{
				code: `
const items = new Array</* element */ number>();
items.push(1);
`,
				output: null,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<number>(); // list
items.push(1);
items.push(2);
// after
`,
				output: `
const items = [1, 2]; // list
// after
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
			{
				code: `
const items = new Array<number>();
items.push(1);
items.push(2); // two
`,
				output: `
const items = [1, 2]; // two
`,
				errors: [{ messageId: "collapseArrayPushInitialization" }],
			},
		],
		valid: [
			"const value = new Set();",
			{
				code: "const value = new Array<string>();",
				documentation: { id: "pass", title: "empty generic array constructor" },
			},
			{
				code: "const short: Array<string> = [];",
				options: [{ requireNewArrayForAnnotatedEmptyArray: false }],
			},
			"const values: ReadonlyArray<string> = [];",
			"const values: Array<string> = ['a'];",
			"const values: string[] = [];",
			"const values: Array = [];",
			"let pending: Array<string>;",
			`
function collect(values: Array<string> = []): Array<string> {
	return values;
}
`,
			`
class Store {
	public values: Array<string> = [];
}
`,
			`
class Array<TValue> {
	constructor(..._arguments: Array<TValue>) {}
}
const value: Array<string> = [];
`,
			"const value: Array<string> = new Array();",
			"const value: ReadonlyArray<string> = new Array();",
			"const [first]: Array<string> = new Array();",
			`
class Store {
	public values: Array<string> = new Array();
}
`,
			`
function collect(values: Array<string> = new Array()): Array<string> {
	return values;
}
`,
			"const value = new Array() as Array<string>;",
			"const sized = new Array(10);",
			{
				code: "const sized = new Array(10);",
				options: [{ environment: "roblox-ts" }],
			},
			`
type ColorSequenceKeypoint = { time: number };
declare const length: number;
const keypoints = new Array<ColorSequenceKeypoint>(length);
`,
			`
type ColorSequenceKeypoint = { time: number };
const keypoints = new Array<ColorSequenceKeypoint>(256, -1);
`,
			`
function multiplyByTwo(array: ReadonlyArray<number>): ReadonlyArray<number> {
    const newArray = new Array<number>(array.size());
    let size = 0;

    for (const value of array) newArray[size++] = value * 2;
    return newArray;
}
`,
			{
				code: "const value = new Array();",
				options: [{ requireExplicitGenericOnNewArray: false }],
			},
			`
const values: ReadonlyArray<string> = new Array();
values.push("a");
`,
			`
var array = new Array<string>();
array.push("a");
`,
			`
const first = new Array<string>(), second = new Array<string>();
first.push("a");
`,
			`
const array = new Array<string>();
array.push();
`,
			`
const array = new Array<string>();
other.push("a");
`,
			`
const array = new Array<string>();
array?.push("a");
`,
			`
const array = new Array<string>();
array.push?.("a");
`,
			`
const array = new Array<string>();
array.pop();
`,
			`
const array = new Array<string>();
if (ready) array.push("a");
`,
			`
class Array<TValue> {
    constructor(..._arguments: Array<TValue>) {}
}
const value = new Array("a");
`,
			`
const array = new Array<string>();
array.push("a");
const separator = true;
array.push("b");
`,
			`
const array = new Array<string>();
array.push("a");
doSomething(array);
array.push("b");
`,
		],
	});

	ts.run("no-array-constructor-elements-ts", rule, {
		invalid: [
			{
				code: "const value = <unknown>new Array();",
				output: null,
				errors: [{ messageId: "requireExplicitGenericOnNewArray" }],
			},
		],
		valid: ["const value = <Array<string>>new Array();"],
	});
});
