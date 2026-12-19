import { readFile } from "node:fs/promises";
import nodePath from "node:path";

export const repositoryRoot = nodePath.resolve(import.meta.dirname, "../../..");

export async function readRepositoryFileAsync(relativePath: string): Promise<string> {
	try {
		return await readFile(nodePath.resolve(repositoryRoot, relativePath), "utf8");
	} catch {
		return "";
	}
}
