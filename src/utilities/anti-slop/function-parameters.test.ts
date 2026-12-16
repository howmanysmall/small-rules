import { describe, it } from "vitest";
import { isNode } from "@small-rules/oxlint-utilities";
import { traverseAst } from "@small-rules/rule-harness/ast";
import { parseCase } from "@small-rules/rule-harness/parse";

import {
	containsUnknownType,
	getFunctionParameterBindingName,
	getFunctionParameterTypeAnnotation,
	unwrapFunctionParameter,
} from "$oxc-utilities/anti-slop/function-parameters";

import type { HarnessNode, HarnessSourceCode } from "@small-rules/rule-harness/types";
import type { ESTree } from "oxlint-plugin-utilities";

function parseCode(code: string): HarnessSourceCode {
	return parseCase({
		code,
		filename: "case.ts",
		kind: "valid",
		language: "ts",
		options: [],
		settings: {},
		sourceType: "module",
	});
}

function findFirstFunction(source: HarnessSourceCode): ESTree.Function {
	let found: ESTree.Function | undefined;

	traverseAst(source.ast, {
		FunctionDeclaration(node: HarnessNode) {
			if (isNode(node) && node.type === "FunctionDeclaration") {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		throw new Error("FunctionDeclaration not found.");
	}

	return found;
}

function findFirstArrow(source: HarnessSourceCode): ESTree.ArrowFunctionExpression {
	let found: ESTree.ArrowFunctionExpression | undefined;

	traverseAst(source.ast, {
		ArrowFunctionExpression(node: HarnessNode) {
			if (isNode(node) && node.type === "ArrowFunctionExpression") {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		throw new Error("ArrowFunctionExpression not found.");
	}

	return found;
}

function findFirstTSFunctionType(source: HarnessSourceCode): ESTree.TSFunctionType {
	let found: ESTree.TSFunctionType | undefined;

	traverseAst(source.ast, {
		TSFunctionType(node: HarnessNode) {
			if (isNode(node) && node.type === "TSFunctionType") {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		throw new Error("TSFunctionType not found.");
	}

	return found;
}

function findFirstParameterProperty(source: HarnessSourceCode): ESTree.TSParameterProperty {
	let found: ESTree.TSParameterProperty | undefined;

	traverseAst(source.ast, {
		TSParameterProperty(node: HarnessNode) {
			if (isNode(node) && node.type === "TSParameterProperty") {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		throw new Error("TSParameterProperty not found.");
	}

	return found;
}

function findFirstTypeAnnotation(code: string): ESTree.TSType {
	const source = parseCode(code);
	let found: ESTree.TSTypeAnnotation | undefined;

	traverseAst(source.ast, {
		TSTypeAnnotation(node: HarnessNode) {
			if (isNode(node) && node.type === "TSTypeAnnotation") {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		throw new Error("TSTypeAnnotation not found.");
	}

	return found.typeAnnotation;
}

interface HasParameters {
	readonly params: ReadonlyArray<ESTree.ParamPattern>;
}

function requireFirstParameter(owner: HasParameters): ESTree.ParamPattern {
	const [parameter] = owner.params;

	if (parameter === undefined) {
		throw new Error("Expected a first parameter.");
	}

	return parameter;
}

describe(getFunctionParameterTypeAnnotation, () => {
	it.for([
		["identifier", "function f(value: string): void {}", "TSStringKeyword"],
		["rest element", "function f(...values: string[]): void {}", "TSArrayType"],
		["assignment pattern", 'function f(value: string = "default"): void {}', "TSStringKeyword"],
		["destructured object", "function f({ value }: { value: string }): void {}", "TSTypeLiteral"],
	] as const)("should extract the annotation from a %s parameter", ([, code, expectedType], { expect }) => {
		expect.assertions(1);

		const source = parseCode(code);
		const parameter = requireFirstParameter(findFirstFunction(source));

		expect(getFunctionParameterTypeAnnotation(parameter)?.typeAnnotation.type).toBe(expectedType);
	});

	it.for([
		["unannotated identifier", "function f(value): void {}"],
		["unannotated rest element", "function f(...values): void {}"],
		["unannotated assignment pattern", 'function f(value = "default"): void {}'],
	] as const)("should return undefined for an %s", ([, code], { expect }) => {
		expect.assertions(1);

		const source = parseCode(code);
		const parameter = requireFirstParameter(findFirstFunction(source));

		expect(getFunctionParameterTypeAnnotation(parameter)).toBeUndefined();
	});

	it("should extract the annotation through a parameter property wrapper", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("class C { constructor(public value: string) {} }");
		const parameter = findFirstParameterProperty(source);

		expect(getFunctionParameterTypeAnnotation(parameter)?.typeAnnotation.type).toBe("TSStringKeyword");
	});

	it("should extract the annotation from an arrow function parameter", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("const f = (value: string) => {};");
		const parameter = requireFirstParameter(findFirstArrow(source));

		expect(getFunctionParameterTypeAnnotation(parameter)?.typeAnnotation.type).toBe("TSStringKeyword");
	});

	it("should extract the annotation from a function type parameter", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("type F = (value: string) => void;");
		const parameter = requireFirstParameter(findFirstTSFunctionType(source));

		expect(getFunctionParameterTypeAnnotation(parameter)?.typeAnnotation.type).toBe("TSStringKeyword");
	});
});

describe(unwrapFunctionParameter, () => {
	it.for([
		["identifier", "function f(value: string): void {}", "Identifier"],
		["default-value", 'function f(value: string = "default"): void {}', "Identifier"],
		["rest", "function f(...values: string[]): void {}", "Identifier"],
		["destructured", "function f({ value }: { value: string }): void {}", "ObjectPattern"],
	] as const)("should unwrap a %s parameter", ([, code, expectedType], { expect }) => {
		expect.assertions(1);

		const source = parseCode(code);
		const parameter = requireFirstParameter(findFirstFunction(source));

		expect(unwrapFunctionParameter(parameter).type).toBe(expectedType);
	});

	it("should unwrap a parameter property", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("class C { constructor(public value: string) {} }");
		const parameter = findFirstParameterProperty(source);

		expect(unwrapFunctionParameter(parameter).type).toBe("Identifier");
	});
});

describe(getFunctionParameterBindingName, () => {
	it.for([
		["simple parameter", "function f(value: string): void {}", "value"],
		["default-value parameter", 'function f(value: string = "default"): void {}', "value"],
		["destructured parameter", "function f({ value }: { value: string }): void {}", "{ value }"],
		["unannotated destructured parameter", "function f({ value }): void {}", "{ value }"],
		["default-value destructured parameter", "function f({ value }: { value: string } = {}): void {}", "{ value }"],
		["rest parameter", "function f(...values: string[]): void {}", "values"],
	] as const)("should return the binding name for a %s", ([, code, expected], { expect }) => {
		expect.assertions(1);

		const source = parseCode(code);
		const parameter = requireFirstParameter(findFirstFunction(source));

		expect(getFunctionParameterBindingName(parameter, source)).toBe(expected);
	});

	it("should return the parameter property binding name", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("class C { constructor(public value: string) {} }");
		const parameter = findFirstParameterProperty(source);

		expect(getFunctionParameterBindingName(parameter, source)).toBe("value");
	});
});

describe(containsUnknownType, () => {
	it.for([
		["bare unknown", "let _v: unknown;", "TSUnknownKeyword", true],
		["union with unknown", "let _v: string | unknown;", "TSUnionType", true],
		["parenthesized unknown", "let _v: (unknown);", "TSParenthesizedType", true],
		["nested union with unknown", "let _v: string | (number | unknown);", "TSUnionType", true],
		["string only", "let _v: string;", "TSStringKeyword", false],
		["union without unknown", "let _v: string | number;", "TSUnionType", false],
		["parenthesized non-unknown", "let _v: (string);", "TSParenthesizedType", false],
	] as const)("should detect unknown in %s", ([, code, expectedRootType, expected], { expect }) => {
		expect.assertions(2);

		const type = findFirstTypeAnnotation(code);

		expect(type.type).toBe(expectedRootType);
		expect(containsUnknownType(type)).toBe(expected);
	});
});
