#!/usr/bin/env bun

import { readFile } from "node:fs/promises";
import { cwd, stdout } from "node:process";
import { ValidationError } from "@cliffy/command";

import { createScriptCommand, parseScriptArgumentsAsync } from "$script-functions/create-script-command";
import { checkMutableCollectionsAsync } from "$script-utilities/check-mutable-collections";
import { formatFindings, isOutputFormat, OUTPUT_FORMATS } from "$script-utilities/check-mutable-collections-formats";
import { collectTargetFilesAsync, exitWhenFindings } from "$script-utilities/collect-target-files";

const { command } = createScriptCommand(
	"1.0.0",
	"Reports parameters and locals typed as mutable Array, Set, or Map that are never mutated or escape to mutable-typed code; those should be ReadonlyArray, ReadonlySet, or ReadonlyMap.",
);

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
		const { findings } = result;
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

		exitWhenFindings(findings);
	});

await parseScriptArgumentsAsync(command);
