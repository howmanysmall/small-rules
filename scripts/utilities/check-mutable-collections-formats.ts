import nodePath from "node:path";
import { blue, bold, cyan, magenta, red } from "ansis";

import type { MutableCollectionFinding, MutableCollectionRule } from "./check-mutable-collections";

export type OutputFormat =
	| "agent"
	| "checkstyle"
	| "default"
	| "github"
	| "gitlab"
	| "json"
	| "junit"
	| "sarif"
	| "stylish"
	| "unix";

export const OUTPUT_FORMATS: ReadonlyArray<OutputFormat> = [
	"agent",
	"checkstyle",
	"default",
	"github",
	"gitlab",
	"json",
	"junit",
	"sarif",
	"stylish",
	"unix",
];

export interface FormatOptions {
	readonly cwd?: string | undefined;
	readonly durationSeconds?: number | undefined;
	readonly fileCount?: number | undefined;
}

const RULE_DESCRIPTIONS: Readonly<Record<MutableCollectionRule, string>> = {
	"mutable-array": "Prefer `ReadonlyArray` over `Array`.",
	"mutable-map": "Prefer `ReadonlyMap` over `Map`.",
	"mutable-set": "Prefer `ReadonlySet` over `Set`.",
};

export function isOutputFormat(value: string): value is OutputFormat {
	return OUTPUT_FORMATS.some((format) => format === value);
}

export function formatFindings(
	findings: ReadonlyArray<MutableCollectionFinding>,
	format: OutputFormat,
	sources: ReadonlyMap<string, string>,
	options: FormatOptions = {},
): string {
	switch (format) {
		case "agent":
			return formatAgent(findings, options);

		case "checkstyle":
			return formatCheckstyle(findings, options);

		case "default":
			return formatDefault(findings, sources, options);

		case "github":
			return formatGithub(findings, options);

		case "gitlab":
			return formatGitlab(findings, options);

		case "json":
			return `${JSON.stringify(findings, undefined, 2)}\n`;

		case "junit":
			return formatJunit(findings, options);

		case "sarif":
			return formatSarif(findings, options);

		case "stylish":
			return formatStylish(findings, options);

		case "unix":
			return formatUnix(findings, options);
	}

	throw new Error("Unknown output format.");
}

function toDisplayPath(file: string, options: FormatOptions): string {
	return options.cwd === undefined ? file : nodePath.relative(options.cwd, file);
}

interface FileGroup {
	readonly file: string;
	readonly items: Array<MutableCollectionFinding>;
}

function groupByFile(findings: ReadonlyArray<MutableCollectionFinding>): Array<FileGroup> {
	const groups = new Map<string, Array<MutableCollectionFinding>>();

	for (const finding of findings) {
		const group = groups.get(finding.file);

		if (group === undefined) {
			groups.set(finding.file, [finding]);
		} else {
			group.push(finding);
		}
	}

	return Array.from(groups, ([file, items]) => ({ file, items }));
}

function formatAgent(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	if (findings.length === 0) return "";

	const lines = findings.map(
		(finding) =>
			`${toDisplayPath(finding.file, options)}:${finding.line}:${finding.column}: warning ${finding.rule}: ${finding.message}`,
	);

	return `${lines.join("\n")}\n`;
}

function formatUnix(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	if (findings.length === 0) return "";

	const lines = findings.map(
		(finding) =>
			`${toDisplayPath(finding.file, options)}:${finding.line}:${finding.column}: ${finding.message} [${finding.rule}]`,
	);

	return `${lines.join("\n")}\n`;
}

function escapeGithubProperty(value: string): string {
	return value.replaceAll("%", "%25").replaceAll(",", "%2C").replaceAll(":", "%3A");
}

function escapeGithubData(value: string): string {
	return value.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
}

function formatGithub(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	if (findings.length === 0) return "";

	const lines = findings.map(
		(finding) =>
			`::warning file=${escapeGithubProperty(toDisplayPath(finding.file, options))},line=${finding.line},col=${finding.column},title=${finding.rule}::${escapeGithubData(finding.message)}`,
	);

	return `${lines.join("\n")}\n`;
}

function formatGitlab(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	const issues = findings.map((finding) => ({
		check_name: finding.rule,
		description: finding.message,
		fingerprint: `${finding.file}:${finding.line}:${finding.column}:${finding.rule}`,
		location: { lines: { begin: finding.line }, path: toDisplayPath(finding.file, options) },
		severity: "minor",
		type: "issue",
	}));

	return `${JSON.stringify(issues, undefined, 2)}\n`;
}

function formatSarif(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	const ruleIds = [...new Set(findings.map((finding) => finding.rule))];
	const sarif = {
		$schema: "https://json.schemastore.org/sarif-2.1.0.json",
		runs: [
			{
				results: findings.map((finding) => ({
					level: "warning",
					locations: [
						{
							physicalLocation: {
								artifactLocation: { uri: toDisplayPath(finding.file, options) },
								region: {
									endColumn: finding.column + finding.length,
									startColumn: finding.column,
									startLine: finding.line,
								},
							},
						},
					],
					message: { text: finding.message },
					ruleId: finding.rule,
				})),
				tool: {
					driver: {
						name: "check-mutable-collections",
						rules: ruleIds.map((id) => ({
							id,
							name: id,
							fullDescription: { text: RULE_DESCRIPTIONS[id] },
							shortDescription: { text: RULE_DESCRIPTIONS[id] },
						})),
						version: "1.0.0",
					},
				},
			},
		],
		version: "2.1.0",
	};

	return `${JSON.stringify(sarif, undefined, 2)}\n`;
}

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

function formatCheckstyle(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	const groups = groupByFile(findings)
		.map(
			(group) =>
				`  <file name="${escapeXml(toDisplayPath(group.file, options))}">\n${group.items
					.map(
						(finding) =>
							`    <error line="${finding.line}" column="${finding.column}" severity="warning" message="${escapeXml(finding.message)}" source="${finding.rule}" />`,
					)
					.join("\n")}\n  </file>`,
		)
		.join("\n");

	return `<?xml version="1.0" encoding="utf-8"?>\n<checkstyle version="8.0">\n${groups}${groups.length === 0 ? "" : "\n"}</checkstyle>\n`;
}

function formatJunit(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	const cases = findings
		.map(
			(finding) =>
				`    <testcase classname="${escapeXml(toDisplayPath(finding.file, options))}" name="${finding.rule} ${finding.line}:${finding.column}">` +
				`<failure message="${escapeXml(finding.message)}" type="warning">${escapeXml(
					`${toDisplayPath(finding.file, options)}:${finding.line}:${finding.column}: ${finding.message}`,
				)}</failure></testcase>`,
		)
		.join("\n");

	return (
		`<?xml version="1.0" encoding="utf-8"?>\n<testsuites tests="${findings.length}" failures="${findings.length}">\n` +
		`  <testsuite name="check-mutable-collections" tests="${findings.length}" failures="${findings.length}">\n${cases}${cases.length === 0 ? "" : "\n"}  </testsuite>\n</testsuites>\n`
	);
}

function formatStylish(findings: ReadonlyArray<MutableCollectionFinding>, options: FormatOptions): string {
	if (findings.length === 0) return "";

	const sections = groupByFile(findings).map((group) => {
		const rows = group.items.map((finding) => ({
			message: finding.message,
			position: `${finding.line}:${finding.column}`,
			rule: finding.rule,
		}));
		let positionWidth = 0;

		for (const row of rows) {
			positionWidth = Math.max(positionWidth, row.position.length);
		}

		const lines = rows.map(
			(row) => `  ${row.position.padEnd(positionWidth)}  warning  ${row.message}  ${row.rule}`,
		);

		return `${toDisplayPath(group.file, options)}\n${lines.join("\n")}`;
	});

	const plural = findings.length === 1 ? "" : "s";

	return `${sections.join("\n\n")}\n\n✖ ${findings.length} problem${plural} (0 errors, ${findings.length} warning${plural})\n`;
}

function expandTabs(line: string): string {
	return line.replaceAll("\t", "  ");
}

function formatDiagnostic(
	finding: MutableCollectionFinding,
	source: string | undefined,
	options: FormatOptions,
): string {
	const title = `  ${red.bold("×")} ${red.bold.underline(finding.rule)}: ${red.bold(finding.message)}`;
	const location = `[${blue.bold(toDisplayPath(finding.file, options))}:${finding.line}:${finding.column}]`;

	if (source === undefined) return `${title}\n    ┌─${location}`;

	const lines = source.split("\n");
	const previous = lines[finding.line - 2];
	const current = lines[finding.line - 1] ?? "";
	const next = lines[finding.line];
	const shownNumbers = [
		previous === undefined ? undefined : finding.line - 1,
		finding.line,
		next === undefined ? undefined : finding.line + 1,
	].filter((lineNumber) => lineNumber !== undefined);
	let width = 1;

	for (const lineNumber of shownNumbers) {
		width = Math.max(width, String(lineNumber).length);
	}

	const pad = " ".repeat(width);
	const expandedCurrent = expandTabs(current);
	const prefixWidth = expandTabs(current.slice(0, finding.column - 1)).length;
	const underlineText = magenta.bold("─".repeat(Math.max(1, finding.length)));
	const snippet = [`${pad} ┌─${location}`];

	if (previous !== undefined) {
		snippet.push(`${String(finding.line - 1).padStart(width)} │ ${expandTabs(previous)}`);
	}

	snippet.push(
		`${String(finding.line).padStart(width)} │ ${expandedCurrent}`,
		`${pad} │ ${" ".repeat(prefixWidth)}${underlineText}`,
	);

	if (next !== undefined) {
		snippet.push(`${String(finding.line + 1).padStart(width)} │ ${expandTabs(next)}`);
	}

	snippet.push(`${pad} └─`);

	return `${title}\n${snippet.join("\n")}`;
}

function formatDefault(
	findings: ReadonlyArray<MutableCollectionFinding>,
	sources: ReadonlyMap<string, string>,
	options: FormatOptions,
): string {
	const sections = groupByFile(findings).map((group) => {
		const diagnostics = group.items
			.map((finding) => formatDiagnostic(finding, sources.get(finding.file), options))
			.join("\n\n");

		return `${bold("check-mutable-collections")}  ${cyan.bold.underline(toDisplayPath(group.file, options))}\n\n${diagnostics}`;
	});
	const plural = findings.length === 1 ? "" : "s";
	const footerLines = [`Found ${findings.length} warning${plural} and 0 errors.`];

	if (options.durationSeconds !== undefined) {
		const filePlural = options.fileCount === 1 ? "" : "s";
		const filesClause = options.fileCount === undefined ? "" : ` on ${options.fileCount} file${filePlural}`;

		footerLines.push(`Finished in ${options.durationSeconds.toFixed(1)}s${filesClause}.`);
	}

	const footer = footerLines.join("\n");

	return `${sections.join("\n\n")}${sections.length === 0 ? "" : "\n\n"}${footer}\n`;
}
