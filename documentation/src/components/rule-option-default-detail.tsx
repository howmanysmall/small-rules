import { tokenizeJson } from "$documentation/utilities/json-highlighter";

import type { ReactNode } from "react";

import type { DefaultValueDocumentation } from "$documentation/data/rule/rule-options";

interface RuleOptionDefaultDetailProperties {
	defaultValue: DefaultValueDocumentation;
	detailId: string;
	isExpanded: boolean;
}

const DETAIL = <div className="rule-option__detail-label">{"Default JSON"}</div>;

export function RuleOptionDefaultDetail({
	defaultValue,
	detailId,
	isExpanded,
}: Readonly<RuleOptionDefaultDetailProperties>): ReactNode {
	if (defaultValue.kind !== "complex") return undefined;

	const tokens = tokenizeJson(defaultValue.displayValue);

	return (
		<div className="rule-option__detail" hidden={!isExpanded} id={detailId}>
			{DETAIL}
			<pre>
				<code>
					{tokens.map((token, index) =>
						token.className === undefined ? (
							token.text
						) : (
							<span key={`${String(index)}-${token.text}`} className={token.className}>
								{token.text}
							</span>
						),
					)}
				</code>
			</pre>
		</div>
	);
}
