import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import nodePath from "node:path";
import { Predicate } from "effect";

import { compareStrings, isPairJudgments } from "./types";

import type { PairJudgments } from "./types";

// oxlint-disable-next-line small-rules/no-unknown-parameters -- literally "unknown" in the sense it is not known
export function toStringStable(value: unknown): string {
	if (Array.isArray(value)) return `[${value.map((entry) => toStringStable(entry)).join(",")}]`;

	if (Predicate.isObjectKeyword(value)) {
		const entries = Object.entries(value).toSorted(([left], [right]) => compareStrings(left, right));
		const stringBuilder = entries.map(
			([key, entryValue]) => `${JSON.stringify(key)}:${toStringStable(entryValue)}`,
		);

		return `{${stringBuilder.join(",")}}`;
	}

	return JSON.stringify(value);
}

// oxlint-disable-next-line small-rules/no-unknown-parameters -- literally "unknown" in the sense it is not known
export function createCacheKey(value: unknown): string {
	return createHash("sha256").update(toStringStable(value)).digest("hex");
}

interface ValidatedCache<TValue> {
	readonly get: (key: string) => Promise<TValue | undefined>;
	readonly set: (key: string, value: TValue) => Promise<void>;
}

export type JudgmentCache = ValidatedCache<PairJudgments>;

export type ReasonCache = ValidatedCache<string>;

interface JsonFileStore {
	// oxlint-disable-next-line small-rules/no-unknown-returns -- literally "unknown" in the sense it is not known
	readonly get: (key: string) => Promise<unknown>;
	// oxlint-disable-next-line small-rules/no-unknown-parameters -- literally "unknown" in the sense it is not known
	readonly set: (key: string, value: unknown) => Promise<void>;
}

function createJsonFileStore(directory: string): JsonFileStore {
	// oxlint-disable-next-line small-rules/no-unknown-returns -- literally "unknown" in the sense it is not known
	async function loadAsync(key: string): Promise<unknown> {
		try {
			return JSON.parse(await readFile(nodePath.join(directory, `${key}.json`), "utf8"));
		} catch {
			return undefined;
		}
	}

	// oxlint-disable-next-line small-rules/no-unknown-parameters -- literally "unknown" in the sense it is not known
	async function saveAsync(key: string, value: unknown): Promise<void> {
		await mkdir(directory, { recursive: true });
		await writeFile(nodePath.join(directory, `${key}.json`), `${JSON.stringify(value)}\n`, "utf8");
	}

	return { get: loadAsync, set: saveAsync };
}

function createValidatedCache<TValue>(
	directory: string,
	isValue: (value: unknown) => value is TValue,
): ValidatedCache<TValue> {
	const store = createJsonFileStore(directory);
	return {
		get: async (key): Promise<TValue | undefined> => {
			const value = await store.get(key);
			return isValue(value) ? value : undefined;
		},
		set: async (key, value): Promise<void> => {
			await store.set(key, value);
		},
	};
}

export function createJudgmentCache(directory: string): JudgmentCache {
	return createValidatedCache(directory, (value) => isPairJudgments.allows(value));
}

export function createReasonCache(directory: string): ReasonCache {
	return createValidatedCache(directory, Predicate.isString);
}
