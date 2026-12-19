# ast-grep rules

Structural searches for TypeScript patterns that plain grep matches unreliably.

`sgconfig.yaml` at the repo root points at `ast-grep/rules`, so ast-grep finds the rules from any directory in the repo.

## Rules

- `tinyexec-import-exec`: an import pulls `x` from `tinyexec`. It should import `exec` instead. `x` is an unreadable alias.
- `redundant-readonly-properties`: a `*Properties` type marks a property `readonly` while the type is also wrapped in `Readonly<T>`. Drop the redundant modifier.

## Mutable collections (tsrs)

The old `mutable-array`, `mutable-set`, and `mutable-map` ast-grep rules matched the _written_ type name and searched the enclosing scope for mutating calls by variable name. Ast-grep has no type information, so those rules missed `T[]` spellings, type aliases, and inferred declarations, matched user types that shadow `Set`, and could be fooled by shadowing and aliases.

[`scripts/check-mutable-collections.ts`](../scripts/check-mutable-collections.ts) replaces them. It drives the `tsrs` checker (`tsrs/sync`) and reports a parameter or local variable when:

- its _resolved_ type is the standard library's mutable `Array`, `Set`, or `Map` (tuples and user types named `Set` do not count), and
- no checker-resolved reference to it mutates it — no `push`/`add`/`set`/`sort`/index or `length` writes — and no reference escapes to code expecting a mutable collection: an argument typed mutable, a return, an alias, or a stored value.

Readonly parameters, unsafe escapes, and declarations in body-less signatures (`declare` functions, overloads, interfaces) are not reported. Exported locals are skipped because their other references may live in files this check does not see. Class properties are not checked.

Run it with Node (the `tsrs` sync API needs Node's spawn pipes; Bun's are shaped differently):

```sh
node scripts/check-mutable-collections.ts            # whole project from the nearest tsconfig.json
node scripts/check-mutable-collections.ts src/rules  # one directory
node scripts/check-mutable-collections.ts --project scripts/tsconfig.json scripts/utilities
```

Each finding prints as `file:line:column Prefer \`ReadonlyArray\` over \`Array\`.`(or the`Set`/`Map`wording), and the exit code is 1 when anything is reported. A solution-style`tsconfig.json`(one with only`references` and no files) is expanded to its referenced projects.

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
