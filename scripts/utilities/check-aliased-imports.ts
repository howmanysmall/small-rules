import { access, realpath } from "node:fs/promises";
import nodePath from "node:path";
import process from "node:process";
import { SyntaxKind } from "tsrs/ast";
import { isCallExpression, isExportDeclaration, isImportDeclaration, isStringLiteral } from "tsrs/ast/is";
import { API } from "tsrs/async";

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

const LIB_DECLARATION = /(?:^|\/)lib\.[^/]+\.d\.ts$/u;

const SOURCE_EXTENSION = /\.(?:[cm]?ts|tsx|[cm]?js|jsx)$/u;

const OTHER_EXTENSION = /\.[^./]+$/u;

export async function checkAliasedImportsAsync(
	options: CheckAliasedImportsOptions,
): Promise<Array<AliasedImportFinding>> {
	const projectPath = await resolveProjectPathAsync(options);
	const targetFiles = await resolveTargetFilesAsync(options.files);
	const api = new API();

	try {
		const projects = await loadProjectsAsync(api, projectPath);
		const seenFiles = new Set<string>();

		const perProject = await Promise.all(
			projects.map(async (project) => findInProjectAsync(project, targetFiles, seenFiles)),
		);

		return perProject.flat().toSorted(compareFindings);
	} finally {
		await api.close();
	}
}

function compareFindings(a: AliasedImportFinding, b: AliasedImportFinding): number {
	if (a.file !== b.file) return a.file.localeCompare(b.file);

	if (a.line !== b.line) return a.line - b.line;

	return a.column - b.column;
}

async function resolveTargetFilesAsync(files?: ReadonlyArray<string>): Promise<ReadonlySet<string> | undefined> {
	if (files === undefined || files.length === 0) return undefined;

	const canonical = await Promise.all(files.map(async (file) => toCanonicalPathAsync(file)));

	return new Set(canonical);
}

async function toCanonicalPathAsync(file: string): Promise<string> {
	const absolute = nodePath.resolve(file);

	try {
		return await realpath(absolute);
	} catch {
		return absolute;
	}
}

async function resolveProjectPathAsync(options: CheckAliasedImportsOptions): Promise<string> {
	if (options.project !== undefined) return toCanonicalPathAsync(options.project);

	const firstFile = options.files?.[0];
	const startDirectory = firstFile === undefined ? process.cwd() : nodePath.dirname(nodePath.resolve(firstFile));

	return findTsconfigAsync(startDirectory);
}

async function findTsconfigAsync(startDirectory: string): Promise<string> {
	const candidates = new Array<string>();
	let directory = startDirectory;

	while (true) {
		candidates.push(nodePath.join(directory, "tsconfig.json"));

		const parent = nodePath.dirname(directory);

		if (parent === directory) break;

		directory = parent;
	}

	const existing = await Promise.all(
		candidates.map(async (candidate) => {
			try {
				await access(candidate);
				return true;
			} catch {
				return false;
			}
		}),
	);
	const foundIndex = existing.indexOf(true);
	const found = foundIndex === -1 ? undefined : candidates[foundIndex];

	if (found === undefined) {
		throw new Error(`No tsconfig.json found at or above ${startDirectory}. Pass --project to choose one.`);
	}

	return found;
}

async function loadProjectsAsync(api: API, projectPath: string): Promise<Array<Project>> {
	const snapshot = await api.createSnapshot({ openProjects: [projectPath] });
	const configured = snapshot.getConfiguredProject(projectPath);

	if (configured === undefined) {
		return [...snapshot.getProjects()];
	}

	const projectReferences = configured.parsedCommandLine.projectReferences ?? [];

	if (configured.parsedCommandLine.fileNames.length > 0 || projectReferences.length === 0) {
		return [configured];
	}

	const referencedConfigs = projectReferences.map(({ path }) =>
		path.endsWith(".json") ? path : nodePath.join(path, "tsconfig.json"),
	);
	const referenceSnapshot = await api.createSnapshot({ openProjects: referencedConfigs });

	return [...referenceSnapshot.getProjects()];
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

function isExcludedFile(fileName: string): boolean {
	return fileName.includes(`${nodePath.sep}node_modules${nodePath.sep}`) || LIB_DECLARATION.test(fileName);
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

	const fileNames = await project.program.getSourceFileNames();
	const canonicalNames = await Promise.all(
		fileNames.map(async (fileName) => ({ canonical: await toCanonicalPathAsync(fileName), fileName })),
	);
	const targetNames = new Array<string>();

	for (const { canonical, fileName } of canonicalNames) {
		if (targetFiles !== undefined && !targetFiles.has(canonical)) continue;

		if (seenFiles.has(canonical) || isExcludedFile(canonical)) continue;

		seenFiles.add(canonical);
		targetNames.push(fileName);
	}

	const perFile = await Promise.all(targetNames.map(async (fileName) => findInFileAsync(fileName, project, aliases)));

	return perFile.flat();
}

async function findInFileAsync(
	fileName: string,
	project: Project,
	aliases: ReadonlyArray<PathAlias>,
): Promise<Array<AliasedImportFinding>> {
	const sourceFile = await project.program.getSourceFile(fileName);

	if (sourceFile === undefined || sourceFile.isDeclarationFile) {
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
