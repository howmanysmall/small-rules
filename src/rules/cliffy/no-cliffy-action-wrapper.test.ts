import { describe } from "vitest";
import { ts } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/cliffy/no-cliffy-action-wrapper";

const IMPORT_COMMAND = 'import { Command } from "@cliffy/command";';
const DECLARE_RUN = "function run(...values) {}";

const FORWARDING_HANDLERS: ReadonlyArray<string> = [
	"(flags) => run(flags)",
	"async (flags) => run(flags)",
	"async (flags) => await run(flags)",
	"(flags) => void run(flags)",
	"(flags) => { run(flags); }",
	"async (flags) => { await run(flags); }",
	"(flags) => { return run(flags); }",
	"async (flags) => { return await run(flags); }",
	"(flags) => { void run(flags); }",
	"function (flags) { run(flags); }",
	"() => run()",
	"(flags, search) => run(search, flags)",
	"(flags, ...models) => run(models, flags)",
	"(flags, ...models) => run(flags, ...models)",
	"({ json, refresh }, search) => run(search, { json, refresh })",
	"({ json: asJson }) => run(asJson)",
	"({ json = false }) => run(json)",
	"({ json, ...others }) => run(json, others)",
	"(flags = {}) => run(flags)",
	"(flags, [, second]) => run(flags, second)",
	"(flags) => run(flags.json, flags.limit)",
	"(flags) => run(flags?.json)",
	"(flags) => run({ ...flags, json: flags.json })",
	"(flags, search) => run([flags, search])",
	"(flags, search) => run([flags, ...search])",
	"(flags) => run(flags as Flags)",
	"(flags) => run(flags!)",
];

function createProgram(handler: string): string {
	return [IMPORT_COMMAND, DECLARE_RUN, `new Command().action(${handler});`].join("\n");
}

describe("no-cliffy-action-wrapper", () => {
	ts.run("no-cliffy-action-wrapper", rule, {
		invalid: [
			{
				code: [
					'import { createBaseCommand } from "@bin/cli/base-command";',
					"",
					"async function runGetAsync(references, { json, refresh }) {",
					"\tconst models = await loadModelsAsync(references, refresh);",
					"\tprintModels(models, json);",
					"}",
					"",
					'export const getCommand = createBaseCommand("get", undefined, "Get models.")',
					'\t.arguments("<model...:model>")',
					"\t.action(async (flags, ...models) => {",
					"\t\tawait runGetAsync(models, flags);",
					"\t});",
				].join("\n"),
				errors: [{ data: { name: "runGetAsync" }, line: 10, messageId: "actionWrapper" }],
				documentation: { id: "fail", title: "A handler that only forwards to a function" },
			},
			...FORWARDING_HANDLERS.map((handler) => ({
				code: createProgram(handler),
				errors: [{ data: { name: "run" }, messageId: "actionWrapper" as const }],
			})),

			{
				code: [
					IMPORT_COMMAND,
					"const run = (flags) => {};",
					"new Command().action((flags) => run(flags));",
				].join("\n"),
				errors: [{ messageId: "actionWrapper" }],
			},

			{
				code: [
					IMPORT_COMMAND,
					'import { run } from "./run";',
					"new Command().action((flags) => run(flags));",
				].join("\n"),
				errors: [{ messageId: "actionWrapper" }],
			},

			{
				code: [
					IMPORT_COMMAND,
					DECLARE_RUN,
					"new Command()",
					'\t.option("--json", "Print JSON.")',
					'\t.command("list", "List things.")',
					"\t.action((flags) => run(flags));",
				].join("\n"),
				errors: [{ line: 6, messageId: "actionWrapper" }],
			},
			{
				code: [
					DECLARE_RUN,
					'createBaseCommand("list", undefined, "List things.").action((flags, search) => run(flags, search));',
				].join("\n"),
				errors: [{ messageId: "actionWrapper" }],
			},
			{
				code: [DECLARE_RUN, 'makeCommand("list").action((flags) => run(flags));'].join("\n"),
				options: [{ factories: ["makeCommand"] }],
				errors: [{ messageId: "actionWrapper" }],
			},

			{
				code: [
					IMPORT_COMMAND,
					DECLARE_RUN,
					"const command = new Command();",
					"const alias = command;",
					"alias.action((flags) => run(flags));",
				].join("\n"),
				errors: [{ messageId: "actionWrapper" }],
			},
		],
		valid: [
			{
				code: [
					'import { createBaseCommand } from "@bin/cli/base-command";',
					"",
					'export const getCommand = createBaseCommand("get", undefined, "Get models.")',
					'\t.arguments("<model...:model>")',
					"\t.action(async ({ json, refresh }, ...references) => {",
					"\t\tconst models = await loadModelsAsync(references, refresh);",
					"\t\tprintModels(models, json);",
					"\t});",
				].join("\n"),
				documentation: { id: "pass", title: "The implementation lives in the handler" },
			},

			createProgram('async (flags) => { const { load } = await import("./load"); await load(flags); }'),

			createProgram("run"),
			createProgram("() => {}"),
			createProgram("() => 1"),
			createProgram("() => { return; }"),
			createProgram("(flags) => { flags; }"),
			createProgram("(flags) => { if (flags.json) run(flags); }"),

			createProgram("(options) => console.log(options)"),
			createProgram("function () { this.showHelp(); }"),
			createProgram("(flags) => getRun()(flags)"),

			createProgram("() => run(0)"),
			createProgram('(flags) => run(flags, "list")'),
			createProgram("(flags) => run(flags, config)"),
			createProgram("(flags) => run(config.json)"),
			createProgram("(flags) => run(flags[key])"),
			createProgram("(flags) => run({ [key]: flags })"),
			createProgram("(flags) => run({ json() {} })"),
			createProgram("(flags) => run([, flags])"),
			createProgram("(flags) => run?.(flags)"),

			createProgram("(flags) => print(flags)"),
			createProgram("({ run }) => run()"),
			[IMPORT_COMMAND, "function configure(run) {", "\tnew Command().action((flags) => run(flags));", "}"].join(
				"\n",
			),

			[DECLARE_RUN, "program.action((flags) => run(flags));"].join("\n"),
			['import { Command } from "commander";', DECLARE_RUN, "new Command().action((flags) => run(flags));"].join(
				"\n",
			),
			[DECLARE_RUN, "this.action((flags) => run(flags));"].join("\n"),
			{
				code: [DECLARE_RUN, 'createBaseCommand("list").action((flags) => run(flags));'].join("\n"),
				options: [{ factories: [] }],
			},

			[IMPORT_COMMAND, "new Command().action();"].join("\n"),
			[IMPORT_COMMAND, "new Command().action(...handlers);"].join("\n"),
			[IMPORT_COMMAND, DECLARE_RUN, "new Command().name((flags) => run(flags));"].join("\n"),
		],
	});
});
