import { cp, mkdir } from "node:fs/promises";
import nodePath from "node:path";
import { precompile } from "@ark/aot/unplugin";
import { defineConfig } from "tsdown";

import { renderBundleBanner } from "./scripts/utilities/vendored-notices.ts";

import type { UserConfig } from "tsdown";
import type { Arrayable } from "type-fest";

// Private workspace packages are unpublished, so inline them into dist.
// ArkType is inlined too: a precompiled validator imports arktype/runtime, and
// the program must share one copy with the code checking `type.errors`.
const ALWAYS_BUNDLE = [/^@small-rules\//u, /^arktype(?:\/|$)/u];
const NATIVE_NEVER_BUNDLE = ["oxc-resolver", /^@oxc-resolver\//u, "yuku", /^@yuku-toolchain\//u] as const;

const MATCH_ANYTHING = /.*/u;
const VENDORED_NOTICE = renderBundleBanner();

const configuration = defineConfig((inlineConfiguration): Arrayable<UserConfig> => {
	// Unknown CLI flags never arrive as named keys; cac stashes them in the
	// `--` passthrough array, so accept both spellings.
	const extraArguments: ReadonlyArray<unknown> =
		"--" in inlineConfiguration && Array.isArray(inlineConfiguration["--"]) ? inlineConfiguration["--"] : [];
	const bundleAll =
		("bundleAll" in inlineConfiguration && inlineConfiguration.bundleAll === true) ||
		extraArguments.includes("--bundleAll");
	const includeLocal =
		("includeLocal" in inlineConfiguration && inlineConfiguration.includeLocal === true) ||
		extraArguments.includes("--include-local");

	// Rolldown keeps legal (`@preserve`), annotation (`@__PURE__`) and JSDoc
	// comments in its output, so minified builds turn comments off. Every
	// coverage directive in this repository is tagged `@preserve`, and those
	// only mean something next to the sources they annotate. The attribution
	// banner rides on `postBanner`, which comment handling never touches, so
	// nothing that belongs in the bundle is lost.
	const { minify } = inlineConfiguration;
	const minifying = minify !== undefined && minify !== false && minify !== "dce-only";

	const userConfiguration: UserConfig = {
		attw: {
			enabled: true,
			level: "error",
			profile: "esm-only",
		},
		clean: true,
		deps: bundleAll
			? {
					alwaysBundle: [MATCH_ANYTHING],
					neverBundle: [...NATIVE_NEVER_BUNDLE],
					onlyBundle: false,
				}
			: { alwaysBundle: ALWAYS_BUNDLE, onlyBundle: false },
		dts: {
			generator: "tsrs",
			resolver: "oxc",
			// The plugin lives in the pnpm store, where `tsrs` does not resolve.
			tsrs: { moduleUrl: import.meta.resolve("tsrs") },
		},
		entry: "./src/index.ts",
		fixedExtension: false,
		format: ["esm"],
		outDir: "dist",
		outputOptions: { comments: !minifying, postBanner: VENDORED_NOTICE },
		platform: "node",
		plugins: [precompile.rolldown()],
		publint: {
			enabled: true,
			level: "error",
		},
		treeshake: {
			moduleSideEffects: false,
			propertyReadSideEffects: false,
			unknownGlobalSideEffects: false,
		},
		tsconfig: "src/tsconfig.build.json",
	};

	if (includeLocal) {
		userConfiguration.hooks = {
			"build:done": async (buildContext) => {
				const jsChunks = buildContext.chunks.filter(
					(chunk) => chunk.type === "chunk" && !chunk.fileName.endsWith(".d.ts"),
				);
				const [jsChunk] = jsChunks;
				if (jsChunk?.fileName !== "index.js" || jsChunks.length !== 1) {
					throw new Error(
						`Expected exactly dist/index.js, got: ${jsChunks.map((chunk) => chunk.fileName).join(", ") || "(none)"}`,
					);
				}

				await mkdir("plugins", { recursive: true });
				await cp(nodePath.join(jsChunk.outDir, jsChunk.fileName), "plugins/small-rules.js", { force: true });

				try {
					await cp(nodePath.join(jsChunk.outDir, `${jsChunk.fileName}.map`), "plugins/small-rules.js.map", {
						force: true,
					});
				} catch {
					// Sourcemaps disabled; nothing to copy.
				}
			},
		};
	}

	return userConfiguration;
});

export default configuration;
