import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { checkAliasedImportsAsync } from "./check-aliased-imports";

const TSCONFIG = `{
	"compilerOptions": {
		"allowImportingTsExtensions": true,
		"lib": ["ESNext"],
		"module": "ESNext",
		"moduleResolution": "bundler",
		"noEmit": true,
		"paths": {
			"$script-classes/*": ["./classes/*"],
			"$script-utilities/*": ["./utilities/*"]
		},
		"strict": true,
		"target": "ESNext"
	},
	"include": ["**/*.ts"]
}`;

const FILES = {
	"classes/thing.ts": 'export const thing = "thing";\n',
	"entry.ts": `import { helper } from "./utilities/helper.ts";
import type { TypesOnly } from "./utilities/types-only";
import { thing } from "./classes/thing.ts";
import { sibling } from "./sibling.ts";
import { helper as aliased } from "$script-utilities/helper";
import { helper as aliasedWithExtension } from "$script-utilities/helper.ts";
import { readFileSync } from "node:fs";
import "./utilities/side-effect.ts";

export { helper as reExported } from "./utilities/helper.ts";

export type { TypesOnly };

export const values: ReadonlyArray<unknown> = [helper, thing, sibling, aliased, aliasedWithExtension, readFileSync];

export function loadHelper(): Promise<unknown> {
	return import("./utilities/helper.ts");
}
`,
	"sibling.ts": 'export const sibling = "sibling";\n',
	"utilities/cross.ts": 'import { thing } from "../classes/thing";\n\nexport const cross = thing;\n',
	"utilities/helper.ts": 'export const helper = "helper";\n',
	"utilities/rule-relations/run.ts":
		'import type { RelationTypes } from "./types";\nimport { helper } from "../helper";\n\nexport type { RelationTypes };\nexport const run = helper;\n',
	"utilities/rule-relations/types.ts": "export interface RelationTypes {\n\treadonly helper: string;\n}\n",
	"utilities/side-effect.ts": "export {};\n",
	"utilities/types-only.ts": "export interface TypesOnly {\n\treadonly x: string;\n}\n",
};

type OnTestFinished = (cleanup: () => Promise<void>) => void;

interface Fixture {
	readonly directory: string;
	readonly project: string;
}

async function createFixtureAsync(
	files: Readonly<Record<string, string>>,
	tsconfig: string,
	onTestFinished: OnTestFinished,
): Promise<Fixture> {
	const directory = await mkdtemp(nodePath.join(tmpdir(), "small-rules-aliased-imports-"));

	onTestFinished(async () => rm(directory, { force: true, recursive: true }));

	await Promise.all(
		Object.entries(files).map(async ([path, contents]) => {
			const destination = nodePath.join(directory, path);

			await mkdir(nodePath.dirname(destination), { recursive: true });

			await writeFile(destination, contents, "utf8");
		}),
	);

	const project = nodePath.join(directory, "tsconfig.json");

	await writeFile(project, `${tsconfig}\n`, "utf8");

	return { directory, project };
}

describe("check-aliased-imports", () => {
	it("should report relative imports into aliased directories and aliased imports with a source extension", async ({
		expect,
		onTestFinished,
	}) => {
		expect.assertions(3);

		const fixture = await createFixtureAsync(FILES, TSCONFIG, onTestFinished);

		const findings = await checkAliasedImportsAsync({ project: fixture.project });

		expect(findings.map(({ specifier, suggestion }) => `${specifier} -> ${suggestion}`)).toStrictEqual([
			"./utilities/helper.ts -> $script-utilities/helper",
			"./utilities/types-only -> $script-utilities/types-only",
			"./classes/thing.ts -> $script-classes/thing",
			"$script-utilities/helper.ts -> $script-utilities/helper",
			"./utilities/side-effect.ts -> $script-utilities/side-effect",
			"./utilities/helper.ts -> $script-utilities/helper",
			"./utilities/helper.ts -> $script-utilities/helper",
			"../classes/thing -> $script-classes/thing",
		]);

		expect(findings[0]).toStrictEqual(
			expect.objectContaining({
				column: 24,
				line: 1,
				message: 'Use "$script-utilities/helper" instead of "./utilities/helper.ts".',
			}),
		);

		expect(findings.map(({ message }) => message)).toContain(
			'Use "$script-classes/thing" instead of "../classes/thing".',
		);
	});

	it("should report nothing for alias imports and sibling imports inside the same aliased directory", async ({
		expect,
		onTestFinished,
	}) => {
		expect.assertions(1);

		const fixture = await createFixtureAsync(
			{
				...FILES,
				"clean.ts":
					'import { helper } from "$script-utilities/helper";\nimport { sibling } from "./sibling";\n\nexport const clean = [helper, sibling];\n',
			},
			TSCONFIG,
			onTestFinished,
		);

		const findings = await checkAliasedImportsAsync({
			files: [
				nodePath.join(fixture.directory, "clean.ts"),
				nodePath.join(fixture.directory, "utilities/rule-relations/run.ts"),
			],
			project: fixture.project,
		});

		expect(findings).toStrictEqual([]);
	});

	it("should expand a solution-style tsconfig through its project references", async ({ expect, onTestFinished }) => {
		expect.assertions(1);

		const fixture = await createFixtureAsync(
			{
				"sub/entry.ts": 'import { helper } from "./utilities/helper.ts";\n\nexport const entry = helper;\n',
				"sub/tsconfig.json": TSCONFIG,
				"sub/utilities/helper.ts": 'export const helper = "helper";\n',
			},
			'{\n\t"files": [],\n\t"references": [{ "path": "./sub/tsconfig.json" }]\n}',
			onTestFinished,
		);

		const findings = await checkAliasedImportsAsync({ project: fixture.project });

		expect(findings.map(({ specifier, suggestion }) => `${specifier} -> ${suggestion}`)).toStrictEqual([
			"./utilities/helper.ts -> $script-utilities/helper",
		]);
	});
});
