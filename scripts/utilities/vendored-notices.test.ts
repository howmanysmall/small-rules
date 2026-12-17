import { readFile } from "node:fs/promises";
import { describe, it } from "vitest";

import {
	renderBundleBanner,
	renderLicenseText,
	renderNoticesMarkdown,
	VENDORED_COMPONENTS,
} from "$script-utilities/vendored-notices";

const BANNER = renderBundleBanner();

const REGENERATE_HINT = "Run `node --run generate:third-party-notices` to regenerate this file.";

const COMMENT_PREFIX = /^ \* ?/u;

const BANNER_TEXT = BANNER.split("\n")
	.map((line) => line.replace(COMMENT_PREFIX, ""))
	.join("\n");

const componentsMissingAttribution = VENDORED_COMPONENTS.filter(
	({ copyright, source }) => !BANNER_TEXT.includes(copyright) || !BANNER_TEXT.includes(source),
);

const componentsMissingPermission = VENDORED_COMPONENTS.filter(
	(component) => !BANNER_TEXT.includes(renderLicenseText(component)),
);

const componentsMissingCopyright = VENDORED_COMPONENTS.filter((component) => {
	const text = renderLicenseText(component);

	return text.includes("{{copyright}}") || !text.includes(component.copyright);
});

const vendoredPaths = VENDORED_COMPONENTS.flatMap(({ directory, files }) =>
	files.map((file) => `${directory}${file.local}`),
);

const expectedReadStatuses = vendoredPaths.map(() => "fulfilled");

describe("third-party notices", () => {
	it("should keep the notices file in sync with the catalog", async ({ expect }) => {
		expect.assertions(1);

		const onDisk = await readFile("THIRD-PARTY-NOTICES.md", "utf8");

		expect(onDisk, REGENERATE_HINT).toBe(renderNoticesMarkdown());
	});

	it("should reproduce every copyright line and source in the bundle banner", ({ expect }) => {
		expect.assertions(1);

		expect(componentsMissingAttribution).toStrictEqual([]);
	});

	it("should reproduce every permission notice in the bundle banner", ({ expect }) => {
		expect.assertions(1);

		expect(componentsMissingPermission).toStrictEqual([]);
	});

	it("should emit the banner as a legal comment so minification cannot drop it", ({ expect }) => {
		expect.assertions(2);

		expect(BANNER.startsWith("/*!")).toBe(true);
		expect(BANNER.endsWith("*/")).toBe(true);
	});

	it("should substitute the copyright line into every license template", ({ expect }) => {
		expect.assertions(1);

		expect(componentsMissingCopyright).toStrictEqual([]);
	});

	it("should list only files that exist on disk", async ({ expect }) => {
		expect.assertions(1);

		const reads = await Promise.allSettled(vendoredPaths.map(async (path) => readFile(path, "utf8")));

		expect(reads.map((result) => result.status)).toStrictEqual(expectedReadStatuses);
	});

	it("should describe at least one vendored component", ({ expect }) => {
		expect.assertions(1);

		expect(VENDORED_COMPONENTS.length).toBeGreaterThan(0);
	});
});
