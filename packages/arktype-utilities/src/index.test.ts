import { describe, it } from "vitest";

import {
	isArrayOfNumbers,
	isArrayOfStrings,
	isBoolean,
	isDictionaryOfStrings,
	isDictionaryOfUnknowns,
	isFalse,
	isMaybeInteger,
	isMaybeNull,
	isMaybeNumber,
	isMaybeReadonlyArrayOfStrings,
	isMaybeReadonlyDictionaryOfStrings,
	isMaybeString,
	isNonEmptyString,
	isNull,
	isNullableString,
	isNumber,
	isReadonlyArrayOfNumbers,
	isReadonlyArrayOfStrings,
	isReadonlyDictionaryOfStrings,
	isReadonlyDictionaryOfUnknowns,
	isString,
	isTrue,
	isUndefined,
	isUnknown,
} from "./index.ts";

describe("primitive validators", () => {
	it("should accept booleans and rejects strings", ({ expect }) => {
		expect.assertions(2);

		expect(isBoolean.allows(true)).toBe(true);
		expect(isBoolean.allows("true")).toBe(false);
	});

	it("should accept true and rejects everything else", ({ expect }) => {
		expect.assertions(3);

		expect(isTrue.allows(true)).toBe(true);
		expect(isTrue.allows(false)).toBe(false);
		expect(isTrue.allows("true")).toBe(false);
	});

	it("should accept false and rejects everything else", ({ expect }) => {
		expect.assertions(3);

		expect(isFalse.allows(false)).toBe(true);
		expect(isFalse.allows(true)).toBe(false);
		expect(isFalse.allows("false")).toBe(false);
	});

	it("should accept numbers and rejects strings", ({ expect }) => {
		expect.assertions(2);

		expect(isNumber.allows(1)).toBe(true);
		expect(isNumber.allows("1")).toBe(false);
	});

	it("should accept strings and rejects numbers", ({ expect }) => {
		expect.assertions(2);

		expect(isString.allows("hi")).toBe(true);
		expect(isString.allows(1)).toBe(false);
	});

	it("should accept non-empty strings and rejects empty strings", ({ expect }) => {
		expect.assertions(3);

		expect(isNonEmptyString.allows("hi")).toBe(true);
		expect(isNonEmptyString.allows("")).toBe(false);
		expect(isNonEmptyString.allows(undefined)).toBe(false);
	});

	it("should accept undefined and rejects null", ({ expect }) => {
		expect.assertions(2);

		expect(isUndefined.allows(undefined)).toBe(true);
		expect(isUndefined.allows(null)).toBe(false);
	});

	it("should accept null and rejects undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isNull.allows(null)).toBe(true);
		expect(isNull.allows(undefined)).toBe(false);
	});

	it("should accept any value", ({ expect }) => {
		expect.assertions(3);

		expect(isUnknown.allows(1)).toBe(true);
		expect(isUnknown.allows(undefined)).toBe(true);
		expect(isUnknown.allows(null)).toBe(true);
	});
});

describe("optional and nullable validators", () => {
	it("should accept a string or undefined", ({ expect }) => {
		expect.assertions(3);

		expect(isMaybeString.allows("a")).toBe(true);
		expect(isMaybeString.allows(undefined)).toBe(true);
		expect(isMaybeString.allows(null)).toBe(false);
	});

	it("should accept a string or null", ({ expect }) => {
		expect.assertions(3);

		expect(isNullableString.allows("a")).toBe(true);
		expect(isNullableString.allows(null)).toBe(true);
		expect(isNullableString.allows(undefined)).toBe(false);
	});

	it("should accept a number or undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isMaybeNumber.allows(1)).toBe(true);
		expect(isMaybeNumber.allows(undefined)).toBe(true);
	});

	it("should accept an integer or undefined", ({ expect }) => {
		expect.assertions(4);

		expect(isMaybeInteger.allows(1)).toBe(true);
		expect(isMaybeInteger.allows("")).toBe(false);
		expect(isMaybeInteger.allows(1.5)).toBe(false);
		expect(isMaybeInteger.allows(undefined)).toBe(true);
	});

	it("should accept null or undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isMaybeNull.allows(null)).toBe(true);
		expect(isMaybeNull.allows(undefined)).toBe(true);
	});

	it("should accept string records and rejects non-string records or undefined", ({
		expect,
	}) => {
		expect.assertions(4);

		expect(isMaybeReadonlyDictionaryOfStrings.allows({ a: "b" })).toBe(true);
		expect(isMaybeReadonlyDictionaryOfStrings.allows({ a: 1 })).toBe(false);
		expect(isMaybeReadonlyDictionaryOfStrings.allows(undefined)).toBe(true);
		expect(isMaybeReadonlyDictionaryOfStrings.allows(null)).toBe(false);
	});
});

describe("array validators", () => {
	it("should accept string arrays and rejects number arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isArrayOfStrings.allows(["a"])).toBe(true);
		expect(isArrayOfStrings.allows([1])).toBe(false);
	});

	it("should accept string arrays and rejects number arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isReadonlyArrayOfStrings.allows(["a"])).toBe(true);
		expect(isReadonlyArrayOfStrings.allows([1])).toBe(false);
	});

	it("should accept number arrays and rejects string arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isArrayOfNumbers.allows([1])).toBe(true);
		expect(isArrayOfNumbers.allows(["a"])).toBe(false);
	});

	it("should accept number arrays and rejects string arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isReadonlyArrayOfNumbers.allows([1])).toBe(true);
		expect(isReadonlyArrayOfNumbers.allows(["a"])).toBe(false);
	});

	it("should accept a string array or undefined", ({ expect }) => {
		expect.assertions(3);

		expect(isMaybeReadonlyArrayOfStrings.allows(["a"])).toBe(true);
		expect(isMaybeReadonlyArrayOfStrings.allows(undefined)).toBe(true);
		expect(isMaybeReadonlyArrayOfStrings.allows([1])).toBe(false);
	});
});

describe("dictionary validators", () => {
	it("should accept any record", ({ expect }) => {
		expect.assertions(1);

		expect(isDictionaryOfUnknowns.allows({ a: 1 })).toBe(true);
	});

	it("should accept any record", ({ expect }) => {
		expect.assertions(1);

		expect(isReadonlyDictionaryOfUnknowns.allows({ a: 1 })).toBe(true);
	});

	it("should accept string records and rejects non-string records", ({ expect }) => {
		expect.assertions(2);

		expect(isDictionaryOfStrings.allows({ a: "b" })).toBe(true);
		expect(isDictionaryOfStrings.allows({ a: 1 })).toBe(false);
	});

	it("should accept string records and rejects non-string records", ({ expect }) => {
		expect.assertions(2);

		expect(isReadonlyDictionaryOfStrings.allows({ a: "b" })).toBe(true);
		expect(isReadonlyDictionaryOfStrings.allows({ a: 1 })).toBe(false);
	});
});
