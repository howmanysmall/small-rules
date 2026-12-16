import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it } from "vitest";

import { RuleIndex } from "$documentation/components/rule-index";
import { createRuleIndexCategories } from "$documentation/components/rule-index-data";
import { ruleFactCategories } from "$documentation/data/rule/rule-facts";

const catalogCategories = createRuleIndexCategories(ruleFactCategories.values());
const catalogRuleCount = catalogCategories.flatMap((category) => category.rules).length;
const englishRuleCount = catalogCategories.find((category) => category.key === "english")?.rules.length ?? 0;
const robloxRuleCount = catalogCategories.find((category) => category.key === "roblox")?.rules.length ?? 0;
const noPrintPattern = /No Print/u;
const banReactFcPattern = /Ban React Fc/u;
const directiveNoDuplicateDisablePattern = /Directive No Duplicate Disable/u;
const preventAbbreviationsPattern = /Prevent Abbreviations/u;

function getShowingRulesLabel(count: number): string {
	return `Showing ${String(count)} ${count === 1 ? "rule" : "rules"}`;
}

describe("rule-index", () => {
	it("should render the complete catalog with accessible filter controls", ({ expect }) => {
		expect.assertions(5);

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		const search = screen.getByRole("searchbox", { name: "Search rules" });
		const category = screen.getByRole("combobox", { name: "Category" });

		expect(search.getAttribute("placeholder")).toBe("Try no-print");
		expect(category.tagName).toBe("SELECT");
		expect(screen.getByRole("button", { name: "Reset filters" }).hasAttribute("disabled")).toBe(false);

		expect(screen.getByText(`Showing ${catalogRuleCount} rules`).textContent).toBe(
			`Showing ${catalogRuleCount} rules`,
		);

		expect(screen.getAllByRole("link")).toHaveLength(catalogRuleCount);
	});

	it("should filter rules by search text", async ({ expect }) => {
		expect.assertions(3);

		const user = userEvent.setup();

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		await user.type(screen.getByRole("searchbox", { name: "Search rules" }), "no-print");

		expect(screen.getByText("Showing 1 rule").textContent).toBe("Showing 1 rule");

		expect(screen.getByRole("link", { name: noPrintPattern }).getAttribute("href")).toBe(
			"/small-rules/rules/roblox/no-print/",
		);

		expect(screen.queryByRole("link", { name: banReactFcPattern })).toBeNull();
	});

	it("should filter rules by category", async ({ expect }) => {
		expect.assertions(3);

		const user = userEvent.setup();

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		await user.selectOptions(screen.getByRole("combobox", { name: "Category" }), "english");

		expect(screen.getByText(getShowingRulesLabel(englishRuleCount)).textContent).toBe(
			getShowingRulesLabel(englishRuleCount),
		);

		expect(screen.getByRole("link", { name: preventAbbreviationsPattern }).getAttribute("href")).toContain(
			"/rules/english/prevent-abbreviations/",
		);

		expect(screen.queryByRole("link", { name: noPrintPattern })).toBeNull();
	});

	it("should show the empty state when no rules match", async ({ expect }) => {
		expect.assertions(3);

		const user = userEvent.setup();

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		await user.type(screen.getByRole("searchbox", { name: "Search rules" }), "not-a-real-rule-name");

		expect(screen.getByText("Showing 0 rules").textContent).toBe("Showing 0 rules");
		expect(screen.getByText("No rules match those filters.").hidden).toBe(false);
		expect(screen.queryAllByRole("link")).toHaveLength(0);
	});

	it("should reset search and category filters together", async ({ expect }) => {
		expect.assertions(3);

		const user = userEvent.setup();

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		const search = screen.getByRole("searchbox", { name: "Search rules" });
		const category = screen.getByRole("combobox", { name: "Category" });

		await user.type(search, "use");

		await user.selectOptions(category, "react");

		await user.click(screen.getByRole("button", { name: "Reset filters" }));

		expect(search).toHaveProperty("value", "");
		expect(category).toHaveProperty("value", "");

		expect(screen.getByText(`Showing ${catalogRuleCount} rules`).textContent).toBe(
			`Showing ${catalogRuleCount} rules`,
		);
	});

	it("should render a category listing without catalog filters", ({ expect }) => {
		expect.assertions(4);

		const robloxCategory = catalogCategories.filter((category) => category.key === "roblox");

		render(<RuleIndex categories={robloxCategory} mode="category" />);

		expect(screen.queryByRole("searchbox", { name: "Search rules" })).toBeNull();
		expect(screen.queryByRole("combobox", { name: "Category" })).toBeNull();

		expect(screen.getByText(getShowingRulesLabel(robloxRuleCount)).textContent).toBe(
			getShowingRulesLabel(robloxRuleCount),
		);

		expect(document.querySelector(".rule-index-card-category")).toBeNull();
	});

	it("should show the category pill only in the full catalog", ({ expect }) => {
		expect.assertions(1);

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		expect(document.querySelectorAll(".rule-index-card-category").length).toBeGreaterThan(0);
	});

	it("should render backticked identifiers in rule descriptions as inline code", ({ expect }) => {
		expect.assertions(3);

		render(<RuleIndex categories={catalogCategories} mode="catalog" />);

		const card = screen.getByRole("link", { name: directiveNoDuplicateDisablePattern });

		expect(card.textContent).not.toContain("`");
		expect(within(card).getByText("oxlint-disable", { selector: "code" })).toBeInstanceOf(HTMLElement);
		expect(within(card).getByText("eslint-disable", { selector: "code" })).toBeInstanceOf(HTMLElement);
	});
});

describe("rule-index freshness", () => {
	it("should mark index entries as new with their release tag", ({ expect }) => {
		expect.assertions(2);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([["no-print", { addedIn: "v3.0.2", isNew: true, isUpdated: false, updatedIn: "v3.0.2" }]]),
		);

		const noPrint = categories.flatMap((category) => category.rules).find((rule) => rule.name === "no-print");

		expect(noPrint?.isNew).toBe(true);
		expect(noPrint?.addedIn).toBe("v3.0.2");
	});

	it("should mark index entries as updated with their release tag", ({ expect }) => {
		expect.assertions(2);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([["no-print", { addedIn: "v1.1.0", isNew: false, isUpdated: true, updatedIn: "v3.0.2" }]]),
		);

		const noPrint = categories.flatMap((category) => category.rules).find((rule) => rule.name === "no-print");

		expect(noPrint?.isUpdated).toBe(true);
		expect(noPrint?.updatedIn).toBe("v3.0.2");
	});

	it("should prefer new over updated for index entries", ({ expect }) => {
		expect.assertions(2);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([["no-print", { addedIn: "v3.0.2", isNew: true, isUpdated: true, updatedIn: "v3.0.2" }]]),
		);

		const noPrint = categories.flatMap((category) => category.rules).find((rule) => rule.name === "no-print");

		expect(noPrint?.isNew).toBe(true);
		expect(noPrint?.isUpdated).toBeUndefined();
	});

	it("should render new and updated pills with release tooltips", ({ expect }) => {
		expect.assertions(3);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([
				["no-print", { addedIn: "v3.0.2", isNew: true, isUpdated: false, updatedIn: "v3.0.2" }],
				["no-warn", { addedIn: "v1.1.0", isNew: false, isUpdated: true, updatedIn: undefined }],
			]),
		);

		render(<RuleIndex categories={categories} mode="catalog" />);

		const newPill = screen.getByText("New", { selector: "li.rule-index-card-trait-new" });
		const updatedPill = screen.getByText("Updated", { selector: "li.rule-index-card-trait-updated" });

		expect(newPill.getAttribute("title")).toBe("Added in v3.0.2");
		expect(updatedPill.getAttribute("title")).toBe("Recently updated, not yet in a release");
		expect(updatedPill.textContent).toBe("Updated");
	});

	it("should show the release tag for updates shipped in a release", ({ expect }) => {
		expect.assertions(1);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([["no-warn", { addedIn: "v1.1.0", isNew: false, isUpdated: true, updatedIn: "v3.0.2" }]]),
		);

		render(<RuleIndex categories={categories} mode="catalog" />);

		expect(
			screen.getByText("Updated", { selector: "li.rule-index-card-trait-updated" }).getAttribute("title"),
		).toBe("Updated in v3.0.2");
	});

	it("should show unreleased wording for new rules not yet in a release", ({ expect }) => {
		expect.assertions(1);

		const categories = createRuleIndexCategories(
			ruleFactCategories.values(),
			new Map([["no-print", { addedIn: undefined, isNew: true, isUpdated: false, updatedIn: undefined }]]),
		);

		render(<RuleIndex categories={categories} mode="catalog" />);

		expect(screen.getByText("New", { selector: "li.rule-index-card-trait-new" }).getAttribute("title")).toBe(
			"Not yet in a release",
		);
	});
});
