import { RuleIndex } from "$documentation/components/rule-index";
import { createRuleIndexCategories } from "$documentation/components/rule-index-data";
import { getRuleFactCategory } from "$documentation/data/rule/rule-facts";

import type { ReactNode } from "react";

import type { RuleCategoryKey } from "$documentation/data/rule/rule-manifest";

interface RuleCategoryPageProperties {
	category: RuleCategoryKey;
}

export function RuleCategoryPage({ category }: Readonly<RuleCategoryPageProperties>): ReactNode {
	const factCategory = getRuleFactCategory(category);
	const categories = createRuleIndexCategories([factCategory]);

	return (
		<>
			<p className="rule-category-summary">
				{factCategory.description} {"Browse all "}
				{factCategory.count} {factCategory.count === 1 ? "rule" : "rules"}
				{" in this category."}
			</p>
			<RuleIndex categories={categories} mode="category" />
		</>
	);
}
