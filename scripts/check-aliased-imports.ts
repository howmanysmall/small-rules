#!/usr/bin/env bun

import nodePath from "node:path";
import { cwd } from "node:process";
import { fileURLToPath } from "node:url";

import { createScriptCommand, parseScriptArgumentsAsync } from "$script-functions/create-script-command";
import { checkAliasedImportsAsync } from "$script-utilities/check-aliased-imports";
import { collectTargetFilesAsync, exitWhenFindings } from "$script-utilities/collect-target-files";

import type { AliasedImportFinding } from "$script-utilities/check-aliased-imports";

const { command, log } = createScriptCommand(
	"1.0.0",
	"Reports relative imports into tsconfig-aliased directories (such as $script-utilities) and aliased imports with a source extension; those should use the alias without the extension.",
);

const DEFAULT_PROJECT = fileURLToPath(new URL("tsconfig.json", import.meta.url));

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

		exitWhenFindings(findings);
	});

await parseScriptArgumentsAsync(command);
