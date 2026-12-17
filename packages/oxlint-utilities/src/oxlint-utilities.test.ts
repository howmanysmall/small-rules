// oxlint-disable small-rules/no-inline-signature-types -- don't care; don't want to.
import { describe, it } from "vitest";
import { traverseAst } from "@small-rules/rule-harness/ast";
import { parseCase } from "@small-rules/rule-harness/parse";

import {
	getStatementList,
	getTypeAnnotationFromBinding,
	isAccessorProperty,
	isClassDeclaration,
	isClassExpression,
	isConstAssertion,
	isFunctionLike,
	isIdentifierNamed,
	isNode,
	isStaticBlock,
	isTsAsExpression,
	isTsDeclareFunction,
	isTsEmptyBodyFunctionExpression,
	isTsGlobalDeclaration,
	isTsImportEqualsDeclaration,
	isTsModuleBlock,
	isTsModuleDeclaration,
	isTsTypeAssertion,
	isTsTypeParameter,
	isUnbracedControlBody,
	isVariableDeclarator,
} from ".";

import type { HarnessNode, HarnessSourceCode } from "@small-rules/rule-harness/types";
import type { ESTree } from "oxlint-plugin-utilities";

type NodeGuard = (node: ESTree.Node) => boolean;

const DISCRIMINANT_GUARDS = {
	isAccessorProperty,
	isClassDeclaration,
	isClassExpression,
	isFunctionLike,
	isStaticBlock,
	isTsDeclareFunction,
	isTsEmptyBodyFunctionExpression,
	isTsGlobalDeclaration,
	isTsImportEqualsDeclaration,
	isTsModuleBlock,
	isTsModuleDeclaration,
	isTsTypeParameter,
} satisfies {
	isAccessorProperty: (node: ESTree.Node) => node is ESTree.AccessorProperty & { type: "AccessorProperty" };
	isClassDeclaration: (node: ESTree.Node) => node is ESTree.Class & { type: "ClassDeclaration" };
	isClassExpression: (node: ESTree.Node) => node is ESTree.Class & { type: "ClassExpression" };
	isFunctionLike: (node: ESTree.Node) => node is ESTree.ArrowFunctionExpression | ESTree.Function;
	isStaticBlock: (node: ESTree.Node) => node is ESTree.StaticBlock;
	isTsDeclareFunction: (node: ESTree.Node) => node is ESTree.Function & { type: "TSDeclareFunction" };
	isTsEmptyBodyFunctionExpression: (
		node: ESTree.Node,
	) => node is ESTree.Function & { type: "TSEmptyBodyFunctionExpression" };
	isTsGlobalDeclaration: (
		node: ESTree.Node,
	) => node is ESTree.TSGlobalDeclaration & { global: true; type: "TSModuleDeclaration" };
	isTsImportEqualsDeclaration: (node: ESTree.Node) => node is ESTree.TSImportEqualsDeclaration;
	isTsModuleBlock: (node: ESTree.Node) => node is ESTree.TSModuleBlock;
	isTsModuleDeclaration: (
		node: ESTree.Node,
	) => node is ESTree.TSModuleDeclaration & { global: false; type: "TSModuleDeclaration" };
	isTsTypeParameter: (node: ESTree.Node) => node is ESTree.TSTypeParameter;
};

interface GuardCase {
	name: string;
	acceptedTypes: ReadonlyArray<ESTree.Node["type"]>;
	code: string;
	guard: NodeGuard;
	rejectedType: ESTree.Node["type"];
}

const GUARD_CASES: ReadonlyArray<GuardCase> = [
	{
		name: "accessor properties",
		acceptedTypes: ["AccessorProperty"],
		code: "class Example { accessor value = 1; plain = 2; }",
		guard: DISCRIMINANT_GUARDS.isAccessorProperty,
		rejectedType: "PropertyDefinition",
	},
	{
		name: "class declarations",
		acceptedTypes: ["ClassDeclaration"],
		code: "class Declaration {} const Expression = class {};",
		guard: DISCRIMINANT_GUARDS.isClassDeclaration,
		rejectedType: "ClassExpression",
	},
	{
		name: "class expressions",
		acceptedTypes: ["ClassExpression"],
		code: "class Declaration {} const Expression = class {};",
		guard: DISCRIMINANT_GUARDS.isClassExpression,
		rejectedType: "ClassDeclaration",
	},
	{
		name: "function-like nodes",
		acceptedTypes: [
			"ArrowFunctionExpression",
			"FunctionDeclaration",
			"FunctionExpression",
			"TSDeclareFunction",
			"TSEmptyBodyFunctionExpression",
		],
		code: [
			"declare function declared(): void;",
			"class Example { method(): void; method(): void {} }",
			"const arrow = () => {};",
			"function declaration() {}",
			"const expression = function () {};",
			"type Value = string;",
		].join("\n"),
		guard: DISCRIMINANT_GUARDS.isFunctionLike,
		rejectedType: "TSTypeAliasDeclaration",
	},
	{
		name: "import-equals declarations",
		acceptedTypes: ["TSImportEqualsDeclaration"],
		code: 'import Value = require("value"); import Other from "other";',
		guard: DISCRIMINANT_GUARDS.isTsImportEqualsDeclaration,
		rejectedType: "ImportDeclaration",
	},
	{
		name: "static blocks",
		acceptedTypes: ["StaticBlock"],
		code: "class Example { static {} method() {} }",
		guard: DISCRIMINANT_GUARDS.isStaticBlock,
		rejectedType: "BlockStatement",
	},
	{
		name: "declare functions",
		acceptedTypes: ["TSDeclareFunction"],
		code: "declare function declared(): void; const arrow = () => {};",
		guard: DISCRIMINANT_GUARDS.isTsDeclareFunction,
		rejectedType: "ArrowFunctionExpression",
	},
	{
		name: "empty-body function expressions",
		acceptedTypes: ["TSEmptyBodyFunctionExpression"],
		code: "class Example { method(): void; method(): void {} }",
		guard: DISCRIMINANT_GUARDS.isTsEmptyBodyFunctionExpression,
		rejectedType: "FunctionExpression",
	},
	{
		name: "module blocks",
		acceptedTypes: ["TSModuleBlock"],
		code: "namespace Values { export type Item = string; }",
		guard: DISCRIMINANT_GUARDS.isTsModuleBlock,
		rejectedType: "TSModuleDeclaration",
	},
	{
		name: "type parameters",
		acceptedTypes: ["TSTypeParameter"],
		code: "type Box<Value> = Value;",
		guard: DISCRIMINANT_GUARDS.isTsTypeParameter,
		rejectedType: "TSTypeParameterDeclaration",
	},
];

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

function findNode(source: HarnessSourceCode, type: ESTree.Node["type"]): ESTree.Node {
	let found: ESTree.Node | undefined;

	traverseAst(source.ast, {
		"*"(node: HarnessNode) {
			if (isNode(node) && node.type === type) {
				found ??= node;
			}
		},
	});

	if (found === undefined) {
		const error = new Error(`Node of type "${type}" not found.`);

		Error.captureStackTrace(error, findNode);

		throw error;
	}

	return found;
}

function findNodes(source: HarnessSourceCode, type: ESTree.Node["type"]): ReadonlyArray<ESTree.Node> {
	const found = new Array<ESTree.Node>();

	traverseAst(source.ast, {
		"*"(node: HarnessNode) {
			if (isNode(node) && node.type === type) {
				found.push(node);
			}
		},
	});

	return found;
}

function findIdentifier(source: HarnessSourceCode, name: string): ESTree.Node {
	const found = findNodes(source, "Identifier").find((node) => isIdentifierNamed(node, name));

	if (found === undefined) {
		const error = new Error(`Identifier "${name}" not found.`);

		Error.captureStackTrace(error, findIdentifier);

		throw error;
	}

	return found;
}

function isListed(node: ESTree.Node): boolean | undefined {
	return getStatementList(node)?.includes(node);
}

describe("ast node guards", () => {
	it.for(GUARD_CASES)("should recognize only $name", ({ acceptedTypes, code, guard, rejectedType }, { expect }) => {
		expect.assertions(2);

		const source = parseCode(code);

		expect(acceptedTypes.every((type) => guard(findNode(source, type)))).toBe(true);
		expect(guard(findNode(source, rejectedType))).toBe(false);
	});

	it("should distinguish namespace declarations from global declarations", ({ expect }) => {
		expect.assertions(2);

		const source = parseCode("namespace Values {} export {}; declare global {}");
		const declarations = findNodes(source, "TSModuleDeclaration");

		expect(declarations.map(DISCRIMINANT_GUARDS.isTsModuleDeclaration)).toStrictEqual([true, false]);
		expect(declarations.map(DISCRIMINANT_GUARDS.isTsGlobalDeclaration)).toStrictEqual([false, true]);
	});
});

describe(isTsTypeAssertion, () => {
	it("should recognize TypeScript type assertion nodes", ({ expect }) => {
		expect.assertions(1);

		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Utility tests build minimal AST nodes for parser-shape branches.
		const node = { type: "TSTypeAssertion" } as ESTree.Node;

		expect(isTsTypeAssertion(node)).toBe(true);
	});

	it("should not treat as-expressions as angle-bracket type assertions", ({ expect }) => {
		expect.assertions(1);

		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Utility tests build minimal AST nodes for parser-shape branches.
		const node = { type: "TSAsExpression" } as ESTree.Node;

		expect(isTsTypeAssertion(node)).toBe(false);
	});
});

describe(getTypeAnnotationFromBinding, () => {
	it("should return the annotation of an annotated binding and nothing for a bare one", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('const annotated: string = "";\nconst bare = 1;');
		const declarators = findNodes(source, "VariableDeclarator").filter(isVariableDeclarator);

		expect(declarators.map(({ id }) => getTypeAnnotationFromBinding(id)?.type)).toStrictEqual([
			"TSTypeAnnotation",
			undefined,
		]);
	});
});

describe(isUnbracedControlBody, () => {
	it("should be true only for a statement that is itself a control-flow body", ({ expect }) => {
		expect.assertions(2);

		const source = parseCode("if (ready) run();\nif (ready) { stop(); }");
		const statements = findNodes(source, "ExpressionStatement");

		expect(statements.map(isUnbracedControlBody)).toStrictEqual([true, false]);
		expect(isUnbracedControlBody(findNode(source, "Program"))).toBe(false);
	});
});

describe(getStatementList, () => {
	it("should list the statements a node sits among, and nothing for other parents", ({ expect }) => {
		expect.assertions(7);

		const source = parseCode(
			[
				"first();",
				"{ second(); }",
				"class Host { member = 1; static { third(); } }",
				"namespace Scope { fourth(); }",
				"switch (kind) { case other: fifth(); }",
			].join("\n"),
		);

		const caseTest = findIdentifier(source, "other");

		expect(findNodes(source, "ExpressionStatement").map(isListed)).toStrictEqual([true, true, true, true, true]);
		expect(isListed(findNode(source, "PropertyDefinition"))).toBe(true);
		expect(getStatementList(caseTest)).toHaveLength(1);
		expect(isListed(caseTest)).toBe(false);
		expect(isListed(findNode(source, "SwitchCase"))).toBeUndefined();
		expect(isListed(findNode(source, "ClassBody"))).toBeUndefined();
		expect(isListed(findNode(source, "Program"))).toBeUndefined();
	});
});

describe(isConstAssertion, () => {
	it("should be true only for an `as const` assertion", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("value as const;\nvalue as string;\nvalue as Values.Const;\nvalue as Constant;");
		const assertions = findNodes(source, "TSAsExpression").filter(isTsAsExpression);

		expect(assertions.map(isConstAssertion)).toStrictEqual([true, false, false, false]);
	});
});
