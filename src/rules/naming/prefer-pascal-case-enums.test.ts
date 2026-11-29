import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/naming/prefer-pascal-case-enums";

interface RuleMessage {
	message: string;
}

function errorWithName(name: string): RuleMessage {
	return {
		message: `Enum '${name}' uses non-standard casing. TypeScript convention requires PascalCase for enum names and members to distinguish them from variables (camelCase) and constants (UPPER_CASE). Rename to PascalCase: capitalize first letter of each word, no underscores.`,
	};
}

describe("prefer-pascal-case-enums", () => {
	ts.run("prefer-pascal-case-enums", rule, {
		invalid: [
			{
				code: "enum SORTORDER {MostRecent, LeastRecent, Newest, Oldest}",
				errors: [
					{
						message:
							"Enum 'SORTORDER' uses non-standard casing. TypeScript convention requires PascalCase for enum names and members to distinguish them from variables (camelCase) and constants (UPPER_CASE). Rename to PascalCase: capitalize first letter of each word, no underscores.",
					},
				],
				documentation: { id: "fail", title: "All-caps enum name" },
			},
			{ code: "enum sortorder {MostRecent, LeastRecent, Newest, Oldest}", errors: [errorWithName("sortorder")] },
			{
				code: "enum sort_order {MostRecent, LeastRecent, Newest, Oldest}",
				errors: [errorWithName("sort_order")],
			},
			{ code: "enum sortOrder {MostRecent, LeastRecent, Newest, Oldest}", errors: [errorWithName("sortOrder")] },
			{
				code: "enum sortOrder {mostRecent, LeastRecent, Newest, Oldest}",
				errors: [errorWithName("sortOrder"), errorWithName("mostRecent")],
			},
			{
				code: "enum SortOrder {MOSTRECENT, least_recent, Newest, Oldest}",
				errors: [errorWithName("MOSTRECENT"), errorWithName("least_recent")],
			},
			{
				code: "enum Example {'foo' = 'bar', '1024x1024' = '1024x1024', Oldest = 'oldest'}",
				errors: [errorWithName("foo")],
			},
			{
				code: "enum Example {'--foo--bar--' = 'value', '--' = 'empty'}",
				errors: [errorWithName("--foo--bar--"), errorWithName("--")],
			},
		],
		valid: [
			{
				code: "enum SortOrder {MostRecent, LeastRecent, Newest, Oldest}",
				documentation: { id: "pass", title: "PascalCase enum names" },
			},

			{ code: "enum Grade {A, B, C, D, E, F}" },
			{ code: "enum Axis {X, Y, Z}" },
			{ code: "enum Tier {S, A, B, C}" },

			{ code: "enum Space {CFrame, Vector3, UDim2}" },
			{ code: "enum Upgrade {UPlus, Standard}" },
			{ code: "enum Font {GothamSSm, SourceSans}" },

			{ code: "enum X {Foo, Bar}" },

			{ code: "enum CommuniquéMode {Roblox, Studio}" },
			{ code: "enum Mode {Communiqué, Studio}" },
		],
	});
});
