import { access } from "node:fs/promises";

export async function checkPathExistsAsync(path: string): Promise<boolean> {
	try {
		await access(path);
		return true;
	} catch {
		return false;
	}
}
