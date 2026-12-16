import { RuleOption } from "./rule-option";

import type { ReactNode } from "react";

import type { ObjectOption } from "$documentation/data/rule/rule-options";

interface RuleOptionsTableProperties {
	/** Build-time TypeScript syntax-highlighted HTML per option name. */
	highlightedTypes?: Readonly<Record<string, string>> | undefined;
	options: ReadonlyArray<ObjectOption>;
}

export function RuleOptionsTable({ highlightedTypes, options }: Readonly<RuleOptionsTableProperties>): ReactNode {
	return (
		<div className="rule-options-list not-content">
			{options.map((option) => (
				<RuleOption key={option.name} highlightedType={highlightedTypes?.[option.name]} option={option} />
			))}
		</div>
	);
}
