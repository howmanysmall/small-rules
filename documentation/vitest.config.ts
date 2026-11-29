import { sharedConfiguration } from "@small-rules/vite-configuration";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
	sharedConfiguration,
	defineConfig({
		base: "/small-rules/",
		test: {
			name: "documentation",
			clearMocks: true,
			environment: "jsdom",
			include: ["src/**/*.test.{ts,tsx}", "test/*.test.ts"],
			// Component tests share a jsdom document, so keep the isolation the
			// shared base turns off for the node suites.
			isolate: true,
			restoreMocks: true,
			setupFiles: ["./test/setup.ts"],
		},
	}),
);
