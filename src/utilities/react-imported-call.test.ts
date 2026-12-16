// oxlint-disable typescript/no-unsafe-type-assertion -- Unit tests bridge the harness AST to the rule's ESTree SourceCode types.
import { describe, it } from "vitest";
import { traverseAst } from "@small-rules/rule-harness/ast";
import { parseCase } from "@small-rules/rule-harness/parse";
import { Predicate } from "effect";

import { isReactImportedCall } from "$oxc-utilities/react-utilities";

import type { HarnessValue } from "@small-rules/rule-harness/object";
import type { HarnessNode, HarnessSourceCode } from "@small-rules/rule-harness/types";

const reactSources = new Set(["react"]);
const effectNames = new Set(["useEffect"]);

function findCall(source: HarnessSourceCode, name: string): HarnessNode {
	let found: HarnessNode | undefined;

	traverseAst(source.ast, {
		CallExpression(node: HarnessNode) {
			if (found !== undefined) return;

			if (getCalleeName(node.callee) === name) {
				found = node;
			}
		},
	});

	if (found === undefined) {
		throw new Error(`Call expression "${name}" not found.`);
	}

	return found;
}

function extractStringProperty<TObject extends Record<string, unknown>>(
	object: TObject,
	key: keyof TObject,
): string | undefined {
	const value = object[key];

	return Predicate.isString(value) ? value : undefined;
}

function getCalleeName(callee: HarnessValue): string | undefined {
	if (!Predicate.isObject(callee)) return undefined;

	const { type } = callee;

	if (type === "Identifier") return extractStringProperty(callee, "name");

	if (type !== "MemberExpression") return undefined;

	const { property } = callee;

	if (!Predicate.isObject(property)) return undefined;

	if (property.type === "Identifier") return extractStringProperty(property, "name");

	if (property.type === "Literal") return extractStringProperty(property, "value");

	return undefined;
}

function parseCode(code: string): HarnessSourceCode {
	return parseCase({
		code,
		filename: "case.tsx",
		kind: "valid",
		language: "tsx",
		options: [],
		settings: {},
		sourceType: "module",
	});
}

function isEffectCall(source: HarnessSourceCode, name: string): boolean {
	// SAFETY: parseCase creates the contracts this utility reads.
	return isReactImportedCall(source as never, findCall(source, name) as never, effectNames, reactSources);
}

describe(isReactImportedCall, () => {
	it("should match a named import by its imported name", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import { useEffect as effect } from "react"; effect(() => {});');

		expect(isEffectCall(source, "effect")).toBe(true);
	});

	it("should reject an identifier with no binding", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("useEffect(() => {});");

		expect(isEffectCall(source, "useEffect")).toBe(false);
	});

	it("should reject an import from a non-react source", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import { useEffect } from "preact/hooks"; useEffect(() => {});');

		expect(isEffectCall(source, "useEffect")).toBe(false);
	});

	it("should reject a default/namespace import used as a named callee", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import * as React from "react"; React(() => {});');

		expect(isEffectCall(source, "React")).toBe(false);
	});

	it("should reject a non-imported identifier binding", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode("const useEffect = () => {}; useEffect(() => {});");

		expect(isEffectCall(source, "useEffect")).toBe(false);
	});

	it("should match a namespace member call", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import * as React from "react"; React.useEffect(() => {});');

		expect(isEffectCall(source, "useEffect")).toBe(true);
	});

	it("should reject a computed member call", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import * as React from "react"; React["useEffect"](() => {});');

		expect(isEffectCall(source, "useEffect")).toBe(false);
	});

	it("should reject a non-identifier member object", ({ expect }) => {
		expect.assertions(1);

		const source = parseCode('import * as React from "react"; getReact().useEffect(() => {});');

		expect(isEffectCall(source, "useEffect")).toBe(false);
	});
});
