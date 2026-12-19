#!/usr/bin/env bun

import { readdir, stat } from "node:fs/promises";
import nodePath from "node:path";
import { cwd, exit } from "node:process";
import { fileURLToPath } from "node:url";

import { createScriptCommand, parseScriptArgumentsAsync } from "$script-functions/create-script-command";
import { checkAliasedImportsAsync } from "$script-utilities/check-aliased-imports";

import type { AliasedImportFinding } from "$script-utilities/check-aliased-imports";

const { command, log } = createScriptCommand(
	"1.0.0",
	"Reports relative imports into tsconfig-aliased directories (such as $script-utilities) and aliased imports with a source extension; those should use the alias without the extension.",
);

const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([".cts", ".mts", ".ts", ".tsx"]);

const DEFAULT_PROJECT = fileURLToPath(new URL("tsconfig.json", import.meta.url));

async function collectTargetFilesAsync(paths: ReadonlyArray<string>): Promise<Array<string>> {
	const perPath = await Promise.all(
		paths.map(async (path) => {
			const absolute = nodePath.resolve(path);
			const stats = await stat(absolute);

			if (stats.isFile()) {
				return [absolute];
			}

			return collectDirectoryFilesAsync(absolute);
		}),
	);

	return perPath.flat();
}

async function collectDirectoryFilesAsync(directory: string): Promise<Array<string>> {
	const entries = await readdir(directory, { withFileTypes: true });
	const perEntry = await Promise.all(
		entries.map(async (entry) => {
			if (entry.name === "node_modules" || entry.name === ".git") {
				return [];
			}

			const entryPath = nodePath.join(directory, entry.name);

			if (entry.isDirectory()) return collectDirectoryFilesAsync(entryPath);

			return entry.isFile() &&
				SOURCE_EXTENSIONS.has(nodePath.extname(entry.name)) &&
				!entry.name.endsWith(".d.ts")
				? [entryPath]
				: [];
		}),
	);

	return perEntry.flat();
}

function printFindings(findings: ReadonlyArray<AliasedImportFinding>): void {
	for (const finding of findings) {
		const displayFile = nodePath.isAbsolute(finding.file) ? nodePath.relative(cwd(), finding.file) : finding.file;

		log.info(`${displayFile}:${finding.line}:${finding.column} ${finding.message}`);
	}
}

command
	.arguments("[paths...]")
	.option(
		"--project <path>",
		"tsconfig.json to load (default: scripts/tsconfig.json, or the nearest tsconfig.json to the first path).",
	)
	.example("Check the scripts project", "bun run scripts/check-aliased-imports.ts")
	.example("Check specific files", "bun run scripts/check-aliased-imports.ts scripts/check-licenses.ts")
	.action(async (options, ...paths): Promise<void> => {
		const files = paths.length === 0 ? undefined : await collectTargetFilesAsync(paths);
		const project = options.project ?? (paths.length === 0 ? DEFAULT_PROJECT : undefined);
		const findings = await checkAliasedImportsAsync({ files, project });

		printFindings(findings);

		if (findings.length > 0) {
			exit(1);
		}
	});

await parseScriptArgumentsAsync(command);
