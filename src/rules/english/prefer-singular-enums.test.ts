import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/english/prefer-singular-enums";

import type { InvalidRuleCase, RuleTestError, ValidRuleCase } from "@small-rules/rule-harness/types";

function errorWithName(name: string): RuleTestError {
	return { message: `Enum name "${name}" should be singular.` };
}

const regularPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum Commands {Up, Down}", errors: [errorWithName("Commands")] },
	{ code: "enum Pages {Products, Orders}", errors: [errorWithName("Pages")] },
];

const programmingPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum UserStatuses {}", errors: [errorWithName("UserStatuses")] },
	{ code: "enum Properties {}", errors: [errorWithName("Properties")] },
	{ code: "enum Categories {}", errors: [errorWithName("Categories")] },
	{ code: "enum Hooks {}", errors: [errorWithName("Hooks")] },
	{ code: "enum UserProps {}", errors: [errorWithName("UserProps")] },
	{ code: "enum Params {}", errors: [errorWithName("Params")] },
	{ code: "enum Options {}", errors: [errorWithName("Options")] },
	{ code: "enum Entries {}", errors: [errorWithName("Entries")] },
	{ code: "enum Keys {}", errors: [errorWithName("Keys")] },
];

const acronymPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum IDs {}", errors: [errorWithName("IDs")] },
	{ code: "enum URLs {}", errors: [errorWithName("URLs")] },
	{ code: "enum APIs {}", errors: [errorWithName("APIs")] },
	{ code: "enum DTOs {}", errors: [errorWithName("DTOs")] },
];

const irregularPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum Feet {Left, Right}", errors: [errorWithName("Feet")] },
	{ code: "enum People {}", errors: [errorWithName("People")] },
	{ code: "enum Children {}", errors: [errorWithName("Children")] },
	{ code: "enum Indices {}", errors: [errorWithName("Indices")] },
	{ code: "enum Matrices {}", errors: [errorWithName("Matrices")] },
	{ code: "enum Vertices {}", errors: [errorWithName("Vertices")] },
	{ code: "enum Axes {}", errors: [errorWithName("Axes")] },
];

const snakeCasePluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum USER_STATUSES {}", errors: [errorWithName("USER_STATUSES")] },
];

const allCapsAndLowercaseSPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum USERS {}", errors: [errorWithName("USERS")] },
	{ code: "enum UserIDs {}", errors: [errorWithName("UserIDs")] },
];

const shortAcronymPluralCases: ReadonlyArray<InvalidRuleCase> = [
	{ code: "enum USER_IDS {}", errors: [errorWithName("USER_IDS")] },
	{ code: "enum UserIDS {}", errors: [errorWithName("UserIDS")] },
	{ code: "enum IDS {}", errors: [errorWithName("IDS")] },
];

const singularNameCases: ReadonlyArray<ValidRuleCase> = [
	{ code: "enum _ {Value}" },
	{ code: "enum SortOrder {MostRecent, LeastRecent, Newest, Oldest}" },
	{ code: "enum Command {Up, Down}" },
	{ code: "enum Page {Products, Orders}" },
	{ code: "enum UserStatus {}" },
	{ code: "enum ID {}" },
	{ code: "enum URL {}" },
	{ code: "enum API {}" },
	{ code: "enum Alias {}" },
	{ code: "enum Analysis {}" },
	{ code: "enum Class {}" },
	{ code: "enum Series {}" },
	{ code: "enum Species {}" },
];

const acronymEndingInSCases: ReadonlyArray<ValidRuleCase> = [
	{ code: "enum OS {}" },
	{ code: "enum TargetOS {}" },
	{ code: "enum GPS {}" },
	{ code: "enum STATUS {}" },
	{ code: "enum ACCESS {}" },
];

describe("prefer-singular-enums", () => {
	ts.run("prefer-singular-enums", rule, {
		invalid: [
			{
				code: "enum SortOrders {MostRecent, LeastRecent, Newest, Oldest}",
				errors: [{ message: 'Enum name "SortOrders" should be singular.' }],
				documentation: { id: "fail", title: "Plural enum names" },
			},
			...regularPluralCases,
			...programmingPluralCases,
			...acronymPluralCases,
			...irregularPluralCases,
			...snakeCasePluralCases,
			...allCapsAndLowercaseSPluralCases,
			...shortAcronymPluralCases,
		],
		valid: [
			{
				code: "enum Status {}",
				documentation: { id: "pass", title: "Singular enum names" },
			},
			...singularNameCases,
			...acronymEndingInSCases,
		],
	});
});
