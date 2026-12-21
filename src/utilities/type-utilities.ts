import { isNumber as checkIsNumber, isObject, isString } from "effect/Predicate";

export function isNonEmptyString(value: unknown): value is string {
	return isString(value) && value.length > 0;
}

export function isStringArray(object: unknown): object is ReadonlyArray<string> {
	if (!Array.isArray(object)) return false;

	for (const item of object) {
		if (!isString(item)) return false;
	}

	return true;
}

export function isStringRecord(object: unknown): object is Record<string, string> {
	if (!isObject(object)) return false;

	for (const entry of Object.values(object)) {
		if (!isString(entry)) return false;
	}

	return true;
}

export function isNumber(value: unknown): value is number {
	return checkIsNumber(value) && !Number.isNaN(value);
}
