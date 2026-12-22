All notable changes to `@pobammer-ts/small-rules` are documented here.

## [Unreleased]

### Added

- **prefer-idiv:** Support reciprocal multiplication in prefer-idiv rule
- **require-named-effect-functions:** Add sloptor support

### Fixed

- **prefer-pascal-case-enums:** Skip non-ascii identifiers
- **no-dead-store:** Prevent false positive for post-switch reads
- **no-dead-store:** Handle control-transfer statements in if consequents

### Changed

- **ban-instances:** Improve the code
- **rules:** Extract scope traversal and path merging logic
- Replace named node:path imports with default
- Use default import for node:path
- **no-dead-store:** Remove cast and collapse loop
- **tests:** Use namespaced node:path imports

### Documentation

- **changelog:** Regenerate all release notes

### Continuous Integration

- **release:** Use OpenRouter for communique

### Build

- **deps:** Bump @biomejs/biome to 2.5.7
- **deps:** Update yuku dependencies to 0.8.3

### Maintenance

- **deps:** Bump pnpm to 11.19.0 and update dependencies
- **tooling:** Exclude CLI scripts from linting and formatting
- **config:** Update LLM system prompt and model settings in communique
- Update local plugin
- Remove oxlint json config
- Rebuild
- Add oxlint configuration file
- **oxlint:** Enable array constructor lint rules

## [3.14.0] - 2026-12-22

## Changed
- **no-array-constructor-elements**: Annotated empty arrays such as `const short: Array<string> = [];` now report and autofix to `new Array<T>()`. Set `requireNewArrayForAnnotatedEmptyArray: false` to keep them. ([#139](https://github.com/howmanysmall/small-rules/pull/139))

## [3.13.2] - 2026-11-27

## Fixed
- Fixed `no-dead-store`, `no-recursive` and other rules to restore lost reports and withhold unsafe autofixes ([#132](https://github.com/howmanysmall/small-rules/pull/132)).
- `no-print` and `no-warn` no longer treat a type or interface with the same name as a shadowing binding ([#132](https://github.com/howmanysmall/small-rules/pull/132)).
- `prefer-singular-enums` reports `DBS`, `IDS`, `IPS`, `UIS`, and `VMS` with a trailing `S` as plurals ([#132](https://github.com/howmanysmall/small-rules/pull/132)).

## Changed
- `no-dead-store` reports a fall-through overwrite only when no case on the way jumps out ([#132](https://github.com/howmanysmall/small-rules/pull/132)).
- `no-recursive` reports every function in a call cycle, including cycles reached through finished functions ([#132](https://github.com/howmanysmall/small-rules/pull/132)).
- `no-trivial-assertions` reports deep comparisons of a fresh value with a primitive constant ([#132](https://github.com/howmanysmall/small-rules/pull/132)).

## [3.13.1] - 2026-11-27

## Fixed
- **use-exhaustive-dependencies**: `useEffectEvent` and `React.useEffectEvent` results are treated as stable and no longer required in effect dependency arrays. ([#125](https://github.com/howmanysmall/small-rules/pull/125))

## [3.13.0] - 2026-11-18

This release removes false positives and unsafe autofixes across general, react, roblox, english, and naming rules, and adds the `ignoreDefaultParameters` option to `no-identity-map`. A few rules now report code they previously passed, including `no-recursive` for mutual recursion through `this`.

## 🚀 Added
- **no-identity-map**: Adds the `ignoreDefaultParameters` option (default `false`), which stops `scores.map((score = 0) => score)` from reporting when set to `true`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)

## 🐞 Fixed
- **array-type-generic**: Array types with a comment inside the brackets are reported without a fix, so `type Held = readonly (string /* c */)[];` keeps its comment. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **curly**: The autofix places braces correctly on a `do` body whose first word contains `do`, such as `do done = tick();`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **directive-disable-enable-pair**: A trailing comma in the rule list no longer counts as an extra rule, so `/* eslint-disable no-console, */` with a matching `/* eslint-enable no-console */` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **directive-no-restricted-disable**: A trailing comma in a disable list no longer fails on the empty rule ID, so `/* eslint-disable no-console, */` reports `no-console` when that rule is restricted. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **isolated-functions**: Namespace-qualified type names such as `NS.Item` and `typeof outer.size` count as type positions, so `(value: NS.Item): number => value.size` is no longer reported as capturing an outer variable. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-array-constructor-elements**: A comma expression passed as an element stays parenthesized, so `new Array(256, (first, second))` becomes `[256, (first, second)]` instead of splitting into extra elements. - by @howmanysmall in [#120](https://github.com/howmanysmall/small-rules/pull/120)
- **no-array-constructor-index-assignment**: A write that reads the array itself, such as `values[0] = values.length`, is reported without a fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-error**: A local `error` function, parameter, or import no longer counts as the global, so `function error(message) { return message; } error('message');` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-increment-decrement**: The autofix keeps the parentheses around a type-wrapped operand, so `(count as number)++` becomes `(count as number) += 1`. Previously the fix dropped them, producing code that does not parse. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-print**: A local `print` binding no longer counts as the global, so `function run(print) { print('message'); }` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-recursive**: Same-named methods in different classes no longer cross-report, and a bare call to an imported or parameter binding does not count as recursion, so `export class Logger { log(message) { log(message); } }` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-recursive**: Cycle detection is iterative, so call graphs with thousands of functions no longer overflow the stack. A cycle through 5,001 functions reports every function on it. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-shape-in-symbol-names**: Shorthand properties and unrenamed import specifiers are reported once instead of twice at the same span, so `import { shapeOf } from "lib";` produces one diagnostic. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-trivial-assertions**: A deep comparison with a fresh value on one side is no longer reported, so `assert.deepStrictEqual(load(), []);` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-unused-imports**: An unused import that the scope lookup cannot see, such as one inside a `declare module` block, is still reported but no longer deleted by the fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-useless-constants**: Inlining wraps a non-atomic initializer in parentheses when a neighboring operator could bind to it, so `const A = 1 + 2;` used in `A * 3` becomes `(1 + 2) * 3`. A read is not inlined past a call, so `const VALUE = obj.x; const total = mutate(obj) + VALUE;` is reported without a fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-useless-default**: An instance passed to another call before its default assignment is no longer reported, so `register(c); c.MinSize = new Vector2();` is valid. Removing `label.Text = ""` is reported without a fix, because a new `TextLabel` starts with `"Label"`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-useless-empty-string-comparison**: Optional chains such as `a?.b !== ''` are reported with no suggestion, since rewriting them to `.length` would change a nullish result. A comment inside the comparison also withholds the fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-warn**: A local `warn` binding no longer counts as the global, so `function run(warn) { warn('message'); }` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-idiv**: A comment inside the call withholds the fix, and a comma divisor keeps its parentheses, so `math.floor(a / (b, c))` becomes `a.idiv((b, c))`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-math-min-max**: A comment inside the ternary withholds the fix, so `height > 50 /* cap */ ? height : 50` is reported without a fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-membership-filter-in-jecs**: A comment between the query arguments withholds the fix, since rewriting them would delete it. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-optional-parameter**: The fix keeps the parentheses around a function-type union member, so `callback: (() => void) | string | undefined` becomes `callback?: (() => void) | string`. A comment inside the parenthesized type withholds the fix. - by @howmanysmall in [#120](https://github.com/howmanysmall/small-rules/pull/120)
- **prefer-sequence-overloads**: Arguments that can differ between evaluations, such as `math.random()` or `index++`, are reported without a fix, so `new NumberSequence(math.random(), math.random())` is not rewritten. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-single-world-query-in-jecs**: A `get` declaration with a type annotation is reported without a merge fix, since the merged declaration would drop the annotation. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-ternary-conditional-rendering**: A pair whose branches are separated by text, or by comments the fix would drop, is reported without a fix, such as `{isOn && <b>on</b>} {!isOn && <i>off</i>}`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prevent-abbreviations**: A rename that would capture an existing name, such as `msg` to `message` where `message` is already read, is reported without a fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **react-hooks-strict-return**: A `return` inside a callback in a hook is no longer counted toward the hook's return-value limit, so `items.forEach((item) => { return [item, 1, 2, 3, 4]; })` inside `useItems` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-paired-calls**: A `return` or `throw` inside a `try` is no longer reported when its `finally` calls the closer, so `try { return compute(); } finally { debug.profileend(); }` is valid. A closer that only appears in a callback in the `finally` does not count. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-paired-calls**: Grouped `case` labels such as `case 1:` and `case 2:` now form one branch, so the closer in their shared body pairs the opener. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-safety-comment-for-type-assertion**: An `oxlint-disable` block that is still open at an assertion counts as its justification, so `const legacy = raw as Foo;` inside an open `typescript/no-unsafe-type-assertion` block is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-throw-error-capture**: A `throw` with a comment inside it is reported without a fix, since rebuilding the statement would drop the comment. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **starts-with-verb**: Leading `_` and `$` are skipped when reading the first word, so `function _getValue(): number` is valid and `function _userProfile()` reports prefix `user` instead of `_user`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **use-exhaustive-dependencies**: A comment inside the dependency array withholds the fix and its suggestions, so `[a /* first */]` is reported without a fix. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **use-hook-at-top-level**: Hooks in the left side of `??` or `&&`, the test of an `if` or ternary, and a `switch` discriminant always run, so `const theme = useContext(ThemeContext) ?? "light";` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)

## 🔧 Changed
- **ban-types**: Now reports banned utility types in `extends` and `implements` clauses and in namespace-qualified names, such as `interface Narrow extends Omit<Base, "b"> {}` and `Utility.Partial<User>`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **isolated-functions**: Accepts `"readable"` as an `overrideGlobals` value, treated as `"readonly"`. - by @howmanysmall in [#120](https://github.com/howmanysmall/small-rules/pull/120)
- **no-async-constructor**: A promise stored in a local variable is reported only when nothing reads that variable afterward, so `let pending = this.load(); pending = undefined;` is reported and `const pending = this.load(); this.ready = pending;` is valid. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-async-in-system**: A `system` value that is a `const` arrow or a function declaration is now checked, so a yielding call such as `Players.GetFriendsAsync(userId)` inside `run` reports when `{ system: run }` is typed as `System`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-dead-store**: A write in one `switch` case counts as read by a later case only when control falls through, so `case 1: label = "one"; break; case 2: return label;` is reported. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-ianitor-success-access**: Results are tracked per declared variable, so a `result` that only reads `.success` is reported even when another function reuses the name. Previously a reused name could hide the report. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-instance-methods-without-this**: `this` inside a nested `function` or class body no longer counts as using the instance, so a method whose only `this` is inside `function inner(this: unknown) {}` is reported. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-pass-data-to-parent**: A `useReducer` result is reported as fetched data under a renamed import such as `useReducer as useLocal` or as `React.useReducer(...)`. A `useState` imported from another package is reported too. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **no-recursive**: A `this.method()` call to a method declared later in the same class now counts, so `class Walker { first() { this.second(); } second() { this.first(); } }` reports both calls. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-class-properties**: In `always` mode, a constructor assignment of a literal-only call or member such as `this.foo = [10, 20][1]` is reported. `this.count += 1` is not, because a compound assignment reads the old value. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **prefer-singular-enums**: `OS`, `GPS`, and all-caps words such as `STATUS` no longer report, while a plural acronym such as `UserIDs` now does. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-react-display-names**: A `memo` or `createContext` value exported through an alias, such as `export const Alias = Inner;`, now must set a `displayName`. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)
- **require-safety-comment-for-type-assertion**: A `// SAFETY:` comment above a class or function no longer covers assertions nested in its blocks, and a comment trailing the previous statement no longer covers the next line. - by @howmanysmall in [#121](https://github.com/howmanysmall/small-rules/pull/121)

**Full Changelog**: https://github.com/howmanysmall/small-rules/compare/v3.12.2...v3.13.0

## [3.12.2] - 2026-11-18

## Changed
- No user-facing changes.

## [3.12.1] - 2026-11-15

## Fixed
- **require-paired-calls**: Reports an unpaired opener written with a unicode escape, such as `debug.profile\u0062egin("task");`. Previously it went unreported. ([#118](https://github.com/howmanysmall/small-rules/pull/118))

## Changed
- **no-dead-store**: Reports a value overwritten before it is read in a module-level block, such as the initializer in `{ let attempt = first(); attempt = second(); publish(attempt); }`. Previously these block scopes were skipped. ([#118](https://github.com/howmanysmall/small-rules/pull/118))

## [3.12.0] - 2026-11-09

## Changed
- **require-safety-comment-for-type-assertion**: Accepts a described `oxlint-disable-next-line` for `typescript/no-unsafe-enum-assignment` as justification for a type assertion. New `suppressionRules` option sets which rule IDs count and replaces the default pair. Previously only `typescript/no-unsafe-type-assertion` counted. [#117](https://github.com/howmanysmall/small-rules/pull/117)

## [3.11.0] - 2026-11-02

## Added
- `no-cliffy-action-wrapper`: reports a Cliffy `.action` handler whose only statement passes its parameters to a named function. ([#113](https://github.com/howmanysmall/small-rules/pull/113))
- `no-multiple-cliffy-commands`: reports each Cliffy command after the first in a file. ([#113](https://github.com/howmanysmall/small-rules/pull/113))

## [3.10.0] - 2026-10-29

## Added
- **no-inline-signature-types**: New naming rule that reports object type literals in parameter and return type annotations and asks for a named interface. Options: `functions`, `position`, and `returnTypes`. [#106](https://github.com/howmanysmall/small-rules/pull/106)

## [3.9.0] - 2026-10-25

## Added
- **no-nested-hook-calls**: New React rule that reports a hook call nested inside another hook call's arguments, such as `useAttribute(useCharacter(), "Health")`. Assign the inner result to a `const` first. [#105](https://github.com/howmanysmall/small-rules/pull/105)

## [3.8.0] - 2026-10-24

## Added
- New rules: `curly`, `no-jsx-spread-child`, `no-real-temporary-directory`, `no-runtime-in-type-files`, `no-test-timeout`, and `require-tsx-for-hooks` ([#102](https://github.com/howmanysmall/small-rules/pull/102)).
- `require-readable-spacing` accepts `break` and `continue` as `overrides` statement kinds ([#102](https://github.com/howmanysmall/small-rules/pull/102)).

## [3.7.0] - 2026-10-22

## Added
- New `require-readable-spacing` rule that requires blank lines between statements, with per-requirement switches, `allow*` relaxations, and an `overrides` option. [#99](https://github.com/howmanysmall/small-rules/pull/99)

## [3.6.1] - 2026-10-20

## Changed
- No user-facing changes.

## [3.6.0] - 2026-10-18

## Changed
- **prefer-optional-parameter**: The rule no longer reports `undefined` unions on destructured parameters with a body, parameters followed by a required parameter, or accessor setters, including in `declare` and `abstract` classes. - by @howmanysmall in [#95](https://github.com/howmanysmall/small-rules/pull/95)

## [3.5.0] - 2026-10-18

## Added
- Add `prefer-optional-parameter` to report `undefined` in parameter unions and offer an optional-parameter fix [#93](https://github.com/howmanysmall/small-rules/pull/93).

## Fixed
- Stop `starts-with-verb` and `require-async-suffix` from reporting names dictated by externally imported types [#92](https://github.com/howmanysmall/small-rules/pull/92).

## [3.4.0] - 2026-10-15

## Added
- Add **no-reduce-accumulator-copy** to flag copying reducer accumulators each iteration [#86](https://github.com/howmanysmall/small-rules/pull/86).
- Add **no-useless-empty-string-comparison**, with suggestions for strict comparisons and diagnostics for loose comparisons [#88](https://github.com/howmanysmall/small-rules/pull/88).

## Fixed
- **starts-with-verb** no longer reports callback property names nested inside externally constrained objects [#87](https://github.com/howmanysmall/small-rules/pull/87).

## [3.3.3] - 2026-10-12

## Fixed
- **require-safety-comment-for-type-assertion**: A described `oxlint-disable-next-line typescript/no-unsafe-type-assertion` immediately before `as` now counts as justification, including when the comment is inside the asserted expression [#85](https://github.com/howmanysmall/small-rules/pull/85).

## [3.3.2] - 2026-10-07

## Fixed
- **starts-with-verb**: Named function expressions with non-verb names now report a diagnostic. [#82](https://github.com/howmanysmall/small-rules/pull/82)

## [3.3.1] - 2026-10-07

## Fixed
- Fixed plugin installation by bundling the private workspace utility instead of declaring it as a runtime dependency - [#79](https://github.com/howmanysmall/small-rules/pull/79)

## [3.3.0] - 2026-10-07

## Added
- Add the recommended `starts-with-verb` rule for function and method names [#73](https://github.com/howmanysmall/small-rules/pull/73).

## Fixed
- Fix `no-async-in-system` detection of quoted `system` properties and make `prefer-single-world-query-in-jecs` respect Jecs's four-component limit [740a2](https://github.com/howmanysmall/small-rules/commit/740a2b923f80320006a6d2f9e3430cd1c5658c91) [b8f9b](https://github.com/howmanysmall/small-rules/commit/b8f9b9ba16cc93c9e88f2731d8103adfd1fdfe5f).
- Make `no-identity-map` remove chained identity maps in one fix, `require-throw-error-capture` use distinct names for same-block fixes, and `prevent-abbreviations` avoid invalid strict-mode names [55850](https://github.com/howmanysmall/small-rules/commit/55850db59971a70935c357a6025706ea551d3edb) [87209c](https://github.com/howmanysmall/small-rules/commit/87209cf) [63be6](https://github.com/howmanysmall/small-rules/commit/63be6f53557b115be8f942ff2eb15e7d270e1f5f).

## [3.2.0] - 2026-10-03

## Changed
- No user-facing changes.

## [3.1.0] - 2026-09-22

## Added
- Added `no-discarded-rejection`, `no-has-before-remove-in-jecs`, `prefer-membership-filter-in-jecs`, and `prefer-native-collection-copy`, plus the renamed `prefer-single-world-query-in-jecs` rule ([#66](https://github.com/howmanysmall/small-rules/pull/66)).

## Fixed
- Updated `require-safety-comment-for-type-assertion` for `oxlint-tsgolint` 7.0.2002 assertion diagnostic ranges ([#64](https://github.com/howmanysmall/small-rules/pull/64)).

## Breaking Changes
- Renamed `prefer-single-world-query` to `prefer-single-world-query-in-jecs`; update rule configuration references ([#66](https://github.com/howmanysmall/small-rules/pull/66)).

## [3.0.2] - 2026-09-17

## 🐞 Fixed

- **require-safety-comment-for-type-assertion**: Accepts a safety comment on the enclosing control-flow statement for assertions in unbraced `if`, loop, label, and `with` bodies [#62](https://github.com/howmanysmall/small-rules/pull/62).
- **directive-require-description**: Ignores line comments with non-string values instead of throwing while inspecting directives [#62](https://github.com/howmanysmall/small-rules/pull/62).

## [3.0.1] - 2026-09-13

## 🐞 Fixed

- **no-known-value-widening**: Stops reporting known arguments passed to local type-guard functions, including literals, aliases, assertions, and typed return values - by @howmanysmall in [#61](https://github.com/howmanysmall/small-rules/pull/61)

## [3.0.0] - 2026-09-13

## ⚠️ Breaking Changes
- Node.js 20 is no longer supported; Node.js `>=22.12.0` is required - by @howmanysmall in [#60](https://github.com/howmanysmall/small-rules/pull/60)

## 🐞 Fixed
- **no-runtime-typeof**: Allows `typeof value === "undefined"` existence probes without reporting them - by @howmanysmall in [#60](https://github.com/howmanysmall/small-rules/pull/60)
- **no-shape-in-symbol-names**: Stops reporting external member properties such as `nodePart.Shape`, JSX member properties, and TypeScript qualified names - by @howmanysmall [<samp>(f5be6)</samp>](https://github.com/howmanysmall/small-rules/commit/f5be69ceb353cd2b648a1f282cca4677e14867fc)

## 🔧 Changed
- **no-known-value-widening**, **no-object-parameters**, **no-unknown-parameters**, and **no-unknown-returns**: Expand type and alias resolution, so more broad contracts and unknown boundaries are reported - by @howmanysmall in [#60](https://github.com/howmanysmall/small-rules/pull/60)

## [2.19.1] - 2026-09-08

## Fixed

- Fixed package installation by bundling the private `@small-rules/arktype-utilities` package instead of publishing it as a runtime dependency - by @howmanysmall in [#58](https://github.com/howmanysmall/small-rules/pull/58)

## [2.19.0] - 2026-09-07

## Fixed

- **prefer-expect-assertions**: Checks the callback in test calls with trailing timeout arguments, including `it("works", () => {}, 500)` ([43a6a57](https://github.com/howmanysmall/small-rules/commit/43a6a577784368a1225ff1d06c6415e4eeaafeb0)).
- **prefer-context-stack**, **prefer-local-portal-component**, and **prefer-padding-components**: Local component discovery ignores build output and `.gitignore` paths and no longer fails linting when directories disappear or cannot be read ([#56](https://github.com/howmanysmall/small-rules/pull/56)).

## Changed

- **no-useless-default**: Refreshes Roblox instance defaults, adding supported defaults for classes such as `Accessory`, `Atmosphere`, `Clouds`, `InputActionLabel`, `TextChannelWindow`, and `ViewportCamera`, while removing `PluginAction` and `RenderingTest` metadata ([db68291](https://github.com/howmanysmall/small-rules/commit/db68291f712511292e109e00b229880e4e4bc87f)).
- **no-async-in-system**: Refreshes the Roblox yielding-member metadata used to identify calls that yield in synchronous systems ([4a6357](https://github.com/howmanysmall/small-rules/commit/4a6357ddb7e4b6cd4787066d57172a827d43dcf)).

## [2.18.0] - 2026-08-31

## 🔧 Changed

- **no-chained-type-assertions**: Add `allowedTargets` to exempt configured identifier targets from a single `as unknown`, `as any`, or `as never` bridge, while continuing to report unlisted targets and longer assertion chains - by @howmanysmall in [#52](https://github.com/howmanysmall/small-rules/pull/52)

## [2.17.0] - 2026-08-30

## Added
- **no-unsupported-syntax** reports five syntax forms that roblox-ts cannot compile to Luau, with per-check boolean options, in [#51](https://github.com/howmanysmall/small-rules/pull/51).

## Changed
- **no-useless-use-memo** now exports the `DependencyMode` type at the package root, in [d82f9](https://github.com/howmanysmall/small-rules/commit/d82f95edbf60645a53596a5118e1b119f6a24f82).

## [2.16.1] - 2026-08-28

## Added
- Added 15 anti-slop rules covering broad or unsafe TypeScript contracts, reflective access, module mocking, chained assertions, conditional empty-object spreads, and assertion safety, [#44](https://github.com/howmanysmall/small-rules/pull/44).

## Fixed
- Fixed `prefer-hoisted-jsx-elements` coverage for static JSX nested in object properties and array elements, [#43](https://github.com/howmanysmall/small-rules/pull/43).
- Fixed `prevent-abbreviations` ownership detection through local aliases, unions, indexed accesses, and interfaces extending external types, [#46](https://github.com/howmanysmall/small-rules/pull/46).
- Fixed directive comment handling when a parsed comment has no string value, [#47](https://github.com/howmanysmall/small-rules/pull/47).

## [2.16.0] - 2026-08-24

## Added
- Add 15 anti-slop rules covering unsafe assertions, broad or unknown types, reflective access, module mocking, and shape-based naming ([#44](https://github.com/howmanysmall/small-rules/pull/44)).

## Fixed
- Extend `prefer-hoisted-jsx-elements` to JSX nested in object and array initializers ([#43](https://github.com/howmanysmall/small-rules/pull/43)).
- Resolve external ownership through local type aliases and inherited interfaces in `prevent-abbreviations` ([#46](https://github.com/howmanysmall/small-rules/pull/46)).
- Ignore directive comments with missing values instead of crashing ([#47](https://github.com/howmanysmall/small-rules/pull/47)).

## [2.15.0] - 2026-08-12

## Added
- Add nine React effect anti-pattern rules for derived state, chained updates, prop-driven resets, event handlers, external-store subscriptions, parent notifications, and mount-time state initialization [#40](https://github.com/howmanysmall/small-rules/pull/40).

## Changed
- Update `require-named-effect-functions` autofixes to remove an unreferenced, non-exported, uncommented function declaration after inlining it [#40](https://github.com/howmanysmall/small-rules/pull/40).

## [2.14.0] - 2026-08-05

## Added
- **prefer-idiv** now reports and autofixes reciprocal multiplication such as `math.floor(x * 0.5)` to `x.idiv(2)` in [#38](https://github.com/howmanysmall/small-rules/pull/38).
- **require-named-effect-functions** adds `sloptor` support and the opt-in `inlineFunctionDeclarations` fixer in [#38](https://github.com/howmanysmall/small-rules/pull/38).

## Fixed
- **no-dead-store** no longer reports stores incorrectly across control-transfer branches or post-switch reads in [#37](https://github.com/howmanysmall/small-rules/pull/37) and [db5a3](https://github.com/howmanysmall/small-rules/commit/db5a36cfc698b6b9fa4443287ab7bef06e9da0c3).
- **prefer-pascal-case-enums** skips non-ASCII enum identifiers in [ecd7b](https://github.com/howmanysmall/small-rules/commit/ecd7bd9d7d134b9ce447061a493ccf6d2eeb1118).

## [v2.12.0] - 2026-07-31

### Added

- **release:** Replace changelogithub with communique for release notes

### Fixed

- **no-dead-store:** Handle compound assignments properly
- **no-dead-store:** Handle reads before writes inside loop steps
- **no-dead-store:** Correctly detect loop-crossing reads for variables
- **no-instance-methods-without-this:** Skip methods without bodies
- **require-async-suffix:** Ignore overridden async members

### Changed

- **vitest:** Remove vite-tsconfig-paths in favor of native support
- **no-dead-store:** Extract observation check logic

### Documentation

- **agents:** Update release workflow documentation with communique

### Build

- **deps:** Add build type to commitlint type-enum configuration
- **workspace:** Add scripts package to monorepo workspace

### Tests

- **no-dead-store:** Use template literals in test case definitions

### Continuous Integration

- **release:** Verify release note generators in workflow

### Maintenance

- **deps:** Update dependencies
- Add communique and git-cliff to toolchain
- **deps:** Update dependencies and add arkenv to catalogs
- **deps:** Update dependencies and configuration rules
- **deps:** Prune unused dependencies and update configuration
- **deps:** Remove unused dependencies from pnpm lockfile
- **changelog:** Add git-cliff and communique configuration files
- **release:** Switch changelog generator to git-cliff
- **changelog:** Update changelog configuration and integration
- **release:** Remove obsolete changelog component
- **release:** Fix trailing newline in changelog footer template

## [v2.11.0] - 2026-07-29

### Added

- **utilities:** Add createRule helper for automated doc urls
- **docs:** Support inline markdown in sidebar titles and page headers
- **scripts:** Commit dupes-viewer html (oops!)
- **opencode:** Add plugin to block npx commands for existing scripts

### Fixed

- **docs:** Remove CNAME file to avoid Worker proxy conflict
- **sidebar:** Update mobile menu footer import path
- **knip:** Add dupes-viewer.ts as entry point
- Resolve root object for nested member and qualified names

### Changed

- **rules:** Migrate rule definitions to createRule utility
- Use InferContextFromRule utility for lint rule contexts
- **rules:** Appease linting
- **utilities:** Combine early return conditions
- **docs:** Extract rule entry lookup logic
- **docs:** Update return type and variable names in getRuleEntry
- **dedupe:** Use Context type for rule context parameter
- **rules:** Consolidate resolved function type definitions
- **no-useless-default:** Kill duplicate type
- **no-useless-default:** Abstract vector component extraction logic
- **rules:** Extract function to shared react-utilities
- **rules:** Simplify promise delay await check in no-task-wait
- **no-render-helper-functions:** Support nested return statements

### Documentation

- Update documentation site URL to custom domain
- **naming:** Format rule titles with inline code and proper casing
- **react:** Format rule titles with proper casing and inline code
- **roblox:** Add code formatting to rule titles
- **rules:** Use inline code formatting in rule titles
- **ban-react-fc:** Add documentation url to rule metadata
- **rules:** Add documentation URLs to rule metadata definitions
- **naming:** Update markdown titles to use proper casing
- **rules:** Update title of no-color3-constructor rule page
- **react:** Remove backticks from require-react-component-keys title
- **readme:** Enhance documentation with badges and cleaner layout
- **documentation:** Wrap rationale slot in section with heading
- **documentation:** Add rationale for no-increment-decrement rule
- **roblox:** Add rationale documentation for no-table-create-map rule
- **roblox:** Add rationale and update title for prefer-math-min-max
- **roblox:** Simplify no-async-in-system rationale
- **rules:** Add rationale for no-recursive lint rule
- **rules:** Expand explanation for no-recursive rule rationale
- **general:** Update rationale for this rule
- **roblox:** Add rationale documentation for ban-instances rule
- **roblox:** Add rationale for no-array-constructor-index-assignment
- Add rationale documentation for no-array-constructor-elements
- **roblox:** Add rationale for no-array-size-assignment rule
- **roblox:** Add rationale documentation for no-color3-constructor rule
- **roblox:** Add rationale for no-events-in-events-callback rule
- Add rationale documentation for no-instance-methods-without-this
- **roblox:** Add rationale for no-native-properties-spread rule
- **rule:** Add rationale for no-redundant-aspect-ratio-constraint
- **roblox:** Add rationale for prefer-sequence-overloads rule
- **roblox:** Add rationale for prefer-modding-inspect rule
- **roblox:** Add custom rationale for no-print rule
- Rewrite documentation prose to be more natural and direct
- **roblox:** Add rationale documentation for no-task-wait rule
- **roblox:** Update rationale for no-task-wait rule documentation
- **roblox:** Add rationale documentation for no-warn rule
- **roblox:** Add rationale and auto-fix details for prefer-idiv rule
- **roblox:** Add rationale for no-useless-default rule
- **roblox:** Add rationale for prefer-single-world-query rule
- **roblox:** Add documentation for prefer-udim2-shorthand rule
- **rule:** Add rationale documentation

### Build

- **deps:** Update development and linting dependencies
- **deps:** Migrate dependencies to explicit pnpm catalogs
- **deps:** Remove @astrojs/language-server from dependencies

### Tests

- **documentation:** Add missing component to boundary tests
- **docs:** Update working directory match count in workflow tests
- **documentation:** Update expected curated rationale rule pages

### Continuous Integration

- **workflows:** Add oxfmt check, docs type checking, and security job
- Specify workflow directory for zizmor scanner
- **workflow:** Disable mise github attestations in ci
- **workflow:** Remove obsolete github attestations configuration

### Style

- **linter:** Relax strictness for sort-imports and typescript checks
- Sort import declarations alphabetically
- **plugin:** Inline single-statement conditional in block-npx-scripts

### Maintenance

- **mise:** Add deploy-docs task to trigger documentation workflow
- **mise:** Remove unused ref argument from deploy-docs task
- **config:** Update token context limits for gpt-5.6 models
- **deps:** Update pnpm-workspace.yaml package extensions
- **config:** Update ignore patterns for codegraph directory
- **config:** Remove opencode-wakatime plugin
- **editor:** Configure astro-language-server in zed settings
- **zed:** Configure biome formatter for astro files
- **deps:** Add @astrojs/check to documentation
- **deps:** Configure astro peer dependencies
- **tooling:** Add duplicates viewer script and mise task
- Update html
- Hate
- **package:** Remove private flag from package configuration
- **repo:** Update documentation homepage url in package.json
- **scripts:** Simplify command execution in dupes-viewer script
- Disable fatal provenance api failures in mise configuration
- **deps:** Add @pnpm/pacquet dependency to pnpm configuration
- **zed:** Remove custom astro-language-server lsp configuration
- **mise:** Add backtickify task for documentation markdown files
- **deps:** Remove @astrojs/language-server from catalog
- **ci:** Run check task twice in ci pipeline
- **config:** Add opencode workspace configuration to knip
- **ci:** Remove duplicate check task from CI workflow
- **hooks:** Update pre-push hook to run check task

## [v2.10.0] - 2026-07-28

### Added

- **docs:** Add JSON syntax highlighting to rule option defaults
- **documentation:** Add syntax highlighting to rule option types

### Fixed

- **rules:** Ignore component definition files in lint rules
- **no-render-helper-functions:** Allow render helpers in jsx attributes

### Performance

- **prevent-abbreviations:** Cache hot-path lookups

### Changed

- **prefer-context-stack:** Simplify early returns and checks

### Style

- **docs:** Replace default themes with custom shiki themes

### Maintenance

- **zed:** Update pkl language server name in settings
- **docs:** Update accent colors and logo to cyan palette

## [v2.9.0] - 2026-07-27

### Added

- **lsps:** Add howmanysmall-lsps plugin and language servers
- **skills:** Add codebase-design, domain-modeling, ubiquitous-language
- **rules:** Add no-dead-store and no-floating-point-equality rules
- **lint:** Add no-variadic-spread rule and fix AST walk recursion
- **rules:** Add rules for compound words, isolated functions, and more

### Changed

- **react-hook-utilities:** Use worklist for AST traversal
- **lint:** Remove variadic spreads from source
- **rules:** Optimize capture lookup to return single match

### Documentation

- Add project context and traversal architecture ADR
- **guidelines:** Add performance guidelines for AST visitors
- Add documentation pages for general and naming rules
- **agents:** Require dynamic docs catalog counts when adding rules

### Tests

- **docs:** Enforce multi-line formatting for documented examples
- **docs:** Update naming category count after new compound-words rule
- **docs:** Derive rule-index category counts from the catalog

### Continuous Integration

- **deps:** Update github actions versions

### Maintenance

- **knip:** Add language-server to ignored dependencies
- **deps:** Update nub version to 0.6.0
- **lsp:** Add LSP server configurations
- Rebuild rules

## [v2.8.0] - 2026-07-26

### Added

- **no-async-in-system:** Detect yielding calls properly
- Replace oxc-parser with yuku-parser 0.6.1
- **opencode:** Add gpt-5.6 model limits
- **docs:** Add package-manager-tabs component and revamp rule examples
- **package-manager-tabs:** Add run command presets
- **hooks:** Add PostToolUse hook to lint changed files
- **hk:** Add betterleaks, sherif, pinact, vale hooks; bump to 1.51.0
- **docs:** Replace rule-options table with interactive React component
- **rule-options-table:** Extract option components into separate files
- **docs:** Replace logo and favicon with new brand assets
- **docs:** Add semantic rule relation data
- **docs:** Establish documentation data contracts
- **docs:** Derive rule facts and examples from source
- **docs:** Add generated rule indexes
- **docs:** Publish committed release notes
- **docs:** Enforce documentation completion gate for new rules
- **ci:** Parameterize mise tools in setup action
- **codex:** Add small-rules environment configuration
- **documentation:** Reactify custom site components
- **docs:** Add manual documentation deployment
- **codex:** Add post-tool-use hook for lint and test on patch
- **hooks:** Add shfmt check and fix support for shell files
- **no-render-helper-functions:** Allow functions as call arguments
- **small-rules:** Add no-filter-map-chain rule
- **rules:** Add direct React hook import rule
- **react:** Add prefer-direct-hook-imports rule
- **deps:** Integrate react-doctor and enable react compiler

### Fixed

- **docs:** Improve contextual menu and table layout for docs site
- **styles:** Constrain right sidebar width on wide screens
- **docs:** Improve documentation accessibility
- **docs:** Normalize rationale markup
- **ci:** Run playwright install in docs package scope
- **prevent-abbreviations:** Skip checks for externally controlled props
- **require-async-suffix:** Skip check for ts satisfies expressions

### Changed

- Migrate from oxc-parser to yuku-parser
- **knip:** Enable workspace mode and clean up unused code
- **pre-commit:** Extract reusable file selector lists
- **rule-options:** Simplify json value validation
- **docs:** Rebuild rule pages from source facts
- **documentation:** Remove unused types and exports

### Documentation

- Add documentation for two new rules

### Build

- **tools:** Add new tool entries
- **config:** Remove gitleaks tool from hooks and lock files
- **mise:** Replace nr commands with node --run
- **deps:** Update project dependencies

### Tests

- **no-async-in-system:** Add missing branch coverage for edge cases
- **no-render-helper-functions:** Catch helper assignments
- **documentation:** Update expected rule count to 92
- **docs:** Dynamic rule counts in tests and update pre-push hooks

### Continuous Integration

- **github-actions:** Bump action versions to latest patches
- **ci:** Trigger docs deployment from release workflow
- **react-doctor:** Add automated code health scanning

### Style

- Disable import/unambiguous rule for type declaration files
- Update bracket formatting and remove unused CSS grid rule
- **rules:** Simplify conditional formatting

### Maintenance

- **codex:** Update model and multi-agent config
- **hk:** Remove astro from oxfmt-js and biome hooks
- **biome:** Enable all linter domains and adjust rules
- Update tool versions in mise.lock
- **hk:** Disable js on oxfmt
- **plugin:** Rebuild rules
- **scripts:** Add format-lint-relevant and test-relevant scripts
- **hooks:** Remove legacy hook scripts and config
- **vitest:** Block documentation as coverage
- **oxlint:** Add react and vitest rules for docs
- **hk:** Replace `nr` with `node --run` in hook commands
- **docs:** Validate and deploy documentation
- **oxlint:** Set standard environment
- Rebuild
- **hooks:** Prepend gh auth token to zizmor execution commands
- Remove useless slop test
- **deps:** Downgrade hk tool version to 1.52.0
- **deps:** Downgrade hk to 1.50.0

## [v2.7.0] - 2026-07-13

### Added

- **default-properties:** Add compact default properties generator
- **ci:** Split checks and gate release on ci

## [v2.6.0] - 2026-07-13

### Added

- **no-async-in-system:** Restrict rule to Roblox-derived async calls
- **no-async-in-system:** Expand Roblox async detection
- **rules:** Generate Roblox yielding catalog

### Changed

- **script:** Fetch roblox api dump from raw github

### Maintenance

- **lint:** Trim oxlint rule set
- **package-json:** Format generated roblox members file

## [v2.5.2] - 2026-07-12

### Continuous Integration

- **release:** Skip git checks when publishing to npm

## [v2.5.1] - 2026-07-12

### Tests

- **release-workflow:** Verify pnpm publish and catalog resolution
- **release-workflow:** Replace named path import with default import

### Continuous Integration

- **release:** Switch publish command from npm to pnpm
- **workflows:** Expand glob pattern in CI trigger paths

### Maintenance

- **deps:** Add confbox to test catalog and pin zx version
- Sort keys and properties across config and source files

## [v2.5.0] - 2026-07-12

### Added

- **zed:** Configure biome and oxfmt to use node run
- **rules:** Add no-async-in-system rule
- **scripts:** Replace bun with zx+nub for json linting

### Changed

- **deps:** Switch to pnpm catalogs

### Continuous Integration

- Replace aube with pnpm and remove aube tooling
- Consolidate ci workflow jobs into a single matrix job
- Replace `nr` with `node --run` in CI workflow
- **workflows:** Extract setup and install steps into composite actions
- Extract reusable checks workflow and simplify ci pipelines

### Maintenance

- **deps:** Switch from aube to pnpm as package manager
- Replace nr with node for build scripts
- Update dev dependencies
- Appease linting
- Regenerate default properties
- **scripts:** Migrate tooling to nub
- **stryker:** Ignore generated directories
- **knip:** Fix pre-push hook issues
- **deps:** Replace `@antfu/ni` npm dep with mise-managed `ni`
- Replace `aube` with `node --run` in tool commands
- Remove package-manager-detector dependency and its patch
- **knip:** Simplify entry glob with wildcard pattern

## [v2.4.1] - 2026-07-07

### Added

- **no-restricted-property-assignment:** Test allowFiles match basename

### Fixed

- **rules:** Match allowFiles against relative paths

## [v2.4.0] - 2026-07-07

### Added

- **no-restricted-property-assignment:** Add glob support
- **rule:** Precompile property restrictions

### Changed

- **rules:** Use shared function and global call helpers

### Maintenance

- Use catalog versioning for deps

## [v2.3.0] - 2026-06-30

### Added

- **rule:** Add allowFiles option minimatch dep

### Changed

- **lint:** Replace manual type guards with ArkType

### Maintenance

- **deps:** Update picomatch to 4.0.4

## [v2.2.1] - 2026-06-30

### Continuous Integration

- Upgrade actions to v5 and tweak release build

## [v2.2.0] - 2026-06-30

### Added

- **mcp:** Add astro-docs remote entry to mcp config
- **codex:** Add MCP server config
- Upgrade Vite to v8 and add new lint rules
- **test:** Switch to custom RuleTester
- **rules:** Add no-restricted-property-assignment rule

### Fixed

- **rule:** Exclude property from name extraction

### Changed

- **rules:** Infer rule contexts automatically
- Simplify autofix option checks
- **rules:** Use createOnce for single-pass rules
- Simplify number extraction JSX checks
- Move shared AST helpers to oxc-utilities
- **no-native-properties-spread:** Use scope check
- **rule-harness:** Use HarnessError
- **rule-harness:** Drop unused helpers

### Documentation

- **skills:** Add similarity-ts docs

### Maintenance

- **deps:** Bump dependencies
- Update lint config and downgrade commitlint deps
- **rules:** Add v8 ignore comments
- **warp:** Add MCP server configuration
- Migrate to pnpm and update CI workflows
- **deps:** Bump deps and update lint rules
- **deps:** Bump oxlint plugin utilities
- Relax biome rule settings
- Rebuild local rule
- **deps:** Prune unused eslint packages
- **deps:** Bump oxfmt, oxlint, skills

## [v2.1.0] - 2026-06-23

### Added

- **no-commented-code:** Add maxLines option
- Add tsgo disable script and JSONC utilities
- **scripts:** Add docs tasks and tsgo dry run
- Documentation site start
- **hooks:** Add .astro and .mdx support to lint/format hooks
- **docs:** Add rule options docs, config aliases
- **rules:** Add class method support, path option
- **rules:** Add except option to require-async-suffix rule
- **scripts:** Add Bun JSON lint script
- **vite:** Add tsconfig paths plugin
- **config:** Enable browser env for documentation linting
- **docs:** Add satteri optional peers types
- **no-array-size-assignment:** Add environment option
- **rules:** Add no-array-constructor-index-assignment rule
- Add no-recursive rule
- Maximize test coverage

### Fixed

- **require-throw-error-capture:** Consider catch parameter
- **test:** Update messageId in no-underscore-react-properties tests
- **rules:** Skip imported type member names in abbreviations checks
- **prevent-abbreviations:** Skip imported members
- **ci:** Pin native TypeScript preview

### Other

- **rules:** Use isNumberRaw for number checks
- **hooks:** Remove redundant 'mise x' prefixes from hook commands

### Changed

- **rules:** Simplify type scoring
- **rules:** Simplify element type extraction
- **rules:** Combine Ianitor validator checks
- Simplify getNestedTypeAnnotation
- **rules:** Simplify ianitor rule
- **type-utilities:** Add isStringRaw helper
- **tests:** Simplify ignore pattern in prevent-abbreviations test
- **rules:** Refactor env option schema to use shared config
- **utilities:** Extract isAllowAutofixOption to option-utilities
- **no-recursive:** Use Color enum

### Documentation

- **quick-start:** Add package manager tabs
- Refresh hero splash and homepage stats
- **roblox:** Fix title casing for prefer-idiv rule
- **docs:** Update site colors and hide table of contents
- Update documentation for v3.0 release
- **styles:** Fix css
- Improve rule documentation and schema descriptions
- Style rule options table with BEM classes and column widths
- **agents:** Update plugin description and require TDD
- **agents:** Update command list in AGENTS.md

### Style

- **package:** Reorder exports fields in package.json

### Maintenance

- Update the local plugin and configuration
- **config:** Update configuration
- **biome:** Exclude all package.json files
- **scripts:** Use concise reporter for lint:agent biome check
- Update dependencies and ignore aube-lock.yaml
- **oxfmt:** Collapse multiline JSON options to single line
- Update agent command docs and scripts
- Ignore do-not-sync-ever directories
- **package:** Add lint:json script
- **knip:** Add lint-json script to entry list
- **deps:** Bump dependencies
- **deps:** @oxlint/plugins, bump native-preview
- **deps:** Remove unused oxlint plugin

## [v2.0.0] - 2026-06-16

### Changed

- **rules:** **Breaking:** Consolidate expect assertions rules

### Documentation

- **skills:** Add fix-oxlint-rules skill

### Maintenance

- **deps:** Bump TypeScript peer dependency range
- Dumb shit models never listen

## [v1.1.0] - 2026-06-15

### Added

- Initial commit
- **require-throw-error-capture:** Add allow option
- **scripts:** Start script to generate json for useless-default
- **rules:** Support oxlint line comment directives
- **ci:** Add pull request CI pipeline with test sharding
- **ci:** Add release workflow for NPM publishing
- Add aube support and mise tasks
- **hooks:** Integrate pullhook and add new linters/formatters
- **opencode:** Add configuration file

### Fixed

- **utilities:** Reject circular static expressions
- **rules:** Honor stable hook object results
- **rules:** Score root structural types
- **scripts:** Correct typo in variable name
- **ci:** Stabilize aube install
- **ci:** Setup tools for parallel jobs
- **ci:** Preserve workspace artifact metadata
- **ci:** Install dependencies per check job
- **ci:** Disable setup-node package manager cache
- **ci:** Publish before creating release

### Other

- Upgrade mise-action to v4 and add node install
- **release:** Streamline CI and integrate bumpp

### Changed

- **lint:** Reduce rule complexity
- **utilities:** Remove dead annotation guards
- **rules:** Remove unreachable ban-types guard
- **rules:** Remove unreachable closer fallback
- **core:** Add Bun types and refactor utilities
- **rules:** Inline type complexity calculators

### Documentation

- Add README and AGENTS guide

### Tests

- **utilities:** Cover expression and casing helpers
- **utilities:** Cover expression safety branches
- **utilities:** Cover component utility branches
- **utilities:** Cover type and import helpers
- **rules:** Cover memo and react fc guards
- **rules:** Cover ban-instances property guards
- **rules:** Cover array constructor default annotations
- **rules:** Cover abbreviation checks in jsx
- **rules:** Cover binary conditional complements
- **rules:** Cover constant relocation helpers
- **rules:** Cover loop exit expression guards
- **rules:** Cover use effect callback shapes
- **rules:** Cover ianitor validator score buckets
- **rules:** Cover useless default edge cases
- **rules:** Cover constant loop exit branches
- **rules:** Cover effect event logic branches
- **rules:** Cover dependency expression resolution
- **rules:** Cover default comparison escapes
- **rules:** Cover constant condition edge cases
- **rules:** Cover useless effect edge cases
- **rules:** Cover exhaustive dependency edges
- **rules:** Cover memoized dependency edges
- **rules:** Cover ianitor type scoring edges
- **rules:** Cover array constructor edges
- **rules:** Cover useless default edge cases
- **rules:** Cover paired call edges
- **rules:** Cover component key edges
- **rules:** Fix component key fragment fixture
- **rules:** Cover directive and effect edges
- **rules:** Cover remaining rule edge cases
- **rules:** Cover hook and dispatch edges
- **rules:** Cover paired call and render edges
- **vitest:** Relax coverage thresholds

### Continuous Integration

- **workflows:** Condense CI workflow and expand trigger paths
- Add bun to mise install args
- **workflows:** Split CI into parallel job matrix

### Maintenance

- **deps:** Upgrade biome to v2.5.0 and sync configs
- **mise:** Add jscpd to tool configuration
- Add jscpd setup and refactor ColumnLine type
- Update default properties json
- **ci:** Expand path triggers to include entire dirs and patches
- **workspace:** Add documentation package and rename scope
- **ci:** Switch to frozen lockfile and update deps
- **deps:** Pin dependency versions to exact and add jscpd
- **dev-deps:** Add aube, remove deno and jscpd, drop baseline variants
- **ci:** Migrate jsr packages to npm specifiers
- **config:** Add MCP server configuration
- **ci:** Pin actions to shas and restrict perms
- **deps:** Update tool versions and lockfiles
- **deps:** Update oxfmt to 0.55.0

[v2.12.0]: https://github.com/howmanysmall/small-rules/compare/v2.11.0...v2.12.0
[v2.11.0]: https://github.com/howmanysmall/small-rules/compare/v2.10.0...v2.11.0
[v2.10.0]: https://github.com/howmanysmall/small-rules/compare/v2.9.0...v2.10.0
[v2.9.0]: https://github.com/howmanysmall/small-rules/compare/v2.8.0...v2.9.0
[v2.8.0]: https://github.com/howmanysmall/small-rules/compare/v2.7.0...v2.8.0
[v2.7.0]: https://github.com/howmanysmall/small-rules/compare/v2.6.0...v2.7.0
[v2.6.0]: https://github.com/howmanysmall/small-rules/compare/v2.5.2...v2.6.0
[v2.5.2]: https://github.com/howmanysmall/small-rules/compare/v2.5.1...v2.5.2
[v2.5.1]: https://github.com/howmanysmall/small-rules/compare/v2.5.0...v2.5.1
[v2.5.0]: https://github.com/howmanysmall/small-rules/compare/v2.4.1...v2.5.0
[v2.4.1]: https://github.com/howmanysmall/small-rules/compare/v2.4.0...v2.4.1
[v2.4.0]: https://github.com/howmanysmall/small-rules/compare/v2.3.0...v2.4.0
[v2.3.0]: https://github.com/howmanysmall/small-rules/compare/v2.2.1...v2.3.0
[v2.2.1]: https://github.com/howmanysmall/small-rules/compare/v2.2.0...v2.2.1
[v2.2.0]: https://github.com/howmanysmall/small-rules/compare/v2.1.0...v2.2.0
[v2.1.0]: https://github.com/howmanysmall/small-rules/compare/v2.0.0...v2.1.0
[v2.0.0]: https://github.com/howmanysmall/small-rules/compare/v1.1.0...v2.0.0
[v1.1.0]: https://github.com/howmanysmall/small-rules/commits/v1.1.0
\
