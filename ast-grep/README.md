# ast-grep rules

Structural searches for TypeScript patterns that plain grep matches unreliably.

`sgconfig.yaml` at the repo root points at `ast-grep/rules`, so ast-grep finds the rules from any directory in the repo.

## Rules

- `tinyexec-import-exec`: an import pulls `x` from `tinyexec`. It should import `exec` instead. `x` is an unreadable alias.
- `redundant-readonly-properties`: a `*Properties` type marks a property `readonly` while the type is also wrapped in `Readonly<T>`. Drop the redundant modifier.

## Mutable collections (tsrs)

The old `mutable-array`, `mutable-set`, and `mutable-map` ast-grep rules matched the _written_ type name and searched the enclosing scope for mutating calls by variable name. Ast-grep has no type information. Those rules missed `T[]` spellings, type aliases, and inferred declarations. They also matched user types that shadow `Set`, and shadowing or aliases could fool them.

[`scripts/check-mutable-collections.ts`](../scripts/check-mutable-collections.ts) replaces them. It drives the `tsrs` checker (`tsrs/async`) and reports an annotated parameter or local variable when:

- its _resolved_ type is the standard library's mutable `Array`, `Set`, or `Map` (tuples and user types named `Set` do not count) and
- no checker-resolved reference to it mutates it (no `push`/`add`/`set`/`sort`, index writes, or `length` writes) and no reference escapes to code expecting a mutable collection. That includes mutable-typed arguments and return values, plus alias bindings and stored values.

Readonly parameters, unsafe escapes, and declarations in body-less signatures (`declare` functions, overloads, interfaces) are not reported. Exported locals are skipped because their other references may live in files this check does not see. Class properties are not checked.

```sh
bun run scripts/check-mutable-collections.ts            # whole project from the nearest tsconfig.json
bun run scripts/check-mutable-collections.ts src/rules  # one directory
bun run scripts/check-mutable-collections.ts --project scripts/tsconfig.json scripts/utilities
```

The default output groups findings by file in Oxlint's diagnostic style, with the source line and the offending name underlined. Pass `--format` for `agent`, `checkstyle`, `default`, `github`, `gitlab`, `json`, `junit`, `sarif`, `stylish`, or `unix` output. The exit code is 1 when anything is reported. A solution-style `tsconfig.json` (one with only `references` and no files) is expanded to its referenced projects.

## Aliased imports (tsrs)

[`scripts/check-aliased-imports.ts`](../scripts/check-aliased-imports.ts) reports module specifiers that bypass a tsconfig `paths` alias. It loads a project through `tsrs/async`. The project's wildcard aliases come from its parsed options: `$script-utilities/*` maps to `scripts/utilities/`. The check reports a specifier in two cases:

- The specifier starts with `./` or `../`, the path it points to is inside an aliased directory, and the importing file is outside that directory.
- The specifier uses an alias and ends in `.ts`, `.tsx`, or another source extension.

Each finding prints the replacement: `Use "$script-utilities/check-mutable-collections" instead of "./utilities/check-mutable-collections.ts".`

Imports inside the same aliased directory stay relative. `scripts/utilities/rule-relations/run.ts` importing `./types` passes, as does a bare package import. Resolution is lexical: the specifier path joined onto the importer's directory. It's not the checker's module resolution, so the finding for an extensionless specifier that points at an `index` file uses its written path.

```sh
bun run scripts/check-aliased-imports.ts
bun run scripts/check-aliased-imports.ts scripts/check-licenses.ts
bun run scripts/check-aliased-imports.ts --project scripts/tsconfig.json scripts/utilities
```

The exit code is 1 when the check finds anything. A solution-style `tsconfig.json` expands through its project references, as with the mutable-collections check.

## Running ast-grep

```sh
ast-grep scan                    # whole repo
ast-grep scan apps/voice/src     # one directory
ast-grep scan $(git diff --name-only)    # files you changed
```

Add `--json` for machine output:

```sh
ast-grep scan --json | jq -r '.[] | "\(.file):\(.range.start.line + 1) \(.message)"'
```

## Adding a rule

Copy a file in `rules/`, change the `id`, the `regex` on the `name` field, and the `message`. You don't need to register it anywhere else.
