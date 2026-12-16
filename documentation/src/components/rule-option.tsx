import { useId, useState } from "react";

import { InlineMarkdownNodes } from "./inline-markdown-nodes";
import { RuleOptionDefaultDetail } from "./rule-option-default-detail";
import { RuleOptionDefaultField } from "./rule-option-default-field";
import { RuleOptionTypeField } from "./rule-option-type-field";

import type { ReactNode } from "react";

import type { ObjectOption } from "$documentation/data/rule/rule-options";

interface RuleOptionProperties {
	highlightedType?: string | undefined;
	option: ObjectOption;
}

const labels = {
	copied: "Copied",
	copy: "Copy default JSON",
	copyFailed: "Copy failed",
	descriptionFallback: "No description available.",
	optional: "Optional",
	required: "Required",
} as const;

export function RuleOption({ highlightedType, option }: Readonly<RuleOptionProperties>): ReactNode {
	const prefixDetailId = useId();
	const [copyStatus, setCopyStatus] = useState<"copied" | "failed" | undefined>();
	const [isExpanded, setIsExpanded] = useState(false);
	const detailId = `${prefixDetailId}-${option.name}-default`;

	function toggleDefault(): void {
		setIsExpanded((currentValue) => !currentValue);
	}

	async function copyDefaultAsync(): Promise<void> {
		if (option.defaultValue.kind !== "complex") {
			setCopyStatus("failed");
			return;
		}

		try {
			await navigator.clipboard.writeText(option.defaultValue.copyValue);
			setCopyStatus("copied");
		} catch {
			setCopyStatus("failed");
		}
	}

	function handleCopyDefault(): void {
		copyDefaultAsync().catch((error) => {
			console.error("Failed to copy default value to clipboard", error);
		});
	}

	let copyLabel: string = labels.copy;
	if (copyStatus === "copied") {
		copyLabel = labels.copied;
	} else if (copyStatus === "failed") {
		copyLabel = labels.copyFailed;
	}

	return (
		<div className="rule-option">
			<div className="rule-option__header">
				<code className="rule-option__name">{option.name}</code>
				<span className="rule-option__requirement">{option.required ? labels.required : labels.optional}</span>
			</div>
			<p className="rule-option__description">
				<InlineMarkdownNodes text={option.description ?? labels.descriptionFallback} />
			</p>
			<dl className="rule-option__metadata">
				<RuleOptionTypeField highlightedType={highlightedType} type={option.type} />
				<RuleOptionDefaultField
					copyLabel={copyLabel}
					copyStatus={copyStatus}
					detailId={detailId}
					isExpanded={isExpanded}
					option={option}
					onCopy={handleCopyDefault}
					onToggle={toggleDefault}
				/>
			</dl>
			<RuleOptionDefaultDetail defaultValue={option.defaultValue} detailId={detailId} isExpanded={isExpanded} />
		</div>
	);
}
