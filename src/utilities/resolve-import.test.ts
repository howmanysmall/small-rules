import { describe, it } from "vitest";

import { resolveRelativeImport } from "$oxc-utilities/resolve-import";

describe("resolveRelativeImport", () => {
	it("should not resolve package import specifiers", ({ expect }) => {
		expect.assertions(1);

		const packageImportSource = "react";
		const sourceFile = "/project/src/component.tsx";

		const result = resolveRelativeImport(packageImportSource, sourceFile);

		expect(result).toStrictEqual({ found: false });
	});
});
