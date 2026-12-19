#!/usr/bin/env bun

import { readdirSync, statSync } from "node:fs";
import nodePath from "node:path";
import { cwd, exit } from "node:process";

import { createScriptCommand, parseScriptArgumentsAsync } from "$script-functions/create-script-command";
import { checkMutableCollectionsAsync } from "$script-utilities/check-mutable-collections";

import type { MutableCollectionFinding } from "$script-utilities/check-mutable-collections";

const { command, log } = createScriptCommand(
	"1.0.0",
	"Reports parameters and locals typed as mutable Array, Set, or Map that are never mutated or escape to mutable-typed code; those should be ReadonlyArray, ReadonlySet, or ReadonlyMap.",
);

const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([".cts", ".mts", ".ts", ".tsx"]);

function collectTargetFiles(paths: ReadonlyArray<string>): Array<string> {
	const files = new Array<string>();

	for (const path of paths) {
		const absolute = nodePath.resolve(path);
		const stat = statSync(absolute);

		if (stat.isFile()) {
			files.push(absolute);
			continue;
		}

		collectDirectoryFiles(absolute, files);
	}

	return files;
}

function collectDirectoryFiles(directory: string, files: Array<string>): void {
	const entries = readdirSync(directory, { withFileTypes: true });

	for (const entry of entries) {
		if (entry.name === "node_modules" || entry.name === ".git") continue;

		const entryPath = nodePath.join(directory, entry.name);

		if (entry.isDirectory()) {
			collectDirectoryFiles(entryPath, files);
		} else if (
			entry.isFile() &&
			SOURCE_EXTENSIONS.has(nodePath.extname(entry.name)) &&
			!entry.name.endsWith(".d.ts")
		) {
			files.push(entryPath);
		}
	}
}

function printFindings(findings: ReadonlyArray<MutableCollectionFinding>): void {
	for (const finding of findings) {
		const displayFile = nodePath.isAbsolute(finding.file) ? nodePath.relative(cwd(), finding.file) : finding.file;

		log.info(`${displayFile}:${finding.line}:${finding.column} ${finding.message}`);
	}
}

command
	.arguments("[paths...]")
	.option("--project <path>", "tsconfig.json to load (default: nearest tsconfig.json).")
	.example("Check specific files", "bun run scripts/check-mutable-collections.ts scripts/utilities")
	.example("Check a whole project", "bun run scripts/check-mutable-collections.ts --project scripts/tsconfig.json")
	.action(async (options, ...paths): Promise<void> => {
		const files = paths.length === 0 ? undefined : collectTargetFiles(paths);
		const findings = await checkMutableCollectionsAsync({ files, project: options.project });

		printFindings(findings);

		if (findings.length > 0) {
			exit(1);
		}
	});

await parseScriptArgumentsAsync(command);
