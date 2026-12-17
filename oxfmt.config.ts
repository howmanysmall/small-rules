import { isentinelOxfmt } from "@isentinel/eslint-config/oxfmt";

export default isentinelOxfmt({
	arrowParens: "always",
	bracketSameLine: false,
	bracketSpacing: true,
	componentExts: ["astro"],
	cwd: import.meta.dirname,
	embeddedLanguageFormatting: "auto",
	endOfLine: "lf",
	htmlWhitespaceSensitivity: "css",
	ignorePatterns: [
		"!**/*.mdx",
		"!**/.opencode",
		"!**/.opencode/**",
		"**/.opencode/node_modules/**",
		"**/.opencode/goals",
		"**/*-lock.json",
		"**/*.hbs",
		"**/*.js",
		"**/skills/**/*.md",
		"documentation/src/content/releases/*.md",
		"**/do-not-sync-ever/**",
		"**/generated/**",
		// Generated from scripts/utilities/vendored-notices.ts; the sync test
		// compares its bytes to the generator output.
		"THIRD-PARTY-NOTICES.md",
		"**/ses_*.json",
		".mise/**",
		".vale/**",
		".tsbuildinfo*",
		"**/tombi.toml",
		"test/fixtures/**",
	],
	insertFinalNewline: true,
	jsdoc: false,
	jsxSingleQuote: false,
	objectWrap: "preserve",
	overrides: [
		{
			files: ["biome.jsonc"],
			options: { trailingComma: "none" },
		},
		{
			// tabWidth 2 makes oxfmt align list continuations to the marker
			// ("1. " = 3 spaces, "- " = 2), as rumdl MD077 requires. At 4 it
			// pads every continuation to 4 spaces and rumdl reverts them.
			files: ["**/*.md"],
			options: {
				embeddedLanguageFormatting: "auto",
				printWidth: 120,
				proseWrap: "preserve",
				tabWidth: 2,
				useTabs: true,
			},
		},
		{
			files: ["**/*.toml"],
			options: {
				tabWidth: 4,
				useTabs: true,
			},
		},
	],
	printWidth: 120,
	proseWrap: "preserve",
	quoteProps: "as-needed",
	semi: true,
	singleAttributePerLine: false,
	singleQuote: false,
	sortImports: {
		customGroups: [
			{
				elementNamePattern: [
					"react",
					"react-dom",
					"react-**",
					"next",
					"next/**",
					"vue",
					"vue-**",
					"@vue/**",
					"svelte",
					"svelte/**",
					"@sveltejs/**",
					"solid-js",
					"@solidjs/**",
				],
				groupName: "framework",
				modifiers: ["value"],
				selector: "external",
			},
			{
				elementNamePattern: [
					"vitest",
					"@vitest/**",
					"jest",
					"@jest/**",
					"@testing-library/**",
					"msw",
					"msw/**",
					"playwright",
					"@playwright/**",
					"cypress",
					"@cypress/**",
				],
				groupName: "testing",
				modifiers: ["value"],
				selector: "external",
			},
		],
		groups: [
			"side_effect",
			"side_effect_style",
			{ newlinesBetween: true },

			"value-builtin",
			"framework",
			"testing",
			"value-external",
			{ newlinesBetween: true },

			["value-internal", "value-subpath"],
			{ newlinesBetween: true },

			["value-parent", "value-sibling", "value-index"],
			{ newlinesBetween: true },

			"style",
			{ newlinesBetween: true },

			["type-builtin", "type-external"],
			{ newlinesBetween: true },

			["type-internal", "type-subpath"],
			{ newlinesBetween: true },

			["type-parent", "type-sibling", "type-index"],
			"type-import",
			{ newlinesBetween: true },

			"unknown",
		],
		ignoreCase: true,
		internalPattern: ["$", "~/"],
		newlinesBetween: false,
		order: "asc",
		partitionByComment: false,
		partitionByNewline: false,
		sortSideEffects: false,
	},
	sortPackageJson: false,
	sortTailwindcss: true,
	tabWidth: 4,
	trailingComma: "all",
	useTabs: true,
});
