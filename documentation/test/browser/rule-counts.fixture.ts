import { ruleManifest } from "$documentation/data/rule/rule-manifest";
import { getRuleNewness } from "$documentation/data/rule/rule-newness";

export const categoryCount = ruleManifest.categories.length;

export const ruleCount = ruleManifest.categories.reduce((total, category) => total + category.rules.length, 0);

export const freshRuleCount = [...getRuleNewness().values()].filter(
	(freshness) => freshness.isNew || freshness.isUpdated,
).length;
