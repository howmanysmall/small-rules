import { readFile } from "node:fs/promises";

const CATEGORY_KEY_REGEXP = /^\t{3}key: "(?<key>[^"]+)",$/gmu;

export function parseCategories(manifest: string): ReadonlyArray<string> {
	return [...manifest.matchAll(CATEGORY_KEY_REGEXP)].flatMap(({ groups }) => groups?.key ?? []);
}

export async function readCategoriesAsync(manifestPath: string): Promise<ReadonlyArray<string>> {
	return parseCategories(await readFile(manifestPath, "utf8"));
}
