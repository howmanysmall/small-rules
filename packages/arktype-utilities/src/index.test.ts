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
	it("should allow isBoolean to accept booleans and reject strings", ({ expect }) => {
		expect.assertions(2);

		expect(isBoolean.allows(true)).toBe(true);
		expect(isBoolean.allows("true")).toBe(false);
	});

	it("should allow isTrue to accept true and reject everything else", ({ expect }) => {
		expect.assertions(3);

		expect(isTrue.allows(true)).toBe(true);
		expect(isTrue.allows(false)).toBe(false);
		expect(isTrue.allows("true")).toBe(false);
	});

	it("should allow isFalse to accept false and reject everything else", ({ expect }) => {
		expect.assertions(3);

		expect(isFalse.allows(false)).toBe(true);
		expect(isFalse.allows(true)).toBe(false);
		expect(isFalse.allows("false")).toBe(false);
	});

	it("should allow isNumber to accept numbers and reject strings", ({ expect }) => {
		expect.assertions(2);

		expect(isNumber.allows(1)).toBe(true);
		expect(isNumber.allows("1")).toBe(false);
	});

	it("should allow isString to accept strings and reject numbers", ({ expect }) => {
		expect.assertions(2);

		expect(isString.allows("hi")).toBe(true);
		expect(isString.allows(1)).toBe(false);
	});

	it("should allow isNonEmptyString to accept non-empty strings and reject empty strings", ({ expect }) => {
		expect.assertions(3);

		expect(isNonEmptyString.allows("hi")).toBe(true);
		expect(isNonEmptyString.allows("")).toBe(false);
		expect(isNonEmptyString.allows(undefined)).toBe(false);
	});

	it("should allow isUndefined to accept undefined and reject null", ({ expect }) => {
		expect.assertions(2);

		expect(isUndefined.allows(undefined)).toBe(true);
		expect(isUndefined.allows(null)).toBe(false);
	});

	it("should allow isNull to accept null and reject undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isNull.allows(null)).toBe(true);
		expect(isNull.allows(undefined)).toBe(false);
	});

	it("should allow isUnknown to accept any value", ({ expect }) => {
		expect.assertions(3);

		expect(isUnknown.allows(1)).toBe(true);
		expect(isUnknown.allows(undefined)).toBe(true);
		expect(isUnknown.allows(null)).toBe(true);
	});
});

describe("optional and nullable validators", () => {
	it("should allow isMaybeString to accept a string or undefined", ({ expect }) => {
		expect.assertions(3);

		expect(isMaybeString.allows("a")).toBe(true);
		expect(isMaybeString.allows(undefined)).toBe(true);
		expect(isMaybeString.allows(null)).toBe(false);
	});

	it("should allow isNullableString to accept a string or null", ({ expect }) => {
		expect.assertions(3);

		expect(isNullableString.allows("a")).toBe(true);
		expect(isNullableString.allows(null)).toBe(true);
		expect(isNullableString.allows(undefined)).toBe(false);
	});

	it("should allow isMaybeNumber to accept a number or undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isMaybeNumber.allows(1)).toBe(true);
		expect(isMaybeNumber.allows(undefined)).toBe(true);
	});

	it("should allow isMaybeInteger to accept an integer or undefined", ({ expect }) => {
		expect.assertions(4);

		expect(isMaybeInteger.allows(1)).toBe(true);
		expect(isMaybeInteger.allows("")).toBe(false);
		expect(isMaybeInteger.allows(1.5)).toBe(false);
		expect(isMaybeInteger.allows(undefined)).toBe(true);
	});

	it("should allow isMaybeNull to accept null or undefined", ({ expect }) => {
		expect.assertions(2);

		expect(isMaybeNull.allows(null)).toBe(true);
		expect(isMaybeNull.allows(undefined)).toBe(true);
	});

	it("should allow isMaybeReadonlyDictionaryOfStrings to accept accepts string records and reject non-string records or undefined", ({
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
	it("should allow isArrayOfStrings to accept string arrays and reject number arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isArrayOfStrings.allows(["a"])).toBe(true);
		expect(isArrayOfStrings.allows([1])).toBe(false);
	});

	it("should allow isReadonlyArrayOfStrings to accept string arrays and reject number arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isReadonlyArrayOfStrings.allows(["a"])).toBe(true);
		expect(isReadonlyArrayOfStrings.allows([1])).toBe(false);
	});

	it("should allow isArrayOfNumbers to accept number arrays and reject string arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isArrayOfNumbers.allows([1])).toBe(true);
		expect(isArrayOfNumbers.allows(["a"])).toBe(false);
	});

	it("should allow isReadonlyArrayOfNumbers to accept number arrays and reject string arrays", ({ expect }) => {
		expect.assertions(2);

		expect(isReadonlyArrayOfNumbers.allows([1])).toBe(true);
		expect(isReadonlyArrayOfNumbers.allows(["a"])).toBe(false);
	});

	it("should allow isMaybeReadonlyArrayOfStrings to accept a string array or undefined", ({ expect }) => {
		expect.assertions(3);

		expect(isMaybeReadonlyArrayOfStrings.allows(["a"])).toBe(true);
		expect(isMaybeReadonlyArrayOfStrings.allows(undefined)).toBe(true);
		expect(isMaybeReadonlyArrayOfStrings.allows([1])).toBe(false);
	});
});

describe("dictionary validators", () => {
	it("should allow isDictionaryOfUnknowns to accept any record", ({ expect }) => {
		expect.assertions(1);

		expect(isDictionaryOfUnknowns.allows({ a: 1 })).toBe(true);
	});

	it("should allow isReadonlyDictionaryOfUnknowns to accept any record", ({ expect }) => {
		expect.assertions(1);

		expect(isReadonlyDictionaryOfUnknowns.allows({ a: 1 })).toBe(true);
	});

	it("should allow isDictionaryOfStrings to accept string records and reject non-string records", ({ expect }) => {
		expect.assertions(2);

		expect(isDictionaryOfStrings.allows({ a: "b" })).toBe(true);
		expect(isDictionaryOfStrings.allows({ a: 1 })).toBe(false);
	});

	it("should allow isReadonlyDictionaryOfStrings to accept string records and reject non-string records", ({
		expect,
	}) => {
		expect.assertions(2);

		expect(isReadonlyDictionaryOfStrings.allows({ a: "b" })).toBe(true);
		expect(isReadonlyDictionaryOfStrings.allows({ a: 1 })).toBe(false);
	});
});
