import { describe, it } from "vitest";

import { isAllowAutofixOption } from "$oxc-utilities/option-utilities";

describe("option utilities", () => {
	it("should accept object options without allowAutofix", ({ expect }) => {
		expect.assertions(1);

		expect(isAllowAutofixOption({ environment: "roblox-ts" })).toBe(true);
	});

	it("should accept boolean or undefined allowAutofix values", ({ expect }) => {
		expect.assertions(3);

		expect(isAllowAutofixOption({ allowAutofix: true })).toBe(true);
		expect(isAllowAutofixOption({ allowAutofix: false })).toBe(true);
		expect(isAllowAutofixOption({ allowAutofix: undefined })).toBe(true);
	});

	it("should reject non-object values and non-boolean allowAutofix values", ({ expect }) => {
		expect.assertions(4);

		expect(isAllowAutofixOption(null)).toBe(false);
		expect(isAllowAutofixOption("allow")).toBe(false);
		expect(isAllowAutofixOption(true)).toBe(false);
		expect(isAllowAutofixOption({ allowAutofix: "yes" })).toBe(false);
	});
});
