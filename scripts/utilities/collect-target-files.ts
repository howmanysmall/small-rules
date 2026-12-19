import { readdir, stat } from "node:fs/promises";
import nodePath from "node:path";
import { exit } from "node:process";

const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([".cts", ".mts", ".ts", ".tsx"]);

export function exitWhenFindings(findings: ReadonlyArray<unknown>): void {
	if (findings.length > 0) {
		exit(1);
	}
}

export async function collectTargetFilesAsync(paths: ReadonlyArray<string>): Promise<Array<string>> {
	const perPath = await Promise.all(
		paths.map(async (path) => {
			const absolute = nodePath.resolve(path);
			const stats = await stat(absolute);

			if (stats.isFile()) {
				return [absolute];
			}

			return collectDirectoryFilesAsync(absolute);
		}),
	);

	return perPath.flat();
}

async function collectDirectoryFilesAsync(directory: string): Promise<Array<string>> {
	const entries = await readdir(directory, { withFileTypes: true });
	const perEntry = await Promise.all(
		entries.map(async (entry) => {
			if (entry.name === "node_modules" || entry.name === ".git") {
				return [];
			}

			const entryPath = nodePath.join(directory, entry.name);

			if (entry.isDirectory()) return collectDirectoryFilesAsync(entryPath);

			return entry.isFile() &&
				SOURCE_EXTENSIONS.has(nodePath.extname(entry.name)) &&
				!entry.name.endsWith(".d.ts")
				? [entryPath]
				: [];
		}),
	);

	return perEntry.flat();
}
