import { render, screen, within } from "@testing-library/react";
import { describe, it } from "vitest";

import { Badge } from "$documentation/components/badge";
import { CategoryCard } from "$documentation/components/category-card";
import { FeatureCard } from "$documentation/components/feature-card";
import { HeroSplash } from "$documentation/components/hero-splash";
import { Overprint } from "$documentation/components/overprint";
import { PageHeader } from "$documentation/components/page-header";

const reactHeadingName = /React/u;

describe("badge", () => {
	it.for([
		["error", "Error", "This rule reports problems and fails the lint run."],
		["new", "New", "This rule was added in the most recent release."],
		["updated", "Updated", "This rule was updated in the most recent release."],
		["suggestion", "Suggestion", "This rule reports suggestions and does not fail the lint run."],
		["fixable", "Auto-fixable", "This rule includes an automatic code fix."],
		["roblox", "Roblox", "This rule is specific to Roblox / Luau patterns."],
	] as const)("should render the %s rule metadata", ([variant, label, title], { expect }) => {
		expect.assertions(2);

		const { container } = render(<Badge variant={variant} />);

		expect(screen.getByText(label).getAttribute("title")).toBe(title);
		expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
	});

	it("should render a compact badge as its icon with a hidden label", ({ expect }) => {
		expect.assertions(3);

		const { container } = render(<Badge compact={true} variant="updated" />);
		const badge = container.querySelector(".badge");

		expect(badge?.classList.contains("badge--compact")).toBe(true);
		expect(badge?.getAttribute("title")).toBe("This rule was updated in the most recent release.");
		expect(screen.getByText("Updated").classList.contains("sr-only")).toBe(true);
	});
});

describe("category-card", () => {
	it("should link to the category and expose its summary", ({ expect }) => {
		expect.assertions(4);

		render(
			<CategoryCard
				category="react"
				count={18}
				description="Rules for React components and hooks."
				label="React"
			/>,
		);

		const link = screen.getByRole("link", { name: reactHeadingName });

		expect(link.getAttribute("href")).toBe("/small-rules/rules/react/");
		expect(within(link).getByRole("heading", { name: "React" }).textContent).toBe("React");
		expect(within(link).getByText("18").textContent).toBe("18");

		expect(within(link).getByText("Rules for React components and hooks.").textContent).toBe(
			"Rules for React components and hooks.",
		);
	});
});

describe("feature-card", () => {
	it("should render a feature as a titled description", ({ expect }) => {
		expect.assertions(2);

		render(<FeatureCard description="Runs directly in Oxlint." title="Oxlint native" />);

		expect(screen.getByRole("heading", { name: "Oxlint native" }).textContent).toBe("Oxlint native");
		expect(screen.getByText("Runs directly in Oxlint.").textContent).toBe("Runs directly in Oxlint.");
	});
});

describe("overprint", () => {
	it("should print the numeral once for readers and mirror it for the riso halo", ({ expect }) => {
		expect.assertions(2);

		render(<Overprint value={129} />);

		const numeral = screen.getByText("129");

		expect(numeral.classList.contains("overprint")).toBe(true);
		expect(numeral.dataset.value).toBe("129");
	});

	it.for([
		[129, false],
		[130, true],
	] as const)("should set %i in the sans face only when it has a zero", ([value, isSans], { expect }) => {
		expect.assertions(1);

		const { container } = render(<Overprint value={value} />);

		expect(container.querySelector(".overprint")?.classList.contains("overprint--sans")).toBe(isSans);
	});
});

describe("hero-splash", () => {
	it("should present the documentation entry points and configuration preview", ({ expect }) => {
		expect.assertions(6);

		render(<HeroSplash subtitle="Focused rules for strict projects." title="Small rules, big impact." />);

		expect(screen.getByText("Oxlint plugin for roblox-ts").textContent).toBe("Oxlint plugin for roblox-ts");

		expect(screen.getByRole("heading", { name: "Small rules, big impact.", level: 1 }).textContent).toBe(
			"Small rules, big impact.",
		);

		expect(screen.getByText("Focused rules for strict projects.").textContent).toBe(
			"Focused rules for strict projects.",
		);

		expect(screen.getByRole("link", { name: "Get started" }).getAttribute("href")).toBe(
			"/small-rules/quick-start/",
		);

		expect(screen.getByRole("link", { name: "View on GitHub" }).getAttribute("href")).toBe(
			"https://github.com/howmanysmall/small-rules",
		);

		expect(screen.getByLabelText("Code preview").textContent).toContain('"small-rules/no-print": "error"');
	});

	it("should accept a custom kicker and omit an absent subtitle", ({ expect }) => {
		expect.assertions(2);

		const { container } = render(<HeroSplash kicker="Custom docs" subtitle="" title="Small rules" />);

		expect(screen.getByText("Custom docs").textContent).toBe("Custom docs");
		expect(container.querySelector(".hero-subtitle")).toBeNull();
	});
});

describe("page-header", () => {
	it("should render optional context with the page title", ({ expect }) => {
		expect.assertions(3);

		render(<PageHeader kicker="Rule index" subtitle="Browse every rule." title="Rules" />);

		expect(screen.getByRole("heading", { name: "Rules", level: 1 }).textContent).toBe("Rules");
		expect(screen.getByText("Rule index").textContent).toBe("Rule index");
		expect(screen.getByText("Browse every rule.").textContent).toBe("Browse every rule.");
	});

	it("should omit empty optional context", ({ expect }) => {
		expect.assertions(3);

		const { container } = render(<PageHeader kicker="" subtitle="" title="Rules" />);

		expect(screen.getByRole("heading", { name: "Rules", level: 1 }).textContent).toBe("Rules");
		expect(container.querySelector(".hero-kicker")).toBeNull();
		expect(container.querySelector(".hero-subtitle")).toBeNull();
	});
});
