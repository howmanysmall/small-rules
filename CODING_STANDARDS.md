# Coding Standards

## Types

Never cast. Types flow from their source: `createRule` infers a rule's option type from its `schema`, and the node guards in `@small-rules/oxlint-utilities` narrow ESTree nodes.

## Tests First

Red first: write the failing test, make it green, then refactor. Coverage is 100% (`vitest.config.ts` sets the threshold). A coverage pragma (`/* v8 ignore */`) marks a dead branch; design the branch away. `GLOSSARY.md` defines both terms.

## Gates

A change is done when all three pass on every file you touched:

| Gate                                           | Command                    |
| ---------------------------------------------- | -------------------------- |
| Lint (oxlint via `isentinel-lint`, then Biome) | `nr lint:agent [files...]` |
| Unit tests with coverage                       | `nr test:agent`            |
| Type check (`tsrs`)                            | `nr type-check:agent`      |

Use the `:agent` variants; they emit compact output. `nr format` (Biome, then oxfmt) fixes a formatting failure. Run one test file with `nr test:agent -- src/rules/roblox/no-print.test.ts`, or a name pattern with `nr test:agent -t "no-print"`.

## Hot Paths

Before editing anything under `src/rules/` or `src/utilities/`, read [`docs/hot-path-conventions.md`](docs/hot-path-conventions.md): hoist allocations out of visitors and traverse with a worklist.

## Test Conventions

A test sits next to the file it covers: a rule's test is `src/rules/<category>/<rule>.test.ts`, and a script's is beside it in `scripts/`. Import a runner (`js`, `jsx`, `ts`, or `tsx`) from `@small-rules/rule-harness/rule-testers`; options and settings are plain JSON. A test that needs a real temporary directory or a long timeout is an integration test: name it `*.integration.test.ts` so the unit-test rules stay out of its way.

```ts
import { describe } from "vitest";
import { js } from "@small-rules/rule-harness/rule-testers";

import rule from "$oxc-rules/roblox/no-print";

describe("no-print", () => {
	js.run("no-print", rule, {
		invalid: [{ code: "print('Hello');", errors: [{ messageId: "noPrint" }] }],
		valid: ["Log.info('Hello');"],
	});
});
```

Every case runs twice. The first run is in the harness. The second goes through Oxlint's own `RuleTester` (`oxlint/plugins-dev`), which shares the parser, scope analysis, and fix application of the `oxlint` binary, and it shows up as `<rule> (oxlint parity)`. A case that passes in the harness and fails there usually means the rule gives a different result in production: fix the rule or the case.

The `RuleTester` is close to the binary and is not the binary. It knows only the ECMAScript built-ins, so a case that reads another global declares it: `globals: { console: "readonly" }`. It does not parse JSX in a `.js` file, which the binary does. `harnessOnly: "<reason>"` on a case skips its second run and is for a `RuleTester` limit of that kind. The reason states the limit, and a new case does not get one to hide a failure. A documented case carries neither field, because the docs extractor rejects them.

Documented examples (`documentation: { id, title }` on a case) are automatically formatted with `oxfmt` by the documentation pipeline before rendering (`documentation: { id, preserveFormatting: true, title }` opts out for layout-sensitive examples), and `documentation/src/data/rule/rule-examples.test.ts` enforces both formatting and Oxlint semantic preservation.

A new fixable rule needs a program generator in `src/properties/fixable-cases-*.ts`; `src/properties/fixes-settle.test.ts` fails until it has one. Property tests take their run count from `PROPERTY_RUNS` in `@small-rules/rule-harness` so the weekly deep run can raise it.

## Beyond the Rule

- **Docs site**: when adding or removing a rule, update `documentation/src/data/rule/rule-manifest.ts` and run `cd documentation && pnpm exec vitest run src`. Derive category counts in docs tests from the manifest so the next rule lands without touching them.
- **Dependencies**: add with `pnpm add` (`-D` for dev); versions resolve through the catalogs in `pnpm-workspace.yaml`.
- **Vendored code**: before copying third-party code into the repo, read [`docs/vendoring.md`](docs/vendoring.md).
