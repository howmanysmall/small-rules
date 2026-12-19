#!/usr/bin/env bun

import { readdir, readFile, stat } from "node:fs/promises";
import nodePath from "node:path";
import { cwd, exit, stdout } from "node:process";
import { ValidationError } from "@cliffy/command";

import { createScriptCommand, parseScriptArgumentsAsync } from "$script-functions/create-script-command";
import { checkMutableCollectionsAsync } from "$script-utilities/check-mutable-collections";
import { formatFindings, isOutputFormat, OUTPUT_FORMATS } from "$script-utilities/check-mutable-collections-formats";

const { command } = createScriptCommand(
	"1.0.0",
	"Reports parameters and locals typed as mutable Array, Set, or Map that are never mutated or escape to mutable-typed code; those should be ReadonlyArray, ReadonlySet, or ReadonlyMap.",
);

const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([".cts", ".mts", ".ts", ".tsx"]);

async function collectTargetFilesAsync(paths: ReadonlyArray<string>): Promise<Array<string>> {
	const perPath = await Promise.all(
		paths.map(async (path) => {
			const absolute = nodePath.resolve(path);
			const stats = await stat(absolute);

			if (stats.isFile()) {
				return [absolute];
			}

			const files = new Array<string>();

			await collectDirectoryFilesAsync(absolute, files);

			return files;
		}),
	);

	return perPath.flat();
}

async function collectDirectoryFilesAsync(directory: string, files: Array<string>): Promise<void> {
	const entries = await readdir(directory, { withFileTypes: true });
	const directories = new Array<string>();

	for (const entry of entries) {
		if (entry.name === "node_modules" || entry.name === ".git") continue;

		const entryPath = nodePath.join(directory, entry.name);

		if (entry.isDirectory()) {
			directories.push(entryPath);
		} else if (
			entry.isFile() &&
			SOURCE_EXTENSIONS.has(nodePath.extname(entry.name)) &&
			!entry.name.endsWith(".d.ts")
		) {
			files.push(entryPath);
		}
	}

	await Promise.all(directories.map(async (subdir) => collectDirectoryFilesAsync(subdir, files)));
}

command
	.arguments("[paths...]")
	.option("--project <path>", "tsconfig.json to load (default: nearest tsconfig.json).")
	.option("--format <format>", `Output format (${OUTPUT_FORMATS.join(", ")}; default: default).`)
	.example("Check specific files", "bun run scripts/check-mutable-collections.ts scripts/utilities")
	.example("Check a whole project", "bun run scripts/check-mutable-collections.ts --project scripts/tsconfig.json")
	.example("JSON output", "bun run scripts/check-mutable-collections.ts --format json scripts")
	.action(async (options, ...paths): Promise<void> => {
		if (options.format !== undefined && !isOutputFormat(options.format)) {
			throw new ValidationError(
				`Unknown format "${options.format}". Expected one of: ${OUTPUT_FORMATS.join(", ")}.`,
			);
		}

		const startedAt = performance.now();
		const format = options.format ?? "default";
		const files = paths.length === 0 ? undefined : await collectTargetFilesAsync(paths);
		const result = await checkMutableCollectionsAsync({ files, project: options.project });
		const findings = result.findings;
		const sourceFiles = [...new Set(findings.map((finding) => finding.file))];
		const sourceEntries = await Promise.all(
			sourceFiles.map(async (file) => [file, await readFile(file, "utf8").catch(() => "")] as const),
		);
		const sources = format === "default" ? new Map(sourceEntries) : new Map<string, string>();

		stdout.write(
			formatFindings(findings, format, sources, {
				cwd: cwd(),
				durationSeconds: (performance.now() - startedAt) / 1000,
				fileCount: result.filesChecked,
			}),
		);

		if (findings.length > 0) {
			exit(1);
		}
	});

await parseScriptArgumentsAsync(command);
