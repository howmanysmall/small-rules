import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, vi } from "vitest";

import { RuleExample } from "$documentation/components/rule-example";

const answerExample = "const answer = 42;";
const basicExample = "example";
const printExample = 'print("hello")';

describe("rule-example", () => {
	it.for([
		["pass", "Allowed"],
		["fail", "Flagged"],
	] as const)("should render the default %s state", ([type, title], { expect }) => {
		expect.assertions(2);

		const { container } = render(
			<RuleExample type={type}>
				<code>{basicExample}</code>
			</RuleExample>,
		);

		const example = container.querySelector("[data-rule-example]");

		expect(example?.classList.contains(`RuleExample--${type}`)).toBe(true);
		expect(screen.getByText(title).textContent).toBe(title);
	});

	it("should render a custom title", ({ expect }) => {
		expect.assertions(1);

		render(
			<RuleExample title="Allowed callback" type="pass">
				<code>{basicExample}</code>
			</RuleExample>,
		);

		const title = screen.getByText("Allowed callback");

		expect(title.className).toBe("RuleExample-title");
	});

	it("should compose the rendered code child", ({ expect }) => {
		expect.assertions(1);

		const { container } = render(
			<RuleExample type="fail">
				<pre>
					<code>{printExample}</code>
				</pre>
			</RuleExample>,
		);

		const content = container.querySelector(".RuleExample-content");

		expect(content?.textContent).toBe('print("hello")');
	});

	it("should copy the rendered code", async ({ expect }) => {
		expect.assertions(1);

		const user = userEvent.setup();

		render(
			<RuleExample type="pass">
				<pre>
					<code>{answerExample}</code>
				</pre>
			</RuleExample>,
		);

		await user.click(screen.getByRole("button", { name: "Copy example" }));

		expect(await navigator.clipboard.readText()).toBe(answerExample);
	});

	it("should announce the copied state", async ({ expect }) => {
		expect.assertions(2);

		const user = userEvent.setup();

		render(
			<RuleExample type="pass">
				<code>{basicExample}</code>
			</RuleExample>,
		);

		const copyButton = screen.getByRole("button", { name: "Copy example" });

		await user.click(copyButton);

		expect(copyButton.dataset.copied).toBe("");
		expect(copyButton.getAttribute("aria-label")).toBe("Example copied");
	});

	it("should reset the copied state after 1.5 seconds", async ({ expect, onTestFinished }) => {
		expect.assertions(2);

		userEvent.setup();

		vi.useFakeTimers();

		onTestFinished(function restoreRealTimers(): void {
			vi.useRealTimers();
		});

		render(
			<RuleExample type="pass">
				<code>{basicExample}</code>
			</RuleExample>,
		);

		const copyButton = screen.getByRole("button", { name: "Copy example" });

		fireEvent.click(copyButton);

		await act(async () => {
			await Promise.resolve();
		});

		act(function advanceCopiedTimer(): void {
			vi.advanceTimersByTime(1_500);
		});

		expect(Object.hasOwn(copyButton.dataset, "copied")).toBe(false);
		expect(copyButton.getAttribute("aria-label")).toBe("Copy example");
	});
});
