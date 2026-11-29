import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-ianitor-in-function-body";

describe("no-ianitor-in-function-body", () => {
	ts.run("no-ianitor-in-function-body", rule, {
		invalid: [
			{
				code: `
import { Ianitor } from "@packages/ianitor";

const placementVfxIds = { a: "a", b: "b" } as const;

export function isPlacementVfxId(value: unknown) {
	return Ianitor.keyOf(placementVfxIds)(value).success;
}
`,
				errors: [{ messageId: "hoistIanitorValidator" }],
				documentation: { id: "fail", title: "Ianitor validator inside function" },
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";

const ids = { x: "x" } as const;

const check = (value: unknown) => Ianitor.keyOf(ids)(value).success;
`,
				errors: [{ messageId: "hoistIanitorValidator" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";

const ids = { x: "x" } as const;

function outer() {
	function inner() {
		return Ianitor.keyOf(ids)(value).success;
	}
}
`,
				errors: [{ messageId: "hoistIanitorValidator" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";

function validate(input: unknown) {
	return Ianitor.string()(input).success;
}
`,
				errors: [{ messageId: "hoistIanitorValidator" }],
			},
			{
				code: `
import { Ianitor } from "@packages/ianitor";

function validate(data: unknown) {
	const schema = { name: Ianitor.string() };
	return Ianitor.strictInterface(schema)(data).success;
}
`,
				errors: [{ messageId: "hoistIanitorValidator" }],
			},
		],
		valid: [
			{
				code: `
import { Ianitor } from "@packages/ianitor";

const placementVfxIds = { a: "a", b: "b" } as const;
const isPlacementVfxIdIanitor = Ianitor.keyOf(placementVfxIds);

export function isPlacementVfxId(value: unknown) {
	return isPlacementVfxIdIanitor(value).success;
}
`,
				documentation: { id: "pass", title: "hoisted Ianitor validator" },
			},
			`
import { Ianitor } from "@packages/ianitor";

const isString: Ianitor.Check<string> = Ianitor.string();
`,
			`
import { Something } from "@packages/something";

function validate(value: unknown) {
	return Something.keyOf(ids)(value).success;
}
`,
			`
import { Ianitor } from "@packages/ianitor";

const validator = Ianitor.keyOf(ids);
`,
			`
import { Ianitor } from "@packages/ianitor";

function validate(value: unknown) {
	ianitorAssert(Ianitor.keyOf(ids), value);
}
`,
			`
import { Ianitor } from "@packages/ianitor";

function validate(value: unknown) {
	return Ianitor(value)(input).success;
}
`,
		],
	});
});
