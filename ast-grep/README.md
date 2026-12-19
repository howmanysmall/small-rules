# ast-grep rules

Structural searches for TypeScript patterns that plain grep matches unreliably.

`sgconfig.yaml` at the repo root points at `ast-grep/rules`, so ast-grep finds the rules from any directory in the repo.

## Rules

- `mutable-array`: an annotated parameter or local `Array<T>` is never mutated. Use `ReadonlyArray<T>` instead.
- `mutable-set`: an annotated parameter or local `Set<T>` is never mutated. Use `ReadonlySet<T>` instead.
- `mutable-map`: an annotated parameter or local `Map<K, V>` is never mutated. Use `ReadonlyMap<K, V>` instead.
- `tinyexec-import-exec`: an import pulls `x` from `tinyexec`. It should import `exec` instead. `x` is an unreadable alias.
- `redundant-readonly-properties`: a `*Properties` type marks a property `readonly` while the type is also wrapped in `Readonly<T>`. Drop the redundant modifier.

The rules only report annotated parameters and local variables that are never mutated. Return types are left alone because callers may mutate the returned collection.

## Running

```sh
node --run ast-grep                      # whole repo
node --run ast-grep -- apps/voice/src    # one directory
ast-grep scan $(git diff --name-only)    # files you changed
```

Add `--json` for machine output:

```sh
ast-grep scan --json | jq -r '.[] | "\(.file):\(.range.start.line + 1) \(.message)"'
```

## Adding a rule

Copy a file in `rules/`, change the `id`, the `regex` on the `name` field, and the `message`. You don't need to register it anywhere else.
