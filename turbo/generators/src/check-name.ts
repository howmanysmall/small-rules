import nodePath from "node:path";

import { checkPathExistsAsync } from "./path-exists";

const KEBAB_CASE_REGEXP = /^[a-z][\da-z]*(?:-[\da-z]+)*$/u;

export interface NamedAnswers {
	readonly name: string;
}

/** Root-relative paths a generator creates from its answers. */
export type TargetPaths = (answers: NamedAnswers) => ReadonlyArray<string>;

export type PathExists = (path: string) => Promise<boolean>;

export async function checkNameAsync(
	answers: NamedAnswers,
	targets: TargetPaths,
	root: string,
	pathExists: PathExists = checkPathExistsAsync,
): Promise<string | true> {
	if (!KEBAB_CASE_REGEXP.test(answers.name)) return "Use kebab-case, like `string-utilities`.";

	const paths = targets(answers);
	const exists = await Promise.all(paths.map(async (target) => pathExists(nodePath.join(root, target))));
	const taken = paths.find((_, index) => exists[index] === true);
	return taken === undefined ? true : `${taken} already exists.`;
}
