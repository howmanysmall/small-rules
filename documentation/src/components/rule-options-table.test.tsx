import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, vi } from "vitest";

import { RuleOptionsTable } from "$documentation/components/rule-options-table";

import type { ObjectOption } from "$documentation/data/rule/rule-options";

const inlineOption = {
	name: "environment",
	defaultValue: {
		displayValue: "roblox-ts",
		kind: "inline",
	},
	description: "Selects the runtime environment.",
	required: false,
	type: '"node" | "roblox-ts"',
} satisfies ObjectOption;

const complexOption = {
	name: "hooks",
	defaultValue: {
		copyValue: '[{"name":"useEffect"}]',
		displayValue: '[\n\t{\n\t\t"name": "useEffect"\n\t}\n]',
		kind: "complex",
		summary: "1 hook",
	},
	description: "Configures recognized effect hooks.",
	required: true,
	type: "Array<HookConfiguration>",
} satisfies ObjectOption;

describe("rule-options-table", () => {
	it("should render inline and expandable option metadata", async ({ expect }) => {
		expect.assertions(9);

		const user = userEvent.setup();
		const { container } = render(<RuleOptionsTable options={[inlineOption, complexOption]} />);

		expect(screen.getByText("environment")).toBeInstanceOf(HTMLElement);
		expect(screen.getByText("Optional")).toBeInstanceOf(HTMLElement);
		expect(screen.getByText("roblox-ts")).toBeInstanceOf(HTMLElement);
		expect(screen.getByText("hooks")).toBeInstanceOf(HTMLElement);
		expect(screen.getByText("Required")).toBeInstanceOf(HTMLElement);

		const disclosure = screen.getByRole("button", { name: "1 hook" });
		const detail = container.querySelector<HTMLElement>(".rule-option__detail");

		expect(disclosure.getAttribute("aria-expanded")).toBe("false");
		expect(detail?.hidden).toBe(true);

		await user.click(disclosure);

		expect(disclosure.getAttribute("aria-expanded")).toBe("true");
		expect(detail?.hidden).toBe(false);
	});

	it("should render backticked identifiers in option descriptions as inline code", ({ expect }) => {
		expect.assertions(2);

		const option = { ...inlineOption, description: "Controls `oxlint-disable` behavior." };
		const { container } = render(<RuleOptionsTable options={[option]} />);

		expect(container.textContent).not.toContain("`");
		expect(screen.getByText("oxlint-disable", { selector: "code" })).toBeInstanceOf(HTMLElement);
	});

	it("should copy a complex default and announces success", async ({ expect }) => {
		expect.assertions(3);

		const user = userEvent.setup();
		const writeText = vi.spyOn(navigator.clipboard, "writeText");

		render(<RuleOptionsTable options={[complexOption]} />);

		await user.click(screen.getByRole("button", { name: "Copy default JSON: hooks" }));

		expect(writeText).toHaveBeenCalledExactlyOnceWith(complexOption.defaultValue.copyValue);
		expect(screen.getByRole("button", { name: "Copied: hooks" }).dataset.state).toBe("copied");
		expect(screen.getByText("Copied")).toBeInstanceOf(HTMLElement);
	});
});
