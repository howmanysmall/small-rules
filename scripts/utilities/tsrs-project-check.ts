import { access, realpath } from "node:fs/promises";
import nodePath from "node:path";
import process from "node:process";
import { API } from "tsrs/async";

import type { SourceFile } from "tsrs/ast";
import type { Project } from "tsrs/async";

export interface CheckOptions {
	readonly files?: ReadonlyArray<string> | undefined;
	readonly project?: string | undefined;
}

export interface FindingPosition {
	readonly column: number;
	readonly file: string;
	readonly line: number;
}

export const LIB_DECLARATION = /(?:^|\/)lib\.[^/]+\.d\.ts$/u;

export async function checkProjectsAsync<TResult>(
	options: CheckOptions,
	checkProjectAsync: (
		project: Project,
		targetFiles: ReadonlySet<string> | undefined,
		seenFiles: Set<string>,
	) => Promise<TResult>,
): Promise<Array<TResult>> {
	const projectPath = await resolveProjectPathAsync(options);
	const targetFiles = await resolveTargetFilesAsync(options.files);
	const api = new API();

	try {
		const projects = await loadProjectsAsync(api, projectPath);
		const seenFiles = new Set<string>();

		return await Promise.all(projects.map(async (project) => checkProjectAsync(project, targetFiles, seenFiles)));
	} finally {
		await api.close();
	}
}

export function compareFindings(a: FindingPosition, b: FindingPosition): number {
	if (a.file !== b.file) return a.file.localeCompare(b.file);

	if (a.line !== b.line) return a.line - b.line;

	return a.column - b.column;
}

async function resolveTargetFilesAsync(files?: ReadonlyArray<string>): Promise<ReadonlySet<string> | undefined> {
	if (files === undefined || files.length === 0) return undefined;

	const canonical = await Promise.all(files.map(async (file) => toCanonicalPathAsync(file)));

	return new Set(canonical);
}

export async function toCanonicalPathAsync(file: string): Promise<string> {
	const absolute = nodePath.resolve(file);

	try {
		return await realpath(absolute);
	} catch {
		return absolute;
	}
}

async function resolveProjectPathAsync(options: CheckOptions): Promise<string> {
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

function isExcludedFile(fileName: string): boolean {
	return fileName.includes(`${nodePath.sep}node_modules${nodePath.sep}`) || LIB_DECLARATION.test(fileName);
}

export async function getLintedSourceFileAsync(project: Project, fileName: string): Promise<SourceFile | undefined> {
	const sourceFile = await project.program.getSourceFile(fileName);
	if (sourceFile === undefined || sourceFile.isDeclarationFile) return undefined;
	return sourceFile;
}

export async function collectProjectTargetFileNamesAsync(
	project: Project,
	targetFiles: ReadonlySet<string> | undefined,
	seenFiles: Set<string>,
): Promise<Array<string>> {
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

	return targetNames;
}
