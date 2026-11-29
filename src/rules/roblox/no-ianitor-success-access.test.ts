import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-ianitor-success-access";

describe("no-ianitor-success-access", () => {
	ts.run("no-ianitor-success-access", rule, {
		invalid: [
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a", b: "b" } as const;
const validator = Ianitor.keyOf(ids);
export function isX(value: unknown) {
	return validator(value).success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
				documentation: { id: "fail", title: "Ianitor success property access" },
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a", b: "b" } as const;
export function isX(value: unknown) {
	return Ianitor.keyOf(ids)(value).success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
function validate(input: unknown) {
	return Ianitor.string()(input).success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
function validate(data: unknown) {
	const schema = { name: Ianitor.string() };
	return Ianitor.strictInterface(schema)(data).success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const values = ["a", "b"];
function validate(input: unknown) {
	return Ianitor.literalList(values)(input).success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
validator("a").success;
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { x: "x" } as const;
const check = (value: unknown) => Ianitor.keyOf(ids)(value).success;
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function run() {
	const validator = Ianitor.keyOf(ids);
	const { success } = validator("a");
	return success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
result.success;
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function run() {
	const validator = Ianitor.keyOf(ids);
	const { success: isValid } = validator("a");
	return isValid;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function first(value: unknown) {
	const result = validator(value);
	return result.success;
}
function second(value: unknown) {
	const result = validator(value);
	log(result);
	return result.success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function first(value: unknown) {
	const result = validator(value);
	return result.success;
}
function second(value: unknown) {
	const result = validator(value);
	return result;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function first(value: unknown) {
	const result = validator(value);
	return result.success;
}
function second(value: unknown) {
	const result = validator(value);
	return result.success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }, { messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function first(value: unknown) {
	const result = validator(value);
	log(result);
	return result.value;
}
function second(value: unknown) {
	const result = validator(value);
	return result.success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
function read(result: { success: boolean }) {
	return result.success;
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function run(value: unknown) {
	const result = validator(value);
	const read = () => result.success;
	return read();
}
`,
				errors: [{ messageId: "preferCreateGuard" }],
			},
		],
		valid: [
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
function first(value: unknown) {
	const result = validator(value);
	log(result);
	return result.success;
}
function second(value: unknown) {
	const result = validator(value);
	return result;
}
`,
			`
missing.success;
`,
			{
				code: `
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a", b: "b" } as const;
const validator = Ianitor.keyOf(ids);
`,
				documentation: { id: "pass", title: "validator without success access" },
			},
			`
import { Ianitor } from "@packages/ianitor";
const isString: Ianitor.Check<string> = Ianitor.string();
`,
			`
import { Ianitor } from "@packages/ianitor";
const validator = Ianitor.keyOf;
validator("a").success;
`,
			`
function validator(value: unknown) {
	return { success: true };
}
validator("a").success;
`,
			`
const result = undefined;
result.success;
`,
			`
let result;
`,
			`
function validate(value: unknown) {
	return SomeApi.call().success;
}
`,
			`
const obj = { success: true };
console.log(obj.success);
`,
			`
import { Ianitor } from "@packages/ianitor";
function ianitorAssert(check: (v: unknown) => unknown, value: unknown) {}
const ids = { x: "x" } as const;
ianitorAssert(Ianitor.keyOf(ids), "x");
`,
			`
const validator = SomeLibrary.keyOf(ids);
validator("a").success;
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
validator("a")["success"];
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
if (!result.success) {
	throw new Error(result.error);
}
console.log(result.value);
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
if (!result.success) {
	throw new Error(result.error);
}
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const { success, error } = validator("a");
if (!success) throw new Error(error);
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function run() {
	const validator = Ianitor.keyOf(ids);
	const { error } = validator("a");
	return error;
}
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
const { success } = result;
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function run() {
	const validator = Ianitor.keyOf(ids);
	const { ...result } = validator("a");
	return result;
}
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
const validator = Ianitor.keyOf(ids);
const result = validator("a");
result["success"];
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function isRgbValue(v: unknown) {
	const validator = Ianitor.keyOf(ids);
	const result = validator(v);
	if (!result.success) return result;
	return result;
}
`,
			`
import { Ianitor } from "@packages/ianitor";
const ids = { a: "a" } as const;
function validate(v: unknown) {
	const validator = Ianitor.keyOf(ids);
	const result = validator(v);
	if (!result.success) {
		logError(result);
	}
	return result.value;
}
function logError(r: unknown) { console.log(r); }
`,
			`
import { Ianitor } from "@packages/ianitor";
function validate(input: unknown) {
	return Ianitor["string"]()(input).success;
}
`,
		],
	});
});
