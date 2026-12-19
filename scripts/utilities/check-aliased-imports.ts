import nodePath from "node:path";
import process from "node:process";
import { SyntaxKind } from "tsrs/ast";
import { isCallExpression, isExportDeclaration, isImportDeclaration, isStringLiteral } from "tsrs/ast/is";

import {
	checkProjectsAsync,
	collectProjectTargetFileNamesAsync,
	compareFindings,
	getLintedSourceFileAsync,
	toCanonicalPathAsync,
} from "$script-utilities/tsrs-project-check";

import type { Node, SourceFile, StringLiteral } from "tsrs/ast";
import type { Project } from "tsrs/async";

export interface AliasedImportFinding {
	readonly column: number;
	readonly file: string;
	readonly line: number;
	readonly message: string;
	readonly specifier: string;
	readonly suggestion: string;
}

export interface CheckAliasedImportsOptions {
	readonly files?: ReadonlyArray<string> | undefined;
	readonly project?: string | undefined;
}

interface PathAlias {
	readonly directory: string;
	readonly prefix: string;
}

const SOURCE_EXTENSION = /\.(?:[cm]?ts|tsx|[cm]?js|jsx)$/u;

const OTHER_EXTENSION = /\.[^./]+$/u;

export async function checkAliasedImportsAsync(
	options: CheckAliasedImportsOptions,
): Promise<Array<AliasedImportFinding>> {
	const perProject = await checkProjectsAsync(options, findInProjectAsync);

	return perProject.flat().toSorted(compareFindings);
}

async function collectAliasesAsync(project: Project): Promise<Array<PathAlias>> {
	const { options } = project.parsedCommandLine;
	const entries = Object.entries(options.paths ?? {});
	const basePath = project.configFileName === undefined ? process.cwd() : nodePath.dirname(project.configFileName);
	const aliases = new Array<PathAlias>();

	for (const [pattern, substitutions] of entries) {
		if (!pattern.endsWith("/*")) continue;

		const substitution = substitutions.find((candidate) => candidate.endsWith("/*"));

		if (substitution === undefined) continue;

		aliases.push({
			directory: nodePath.resolve(basePath, substitution.slice(0, -2)),
			prefix: pattern.slice(0, -1),
		});
	}

	return Promise.all(
		aliases.map(async (alias) => ({
			directory: await toCanonicalPathAsync(alias.directory),
			prefix: alias.prefix,
		})),
	);
}

async function findInProjectAsync(
	project: Project,
	targetFiles: ReadonlySet<string> | undefined,
	seenFiles: Set<string>,
): Promise<Array<AliasedImportFinding>> {
	const aliases = await collectAliasesAsync(project);

	if (aliases.length === 0) {
		return [];
	}

	const targetNames = await collectProjectTargetFileNamesAsync(project, targetFiles, seenFiles);

	const perFile = await Promise.all(targetNames.map(async (fileName) => findInFileAsync(fileName, project, aliases)));

	return perFile.flat();
}

async function findInFileAsync(
	fileName: string,
	project: Project,
	aliases: ReadonlyArray<PathAlias>,
): Promise<Array<AliasedImportFinding>> {
	const sourceFile = await getLintedSourceFileAsync(project, fileName);

	if (sourceFile === undefined) {
		return [];
	}

	const specifiers = new Array<StringLiteral>();

	collectSpecifiers(sourceFile, (specifier) => {
		specifiers.push(specifier);
	});

	const findings = await Promise.all(
		specifiers.map(async (specifier) => toFindingAsync(specifier, sourceFile, aliases)),
	);

	return findings.filter((finding) => finding !== undefined);
}

function collectSpecifiers(node: Node, visit: (specifier: StringLiteral) => void): void {
	if (isImportDeclaration(node)) {
		if (isStringLiteral(node.moduleSpecifier)) {
			visit(node.moduleSpecifier);
		}
	} else if (isExportDeclaration(node)) {
		if (node.moduleSpecifier !== undefined && isStringLiteral(node.moduleSpecifier)) {
			visit(node.moduleSpecifier);
		}
	} else if (isCallExpression(node) && node.expression.kind === SyntaxKind.ImportKeyword) {
		const [first] = node.arguments;

		if (first !== undefined && isStringLiteral(first)) {
			visit(first);
		}
	}

	node.forEachChild((child) => {
		collectSpecifiers(child, visit);
	});
}

async function toFindingAsync(
	specifierNode: StringLiteral,
	sourceFile: SourceFile,
	aliases: ReadonlyArray<PathAlias>,
): Promise<AliasedImportFinding | undefined> {
	const specifier = specifierNode.text;
	const suggestion = await toSuggestionAsync(specifier, sourceFile, aliases);

	if (suggestion === undefined) return undefined;

	const position = sourceFile.getLineAndCharacterOfPosition(specifierNode.getStart(sourceFile));

	return {
		column: position.character + 1,
		file: sourceFile.fileName,
		line: position.line + 1,
		message: `Use "${suggestion}" instead of "${specifier}".`,
		specifier,
		suggestion,
	};
}

async function toSuggestionAsync(
	specifier: string,
	sourceFile: SourceFile,
	aliases: ReadonlyArray<PathAlias>,
): Promise<string | undefined> {
	const aliased = aliases.find((alias) => specifier.startsWith(alias.prefix));

	if (aliased !== undefined) {
		return SOURCE_EXTENSION.test(specifier) ? specifier.replace(SOURCE_EXTENSION, "") : undefined;
	}

	if (!isRelativeSpecifier(specifier) || hasOtherExtension(specifier)) return undefined;

	const importer = await toCanonicalPathAsync(sourceFile.fileName);
	const target = await toCanonicalPathAsync(nodePath.resolve(nodePath.dirname(importer), specifier));
	const candidates = aliases
		.filter((candidate) => isUnder(target, candidate.directory) && !isUnder(importer, candidate.directory))
		.toSorted((a, b) => b.directory.length - a.directory.length);
	const [alias] = candidates;

	if (alias === undefined) return undefined;

	const relative = nodePath.relative(alias.directory, target).split(nodePath.sep).join("/");

	return alias.prefix + relative.replace(SOURCE_EXTENSION, "");
}

function isRelativeSpecifier(specifier: string): boolean {
	return specifier.startsWith("./") || specifier.startsWith("../") || specifier === "." || specifier === "..";
}

function hasOtherExtension(specifier: string): boolean {
	const lastSegment = specifier.slice(specifier.lastIndexOf("/") + 1);

	return OTHER_EXTENSION.test(lastSegment) && !SOURCE_EXTENSION.test(lastSegment);
}

function isUnder(path: string, directory: string): boolean {
	const relative = nodePath.relative(directory, path);

	return (
		relative.length > 0 &&
		relative !== ".." &&
		!relative.startsWith(`..${nodePath.sep}`) &&
		!nodePath.isAbsolute(relative)
	);
}
