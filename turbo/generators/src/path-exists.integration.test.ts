import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { checkPathExistsAsync } from "./path-exists";

describe(checkPathExistsAsync, () => {
	it("should resolve true for a path that exists and false for one that does not", async ({ expect }) => {
		expect.assertions(2);

		const directory = await mkdtemp(nodePath.join(tmpdir(), "path-exists-"));

		await expect(checkPathExistsAsync(directory)).resolves.toBe(true);

		await expect(checkPathExistsAsync(nodePath.join(directory, "missing"))).resolves.toBe(false);
	});
});
