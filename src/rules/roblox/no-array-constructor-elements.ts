// oxlint-disable typescript/no-unnecessary-condition -- sloprule, this is a safety precaution as the types are wrong.
import {
	isAnyFunction,
	isArrayExpression,
	isArrayPattern,
	isAssignmentPattern,
	isCallExpression,
	isClass,
	isExpressionStatement,
	isIdentifier,
	isIdentifierNamed,
	isLiteral,
	isMemberExpression,
	isNewExpression,
	isObjectExpression,
	isObjectPattern,
	isPropertyDefinition,
	isSpreadElement,
	isTemplateLiteral,
	isTsAsExpression,
	isTsTypeAssertion,
	isTsTypeReference,
	isUnaryExpression,
	isVariableDeclaration,
	isVariableDeclarator,
} from "@small-rules/oxlint-utilities";
import { Predicate } from "effect";

import { isGlobalArrayConstructor } from "$oxc-utilities/api-provenance";
import {
	collectFunctionDeclarations,
	hasCommentInRange,
	hasEagerIdentifierReference,
	hasShadowedBinding,
} from "$oxc-utilities/ast-utilities";
import { createRule } from "$oxc-utilities/create-rule";
import { isExpressionSideEffectSafe } from "$oxc-utilities/expression-safety";
import { getListElementText, getMemberPropertyName, stripExpressionWrappers } from "$oxc-utilities/oxc-utilities";
import { ROBLOX_TS, STANDARD } from "$oxc-utilities/react-utilities";
import { getSingleIdentifierDeclarator } from "$oxc-utilities/single-identifier-declarator";

import type { BindingName, FixReturn } from "@small-rules/oxlint-utilities";
import type { Diagnostic, ESTree, Fix, Fixer, SourceCode, Visitor } from "oxlint-plugin-utilities";

import type { Environment } from "$oxc-utilities/react-utilities";

interface NoArrayConstructorElementsOptions {
	readonly environment?: Environment;
	readonly requireExplicitGenericOnNewArray?: boolean;
	readonly requireNewArrayForAnnotatedEmptyArray?: boolean;
}

type ProgramStatement = ESTree.ModuleDeclaration | ESTree.Statement;

interface PushCollapseCandidate {
	readonly annotationText: string | undefined;
	readonly arrayIdentifierName: string;
	readonly declarator: ESTree.VariableDeclarator;
	readonly hasRemovedComment: boolean;
	readonly hasUnsafeArgument: boolean;
	readonly literalText: string;
	readonly pushStatements: ReadonlyArray<ESTree.ExpressionStatement>;
	readonly readsArray: boolean;
	readonly statement: ESTree.VariableDeclaration;
}

interface PushScanResult {
	readonly argumentParts: ReadonlyArray<string>;
	readonly firstPushStart: number;
	readonly hasUnsafeArgument: boolean;
	readonly lastPushEnd: number;
	readonly nextIndex: number;
	readonly pushStatements: ReadonlyArray<ESTree.ExpressionStatement>;
	readonly readsArray: boolean;
}

type NoArrayConstructorElementsMessageId =
	| "avoidConstructorEnumeration"
	| "avoidLengthConstructorInStandard"
	| "avoidSingleArgumentConstructor"
	| "collapseArrayPushInitialization"
	| "preferNewArrayForEmptyArray"
	| "requireExplicitGenericOnNewArray"
	| "suggestArrayFromLength"
	| "suggestArrayLiteral"
	| "suggestCollapseArrayPushInitialization";

interface NoArrayConstructorElementsContext {
	readonly report: (diagnostic: Diagnostic<NoArrayConstructorElementsMessageId>) => void;
	readonly sourceCode: SourceCode;
}

const DEFAULT_OPTIONS: Required<NoArrayConstructorElementsOptions> = {
	environment: ROBLOX_TS,
	requireExplicitGenericOnNewArray: true,
	requireNewArrayForAnnotatedEmptyArray: true,
};

function extractElementTypeFromArrayAnnotation(typeNode: ESTree.TSType, sourceCode: SourceCode): string | undefined {
	if (!isTsTypeReference(typeNode) || !isIdentifier(typeNode.typeName)) return undefined;
	if (typeNode.typeName.name !== "Array" && typeNode.typeName.name !== "ReadonlyArray") return undefined;
	if (typeNode.typeArguments?.params.length !== 1) return undefined;

	const [elementType] = typeNode.typeArguments.params;
	/* v8 ignore next -- @preserve params.length === 1 guarantees an element type node. */
	return elementType === undefined ? undefined : sourceCode.getText(elementType);
}

const IS_ANNOTATION = /:\s*(?:Array<.+>|ReadonlyArray<.+>)\s*=/u;

function hasArrayAnnotationInAssignmentPatternText(assignmentText: string): boolean {
	return IS_ANNOTATION.exec(assignmentText) !== null;
}

function getBindingTypeAnnotation(bindingName: BindingName): ESTree.TSTypeAnnotation | undefined {
	if (isIdentifier(bindingName)) return bindingName.typeAnnotation ?? undefined;
	/* v8 ignore next -- @preserve parser currently exposes contextual annotations on identifiers and object patterns here. */
	if (isArrayPattern(bindingName)) return bindingName.typeAnnotation ?? undefined;
	/* v8 ignore next -- @preserve parser currently exposes contextual annotations on identifiers and object patterns here. */
	if (isObjectPattern(bindingName)) return bindingName.typeAnnotation ?? undefined;
	/* v8 ignore next -- @preserve callers pass parser binding nodes that can carry contextual annotations. */
	return undefined;
}

function hasContextualArrayAnnotation(node: ESTree.NewExpression, sourceCode: SourceCode): boolean {
	const { parent } = node;

	if (isVariableDeclarator(parent) && parent.init === node) {
		const typeAnnotation = getBindingTypeAnnotation(parent.id);
		if (typeAnnotation === undefined) return false;
		return extractElementTypeFromArrayAnnotation(typeAnnotation.typeAnnotation, sourceCode) !== undefined;
	}

	if (isAssignmentPattern(parent) && parent.right === node) {
		return hasArrayAnnotationInAssignmentPatternText(sourceCode.getText(parent));
	}

	if (
		isPropertyDefinition(parent) &&
		parent.value === node &&
		parent.typeAnnotation !== undefined &&
		parent.typeAnnotation !== null
	) {
		return extractElementTypeFromArrayAnnotation(parent.typeAnnotation.typeAnnotation, sourceCode) !== undefined;
	}

	if (isTsAsExpression(parent) && parent.expression === node) {
		return extractElementTypeFromArrayAnnotation(parent.typeAnnotation, sourceCode) !== undefined;
	}

	if (isTsTypeAssertion(parent) && parent.expression === node) {
		return extractElementTypeFromArrayAnnotation(parent.typeAnnotation, sourceCode) !== undefined;
	}

	return false;
}

function isReadonlyArrayAnnotation(typeAnnotation?: ESTree.TSTypeAnnotation): boolean {
	if (typeAnnotation === undefined) return false;
	const { typeAnnotation: annotationType } = typeAnnotation;
	if (!isTsTypeReference(annotationType) || !isIdentifier(annotationType.typeName)) return false;
	return annotationType.typeName.name === "ReadonlyArray";
}

function isDefinitelyNonNumericExpression(expression: ESTree.Expression): boolean {
	const unwrapped = stripExpressionWrappers(expression);
	if (isLiteral(unwrapped) && "value" in unwrapped) return !Predicate.isNumber(unwrapped.value);

	if (
		isArrayExpression(unwrapped) ||
		isObjectExpression(unwrapped) ||
		isAnyFunction(unwrapped) ||
		isClass(unwrapped)
	) {
		return true;
	}

	if (isTemplateLiteral(unwrapped)) return unwrapped.expressions.length === 0;

	if (isUnaryExpression(unwrapped)) return unwrapped.operator === "void" || unwrapped.operator === "typeof";

	return false;
}

function getPushCallForIdentifier(
	expression: ESTree.Expression,
	identifierName: string,
): ESTree.CallExpression | undefined {
	const unwrapped = stripExpressionWrappers(expression);
	if (
		!isCallExpression(unwrapped) ||
		unwrapped.optional ||
		!isMemberExpression(unwrapped.callee) ||
		unwrapped.callee.optional ||
		!isIdentifierNamed(unwrapped.callee.object, identifierName)
	) {
		return undefined;
	}

	return getMemberPropertyName(unwrapped.callee) === "push" ? unwrapped : undefined;
}

function containsLaterPushCall(
	statements: ReadonlyArray<ProgramStatement>,
	startIndex: number,
	identifierName: string,
): boolean {
	for (let index = startIndex; index < statements.length; index += 1) {
		const statement = statements[index];
		if (statement === undefined || !isExpressionStatement(statement)) continue;
		if (getPushCallForIdentifier(statement.expression, identifierName) !== undefined) return true;
	}

	return false;
}

function buildArrayLiteralFromArguments(argumentsList: ReadonlyArray<ESTree.Argument>, sourceCode: SourceCode): string {
	const parts = new Array<string>();
	let size = 0;

	for (const argument of argumentsList) {
		if (isSpreadElement(argument)) {
			parts[size++] = `...${getListElementText(sourceCode, argument.argument)}`;
			continue;
		}

		parts[size++] = getListElementText(sourceCode, argument);
	}

	return `[${parts.join(", ")}]`;
}

function createCollapseFixes(
	fixer: Fixer,
	sourceCode: SourceCode,
	{ annotationText, declarator, literalText: arrayLiteralText, pushStatements }: PushCollapseCandidate,
): Array<Fix> {
	/* v8 ignore next -- @preserve caller only builds fixes after a new Array initializer and at least one push. */
	if (declarator.init === null || pushStatements.length === 0) {
		return [];
	}

	const [firstPushStatement] = pushStatements;
	const lastPushStatement = pushStatements.at(-1);
	/* v8 ignore next -- @preserve destructuring mirrors the guarded non-empty pushStatements invariant. */
	if (firstPushStatement === undefined || lastPushStatement === undefined) {
		return [];
	}

	let [collapseStart] = firstPushStatement.range;
	while (collapseStart > 0) {
		const previousCharacter = sourceCode.text[collapseStart - 1];
		if (previousCharacter === " " || previousCharacter === "\t") {
			collapseStart -= 1;
			continue;
		}

		/* v8 ignore next -- @preserve whitespace trimming fallback depends on exact parser ranges. */
		if (previousCharacter === "\n") {
			collapseStart -= 1;
		}

		break;
	}

	const fixes = [
		fixer.replaceText(declarator.init, arrayLiteralText),
		fixer.removeRange([collapseStart, lastPushStatement.range[1]]),
	];

	// Later uses would see the literal's inferred type instead of the generic.
	if (annotationText !== undefined) {
		fixes.push(fixer.insertTextAfter(declarator.id, annotationText));
	}

	return fixes;
}

function reportArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	options: Required<NoArrayConstructorElementsOptions>,
): void {
	const { sourceCode } = context;

	if (node.arguments.length === 0) {
		reportEmptyArrayConstructor(context, node, options);
		return;
	}

	if (node.arguments.length > 1) {
		reportMultiArgumentArrayConstructor(context, node, options);
		return;
	}

	reportSingleArgumentArrayConstructor(context, node, options, sourceCode);
}

function reportEmptyArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	options: Required<NoArrayConstructorElementsOptions>,
): void {
	if (!options.requireExplicitGenericOnNewArray) return;

	const hasTypeArguments =
		node.typeArguments !== undefined && node.typeArguments !== null && node.typeArguments.params.length > 0;

	if (hasTypeArguments || hasContextualArrayAnnotation(node, context.sourceCode)) return;

	context.report({
		messageId: "requireExplicitGenericOnNewArray",
		node,
	});
}

function reportAnnotatedEmptyArray(
	context: NoArrayConstructorElementsContext,
	node: ESTree.VariableDeclarator,
	options: Required<NoArrayConstructorElementsOptions>,
): void {
	const { sourceCode } = context;

	if (!options.requireNewArrayForAnnotatedEmptyArray || !isIdentifier(node.id)) return;

	const typeAnnotation = getBindingTypeAnnotation(node.id);
	const initializer = node.init;
	if (
		typeAnnotation === undefined ||
		isReadonlyArrayAnnotation(typeAnnotation) ||
		!isArrayExpression(initializer) ||
		initializer.elements.length > 0
	) {
		return;
	}

	const elementType = extractElementTypeFromArrayAnnotation(typeAnnotation.typeAnnotation, sourceCode);
	// The fix rewrites the initializer to `new Array<...>()`, which only
	// means the global constructor when `Array` is not shadowed.
	if (elementType === undefined || hasShadowedBinding(sourceCode, node.id, "Array")) return;

	if (
		sourceCode.getCommentsInside(typeAnnotation).length > 0 ||
		sourceCode.getCommentsInside(initializer).length > 0
	) {
		context.report({ messageId: "preferNewArrayForEmptyArray", node });
		return;
	}

	context.report({
		fix(fixer) {
			return [fixer.remove(typeAnnotation), fixer.replaceText(initializer, `new Array<${elementType}>()`)];
		},
		messageId: "preferNewArrayForEmptyArray",
		node,
	});
}

function reportMultiArgumentArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	options: Required<NoArrayConstructorElementsOptions>,
): void {
	const [firstArgument] = node.arguments;
	/* v8 ignore next -- @preserve caller routes here only when arguments.length > 1. */
	if (firstArgument === undefined) return;

	if (
		!isSpreadElement(firstArgument) &&
		options.environment === ROBLOX_TS &&
		!isDefinitelyNonNumericExpression(firstArgument)
	) {
		return;
	}

	const literalText = buildArrayLiteralFromArguments(node.arguments, context.sourceCode);
	const hasSpread = node.arguments.some(isSpreadElement);

	if (!hasSpread) {
		context.report({
			fix(fixer) {
				return fixer.replaceText(node, literalText);
			},
			messageId: "avoidConstructorEnumeration",
			node,
		});
		return;
	}

	context.report({
		messageId: "avoidConstructorEnumeration",
		node,
		suggest: [
			{
				fix(fixer): FixReturn {
					return fixer.replaceText(node, literalText);
				},
				messageId: "suggestArrayLiteral",
			},
		],
	});
}

function reportSingleArgumentArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	options: Required<NoArrayConstructorElementsOptions>,
	sourceCode: SourceCode,
): void {
	const [firstArgument] = node.arguments;
	/* v8 ignore next -- @preserve caller routes here only when arguments.length === 1. */
	if (firstArgument === undefined) return;

	if (isSpreadElement(firstArgument)) {
		reportSpreadArrayConstructor(context, node, getListElementText(sourceCode, firstArgument.argument));
		return;
	}

	if (!isDefinitelyNonNumericExpression(firstArgument)) {
		reportLengthArrayConstructor(context, node, options, getListElementText(sourceCode, firstArgument));
		return;
	}

	const singleElementLiteral = `[${getListElementText(sourceCode, firstArgument)}]`;
	context.report({
		fix(fixer) {
			return fixer.replaceText(node, singleElementLiteral);
		},
		messageId: "avoidSingleArgumentConstructor",
		node,
	});
}

function reportSpreadArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	argumentText: string,
): void {
	context.report({
		messageId: "avoidSingleArgumentConstructor",
		node,
		suggest: [
			{
				fix(fixer): FixReturn {
					return fixer.replaceText(node, `[...${argumentText}]`);
				},
				messageId: "suggestArrayLiteral",
			},
		],
	});
}

function reportLengthArrayConstructor(
	context: NoArrayConstructorElementsContext,
	node: ESTree.NewExpression,
	options: Required<NoArrayConstructorElementsOptions>,
	lengthExpressionText: string,
): void {
	if (options.environment === ROBLOX_TS) return;

	context.report({
		messageId: "avoidLengthConstructorInStandard",
		node,
		suggest: [
			{
				fix(fixer): FixReturn {
					return fixer.replaceText(node, `Array.from({ length: ${lengthExpressionText} })`);
				},
				messageId: "suggestArrayFromLength",
			},
		],
	});
}

function isReferencedAfter(sourceCode: SourceCode, declarator: ESTree.VariableDeclarator, position: number): boolean {
	for (const variable of sourceCode.getDeclaredVariables(declarator)) {
		for (const reference of variable.references) {
			if (reference.identifier.range[0] >= position) return true;
		}
	}

	return false;
}

/**
 * Whether the collapse fix would delete a comment. The fix replaces the
 * initializer and removes everything from the first push to the last.
 *
 * @param sourceCode - The source code that owns the comments.
 * @param initializer - The `new Array()` expression the fix replaces.
 * @param firstPushStart - Where the first push statement starts.
 * @param lastPushEnd - Where the last push statement ends.
 * @returns Whether a comment sits in the text the fix rewrites.
 */
function hasCommentInCollapse(
	sourceCode: SourceCode,
	initializer: ESTree.NewExpression,
	firstPushStart: number,
	lastPushEnd: number,
): boolean {
	if (sourceCode.getCommentsInside(initializer).length > 0) return true;
	return hasCommentInRange(sourceCode, firstPushStart, lastPushEnd);
}

function getPushCollapseCandidate(
	sourceCode: SourceCode,
	statements: ReadonlyArray<ProgramStatement>,
	index: number,
): PushCollapseCandidate | undefined {
	const statement = statements[index];
	if (statement === undefined || !isVariableDeclaration(statement)) return undefined;
	if (statement.kind !== "const" && statement.kind !== "let") return undefined;
	const declarator = getSingleIdentifierDeclarator(statement);

	if (
		!isNewExpression(declarator?.init) ||
		!isGlobalArrayConstructor(sourceCode, declarator.init) ||
		declarator.init.arguments.length > 0 ||
		isReadonlyArrayAnnotation(getBindingTypeAnnotation(declarator.id))
	) {
		return undefined;
	}

	const arrayIdentifierName = declarator.id.name;
	const scan = scanPushStatements(sourceCode, statements, index + 1, arrayIdentifierName);
	if (scan.pushStatements.length === 0 || containsLaterPushCall(statements, scan.nextIndex, arrayIdentifierName)) {
		return undefined;
	}

	const { typeArguments } = declarator.init;
	const hasGeneric = typeArguments !== undefined && typeArguments !== null;
	const needsAnnotation =
		hasGeneric &&
		getBindingTypeAnnotation(declarator.id) === undefined &&
		isReferencedAfter(sourceCode, declarator, scan.lastPushEnd);

	return {
		annotationText: needsAnnotation ? `: Array${sourceCode.getText(typeArguments)}` : undefined,
		arrayIdentifierName,
		declarator,
		hasRemovedComment: hasCommentInCollapse(sourceCode, declarator.init, scan.firstPushStart, scan.lastPushEnd),
		hasUnsafeArgument: scan.hasUnsafeArgument,
		literalText: `[${scan.argumentParts.join(", ")}]`,
		pushStatements: scan.pushStatements,
		readsArray: scan.readsArray,
		statement,
	};
}

function scanPushStatements(
	sourceCode: SourceCode,
	statements: ReadonlyArray<ProgramStatement>,
	startIndex: number,
	arrayIdentifierName: string,
): PushScanResult {
	const pushStatements = new Array<ESTree.ExpressionStatement>();
	const argumentParts = new Array<string>();
	let firstPushStart = 0;
	let hasUnsafeArgument = false;
	let lastPushEnd = 0;
	let readsArray = false;
	let scanIndex = startIndex;
	let functions: ReadonlyMap<string, ESTree.Function> | undefined;

	while (scanIndex < statements.length) {
		const nextStatement = statements[scanIndex];
		if (nextStatement === undefined || !isExpressionStatement(nextStatement)) break;

		const pushCall = getPushCallForIdentifier(nextStatement.expression, arrayIdentifierName);
		if (pushCall === undefined || pushCall.arguments.length === 0) break;

		if (pushStatements.length === 0) {
			[firstPushStart] = nextStatement.range;
		}

		pushStatements.push(nextStatement);
		hasUnsafeArgument = appendPushArguments(sourceCode, pushCall, argumentParts) || hasUnsafeArgument;
		// A push that reads the array reads it before the literal exists. The
		// callee is the push itself, so it is skipped.
		functions ??= collectFunctionDeclarations(statements);
		readsArray =
			hasEagerIdentifierReference(pushCall, arrayIdentifierName, {
				functionDeclarations: functions,
				skippedNode: pushCall.callee,
			}) || readsArray;
		[, lastPushEnd] = nextStatement.range;
		scanIndex += 1;
	}

	return {
		argumentParts,
		firstPushStart,
		hasUnsafeArgument,
		lastPushEnd,
		nextIndex: scanIndex,
		pushStatements,
		readsArray,
	};
}

function appendPushArguments(
	sourceCode: SourceCode,
	pushCall: ESTree.CallExpression,
	argumentParts: Array<string>,
): boolean {
	let hasUnsafeArgument = false;
	for (const argument of pushCall.arguments) {
		if (isSpreadElement(argument)) {
			hasUnsafeArgument = true;
			argumentParts.push(`...${getListElementText(sourceCode, argument.argument)}`);
			continue;
		}

		if (!isExpressionSideEffectSafe(argument)) {
			hasUnsafeArgument = true;
		}

		argumentParts.push(getListElementText(sourceCode, argument));
	}

	return hasUnsafeArgument;
}

const noArrayConstructorElements = createRule("no-array-constructor-elements", "roblox", {
	create(context): Visitor {
		const [rawOptions] = context.options;
		const options = Predicate.isObject(rawOptions) ? { ...DEFAULT_OPTIONS, ...rawOptions } : { ...DEFAULT_OPTIONS };
		const { sourceCode } = context;

		function inspectPushCollapse(statements: ReadonlyArray<ProgramStatement>): void {
			for (let index = 0; index < statements.length; index += 1) {
				const candidate = getPushCollapseCandidate(sourceCode, statements, index);
				if (candidate === undefined) continue;

				// A push that reads the array would read it before the literal
				// exists, so there is no safe rewrite to offer. A rewrite would
				// also delete any comment in the code it removes.
				if (candidate.readsArray || candidate.hasRemovedComment) {
					context.report({
						messageId: "collapseArrayPushInitialization",
						node: candidate.statement,
					});
					continue;
				}

				if (!candidate.hasUnsafeArgument) {
					context.report({
						fix(fixer) {
							return createCollapseFixes(fixer, sourceCode, candidate);
						},
						messageId: "collapseArrayPushInitialization",
						node: candidate.statement,
					});
					continue;
				}

				context.report({
					messageId: "collapseArrayPushInitialization",
					node: candidate.statement,
					suggest: [
						{
							fix(fixer): FixReturn {
								return createCollapseFixes(fixer, sourceCode, candidate);
							},
							messageId: "suggestCollapseArrayPushInitialization",
						},
					],
				});
			}
		}

		return {
			BlockStatement(node): void {
				inspectPushCollapse(node.body);
			},

			NewExpression(node): void {
				if (!isGlobalArrayConstructor(sourceCode, node)) return;
				reportArrayConstructor(context, node, options);
			},

			Program(node): void {
				inspectPushCollapse(node.body);
			},

			VariableDeclarator(node): void {
				reportAnnotatedEmptyArray(context, node, options);
			},
		} satisfies Visitor;
	},
	meta: {
		docs: {
			description: "Disallow array constructor element forms and enforce roblox-ts-aware constructor patterns.",
		},
		fixable: "code",
		hasSuggestions: true,
		messages: {
			avoidConstructorEnumeration:
				"Do not use Array constructor enumeration arguments. Use an array literal instead.",
			avoidLengthConstructorInStandard:
				"Length-based Array constructor is not allowed in standard mode. Prefer Array.from({ length: n }).",
			avoidSingleArgumentConstructor:
				"Single-argument Array constructor form is not allowed here. Use an array literal instead.",
			collapseArrayPushInitialization:
				"Collapse new Array<T>() + consecutive .push(...) calls into a single array literal initializer.",
			preferNewArrayForEmptyArray:
				"Annotated empty array literals are not allowed. Use new Array<T>() so the generic is declared once.",
			requireExplicitGenericOnNewArray:
				"new Array() must use an explicit generic argument or a contextual Array<T>/ReadonlyArray<T> annotation.",
			suggestArrayFromLength: "Replace with Array.from({ length: value }).",
			suggestArrayLiteral: "Replace constructor form with an array literal.",
			suggestCollapseArrayPushInitialization:
				"Collapse constructor + push sequence into a single array literal initializer.",
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					environment: {
						default: ROBLOX_TS,
						description:
							"Array constructor environment mode: 'roblox-ts' allows new Array(length); 'standard' reports it.",
						enum: [ROBLOX_TS, STANDARD],
						type: "string",
					},
					requireExplicitGenericOnNewArray: {
						default: true,
						description:
							"When true, zero-argument new Array() requires explicit generic type arguments or contextual array typing.",
						type: "boolean",
					},
					requireNewArrayForAnnotatedEmptyArray: {
						default: true,
						description:
							"When true, an Array<T> annotation on an empty array literal must be rewritten as new Array<T>().",
						type: "boolean",
					},
				},
				type: "object",
			},
		],
		type: "problem",
	},
});

export default noArrayConstructorElements;
