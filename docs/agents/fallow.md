# Fallow

Fallow is the changed-code quality gate (dead code, duplication, health) and the tracing tool to run before deleting, moving, or auditing code. `fallow.toml` holds its entry points, ignores, rule severities, thresholds, and the audit gate setting.

## Local Gate

Before any `git commit` or `git push`, run `fallow audit --format json --quiet --explain --gate-marker agent`. If the verdict is `fail`, fix the reported findings before retrying. Treat JSON runtime errors like `{ "error": true, ... }` as non-blocking.

The audit gates on `new-only`: only findings introduced by the current changeset affect the verdict. Inherited findings on touched files are reported under `attribution` with `introduced: false` and do not block.

In Claude Code, `.claude/hooks/fallow-gate.sh` runs this audit on every `git commit` and `git push` and blocks a `fail` verdict or any introduced clone group (audit caps duplication at `warn`). The hk pre-push hook runs `mise run fallow:audit-hk` as well. Any other agent runs the command itself and treats `attribution.duplication_introduced > 0` as a block.

Duplication is gated against `fallow-baselines/dupes.json`: a clone group missing from it fails pre-push. The baseline is shrink-only. After removing a clone, run `fallow baselines prune`, and never re-save the baseline to admit a new clone. Reuse the existing helper instead.

## Type-aware analysis

Type-aware analysis is enabled in `fallow.toml` (`typeAware.enabled`, `require = "complete"`) and covers 11 projects: the four `packages/*` utilities, `src`, `test`, and the five `tools/*` packages. `documentation/tsconfig.json` is omitted while TypeScript 7.0 rejects it with TS2321 in `rule-examples.test.ts`. `scripts/tsconfig.json`, `tsconfig.node.json`, `turbo/generators/tsconfig.json`, and `packages/ts-reset/tsconfig.json` are omitted because fallow finds no package API entry point for them — `scripts` and the generators declare none in `package.json`, `tsconfig.node` is the root config rather than a package, and ts-reset exports only a `.d.ts` — so type-coupling reports them as `no-api-entry-point` omissions, comes back partial, and fails `require = "complete"` on a bare `fallow health`. Syntactic dead-code analysis still covers the omitted projects. The companion is `fallow-type-aware`, pinned to the same catalog version as `fallow`. `mise.toml` sets `FALLOW_TYPE_AWARE_BIN` because the pnpm global virtual store stops fallow's npm launcher from discovering the companion in another install tree; CI uses the per-project store and discovers it on its own.

## Task Map

| When you are about to...                                          | Run                                                                                    |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| delete an "unused" export or file                                 | `fallow dead-code --trace <file>:<export>`                                             |
| prove a TypeScript symbol's exact consumers before refactoring    | `fallow dead-code --type-aware --symbol-impact <file>:<export-or-class.method>`        |
| find how one module reaches another                               | `fallow trace --path <from> <to>`                                                      |
| delete an "unused" dependency                                     | `fallow dead-code --trace-dependency <name>`                                           |
| find every unused file, export, type, or dependency               | `nr fallow:dead-code`                                                                  |
| find duplicated and structurally-similar code                     | `nr fallow:dupes`                                                                      |
| commit or open a PR                                               | `fallow audit --base <ref>` (`nr fallow:audit`)                                        |
| read a diff before approving it                                   | `fallow review --base <ref> --brief` (orientation only, never gates)                   |
| prioritize refactoring                                            | `fallow health --hotspots --targets` (`nr fallow:health`)                              |
| ask who owns code                                                 | `fallow health --ownership`                                                            |
| check untested-but-reachable code                                 | `fallow health --coverage-gaps`                                                        |
| consolidate duplication                                           | `fallow dupes --trace dup:<fingerprint>`                                               |
| find feature flags                                                | `fallow flags`                                                                         |
| check which architecture rules apply to a file before changing it | `fallow guard <files>`                                                                 |
| surface security candidates                                       | `fallow security`                                                                      |
| understand a finding                                              | `fallow explain <issue-type>`                                                          |
| scope a monorepo                                                  | `--workspace <glob>` / `--changed-workspaces <ref>` (global flags, prefix any command) |
