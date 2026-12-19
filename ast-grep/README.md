# Ast-grep rules

Structural searches for TypeScript patterns that plain grep misses.

`sgconfig.yaml` at the repo root points at `ast-grep/rules`, so ast-grep finds the rules from any directory in the repo.

## Rules

- `tinyexec-import-exec`: this import pulls `x` from `tinyexec`. Import `exec` instead. `x` is an unreadable alias.
- `redundant-readonly-properties`: a `*Properties` type marks a property `readonly` while the type also wraps it in `Readonly<T>`. Drop the redundant modifier.

## Mutable collections check

The old `mutable-array`, `mutable-set`, and `mutable-map` ast-grep rules matched the _written_ type name and searched the enclosing scope for mutating calls by variable name. Ast-grep has no type information. Those rules missed `T[]` spellings, type aliases, and inferred declarations. They also matched user types that shadow `Set`. Shadowing or aliases could fool them.

[`scripts/check-mutable-collections.ts`](../scripts/check-mutable-collections.ts) replaces them. It drives the `tsrs` checker, `tsrs/async`, and reports an annotated parameter or local variable when:

- Its _resolved_ type is the standard library's mutable `Array`, `Set`, or `Map`. Tuples and user types named `Set` don't count.
- Every checker-resolved reference to it only reads it. That rules out `push`/`add`/`set`/`sort`, index writes, and `length` writes.
- Every reference stays out of code that expects a mutable collection. That rules out mutable-typed arguments, return values, alias bindings, and stored values.

Readonly parameters, unsafe escapes, and declarations in body-less signatures aren't reported. Body-less signatures include `declare` functions, overloads, and interfaces. The check skips exported locals, since their other references may live in files the check can't see, and it doesn't inspect class properties.

```sh
# whole project from the nearest tsconfig.json
bun run scripts/check-mutable-collections.ts
# one directory
bun run scripts/check-mutable-collections.ts src/rules
bun run scripts/check-mutable-collections.ts \
  --project scripts/tsconfig.json scripts/utilities
```

The default output groups findings by file in Oxlint's diagnostic style. It shows the source line with the offending name underlined. Pass `--format` for `agent`, `checkstyle`, `default`, `github`, `gitlab`, `json`, `junit`, `sarif`, `stylish`, or `unix` output. The check exits with code 1 when it finds a problem. A solution-style `tsconfig.json` has only `references` and no files. The check expands it to its referenced projects.

## Aliased imports check

[`scripts/check-aliased-imports.ts`](../scripts/check-aliased-imports.ts) reports module specifiers that bypass a tsconfig `paths` alias. It loads a project through `tsrs/async`. The project's wildcard aliases come from its parsed options: `$script-utilities/*` maps to `scripts/utilities/`. The check reports a specifier in two cases:

- The specifier starts with `./` or `../`. The path it points to is inside an aliased directory, while the importing file is outside that directory.
- The specifier uses an alias and ends in `.ts`, `.tsx`, or another source extension.

Each finding prints the replacement: `Use "$script-utilities/check-mutable-collections" instead of "./utilities/check-mutable-collections.ts".`

Imports inside the same aliased directory stay relative. `scripts/utilities/rule-relations/run.ts` importing `./types` passes, as does a bare package import. Resolution is lexical rather than the checker's module resolution. It joins the specifier path onto the importer's directory, so an extensionless specifier that points at an `index` file reports its written path.

```sh
bun run scripts/check-aliased-imports.ts
bun run scripts/check-aliased-imports.ts scripts/check-licenses.ts
bun run scripts/check-aliased-imports.ts \
  --project scripts/tsconfig.json scripts/utilities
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
ast-grep scan --json \
  | jq -r '.[] | "\(.file):\(.range.start.line + 1) \(.message)"'
```

## Adding a rule

Copy a file in `rules/`, change the `id`, the `regex` on the `name` field, and the `message`. You don't need to register it anywhere else.
