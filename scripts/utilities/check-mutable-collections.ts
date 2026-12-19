import { access, realpath } from "node:fs/promises";
import nodePath from "node:path";
import process from "node:process";
import { SyntaxKind } from "tsrs/ast";
import {
	isArrayLiteralExpression,
	isArrayTypeNode,
	isArrowFunction,
	isAsExpression,
	isAwaitExpression,
	isBinaryExpression,
	isCallExpression,
	isCaseClause,
	isConditionalExpression,
	isConstructorDeclaration,
	isDeleteExpression,
	isElementAccessExpression,
	isExportDeclaration,
	isExpressionStatement,
	isForInStatement,
	isForOfStatement,
	isFunctionDeclaration,
	isFunctionExpression,
	isFunctionLikeDeclaration,
	isGetAccessorDeclaration,
	isIdentifier,
	isMethodDeclaration,
	isNamedExports,
	isNewExpression,
	isParameterDeclaration,
	isParenthesizedExpression,
	isParenthesizedTypeNode,
	isPostfixUnaryExpression,
	isPrefixUnaryExpression,
	isPropertyAccessExpression,
	isPropertyAssignment,
	isReturnStatement,
	isSatisfiesExpression,
	isSetAccessorDeclaration,
	isShorthandPropertyAssignment,
	isSpreadAssignment,
	isSpreadElement,
	isSwitchStatement,
	isTaggedTemplateExpression,
	isThrowStatement,
	isTypeAssertion,
	isTypeReferenceNode,
	isUnionOrIntersectionTypeNode,
	isVariableDeclaration,
	isVariableStatement,
	isYieldExpression,
} from "tsrs/ast/is";
import { API, getSymbol, isObjectType, ObjectFlags, TypeFlags } from "tsrs/async";

import type {
	CallExpression,
	Identifier,
	LineAndCharacter,
	NewExpression,
	Node,
	ParameterDeclaration,
	SourceFile,
	TypeNode,
	VariableDeclaration,
} from "tsrs/ast";
import type { Project, Type as TsrsType } from "tsrs/async";

export type CollectionKind = "Array" | "Map" | "Set";

export type MutableCollectionRule = "mutable-array" | "mutable-map" | "mutable-set";

export interface MutableCollectionFinding {
	readonly name: string;
	readonly column: number;
	readonly file: string;
	readonly kind: CollectionKind;
	readonly length: number;
	readonly line: number;
	readonly message: string;
	readonly rule: MutableCollectionRule;
}

export interface CheckMutableCollectionsOptions {
	readonly files?: ReadonlyArray<string> | undefined;
	readonly project?: string | undefined;
}

const COLLECTION_KINDS: ReadonlyMap<string, CollectionKind> = new Map([
	["Array", "Array"],
	["Map", "Map"],
	["Set", "Set"],
]);

const RULES: Readonly<Record<CollectionKind, MutableCollectionRule>> = {
	Array: "mutable-array",
	Map: "mutable-map",
	Set: "mutable-set",
};

const READONLY_NAMES: Readonly<Record<CollectionKind, string>> = {
	Array: "ReadonlyArray",
	Map: "ReadonlyMap",
	Set: "ReadonlySet",
};

const MUTATING_METHODS: Readonly<Record<CollectionKind, ReadonlySet<string>>> = {
	Array: new Set(["copyWithin", "fill", "pop", "push", "reverse", "shift", "sort", "splice", "unshift"]),
	Map: new Set(["clear", "delete", "set"]),
	Set: new Set(["add", "clear", "delete"]),
};

const ASSIGNMENT_OPERATORS: ReadonlySet<SyntaxKind> = new Set([
	SyntaxKind.AmpersandAmpersandEqualsToken,
	SyntaxKind.AmpersandEqualsToken,
	SyntaxKind.AsteriskAsteriskEqualsToken,
	SyntaxKind.AsteriskEqualsToken,
	SyntaxKind.BarBarEqualsToken,
	SyntaxKind.BarEqualsToken,
	SyntaxKind.CaretEqualsToken,
	SyntaxKind.EqualsToken,
	SyntaxKind.GreaterThanGreaterThanEqualsToken,
	SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken,
	SyntaxKind.LessThanLessThanEqualsToken,
	SyntaxKind.MinusEqualsToken,
	SyntaxKind.PercentEqualsToken,
	SyntaxKind.PlusEqualsToken,
	SyntaxKind.QuestionQuestionEqualsToken,
	SyntaxKind.SlashEqualsToken,
]);

const VALUE_PARAMETER_PARENTS: ReadonlySet<SyntaxKind> = new Set([
	SyntaxKind.ArrowFunction,
	SyntaxKind.Constructor,
	SyntaxKind.FunctionDeclaration,
	SyntaxKind.FunctionExpression,
	SyntaxKind.GetAccessor,
	SyntaxKind.MethodDeclaration,
]);

const LIB_DECLARATION = /(?:^|\/)lib\.[^/]+\.d\.ts$/u;

const NULLISH_FLAGS = TypeFlags.Null | TypeFlags.Undefined;

type CandidateDeclarationNode = ParameterDeclaration | VariableDeclaration;

interface CandidateDeclaration {
	readonly declaration: CandidateDeclarationNode;
	readonly kind: CollectionKind;
	readonly nameNode: Identifier;
	readonly typeText: string;
}

export interface CheckMutableCollectionsResult {
	readonly filesChecked: number;
	readonly findings: Array<MutableCollectionFinding>;
}

export async function checkMutableCollectionsAsync(
	options: CheckMutableCollectionsOptions,
): Promise<CheckMutableCollectionsResult> {
	const projectPath = await resolveProjectPathAsync(options);
	const targetFiles = await resolveTargetFilesAsync(options.files);
	const api = new API();

	try {
		const projects = await loadProjectsAsync(api, projectPath);
		const findings = new Array<MutableCollectionFinding>();
		const seenFiles = new Set<string>();

		const perProject = await Promise.all(
			projects.map(async (project) => findInProjectAsync(project, targetFiles, seenFiles)),
		);

		let filesChecked = 0;

		for (const result of perProject) {
			filesChecked += result.filesChecked;

			for (const finding of result.findings) {
				findings.push(finding);
			}
		}

		return { filesChecked, findings: findings.toSorted(compareFindings) };
	} finally {
		await api.close();
	}
}

function compareFindings(a: MutableCollectionFinding, b: MutableCollectionFinding): number {
	if (a.file !== b.file) return a.file.localeCompare(b.file);

	if (a.line !== b.line) return a.line - b.line;

	return a.column - b.column;
}

async function resolveTargetFilesAsync(files?: ReadonlyArray<string>): Promise<ReadonlySet<string> | undefined> {
	if (files === undefined || files.length === 0) return undefined;

	return new Set(await Promise.all(files.map(async (file) => toCanonicalPathAsync(file))));
}

async function toCanonicalPathAsync(file: string): Promise<string> {
	const absolute = nodePath.resolve(file);

	return realpath(absolute).catch(() => absolute);
}

async function resolveProjectPathAsync(options: CheckMutableCollectionsOptions): Promise<string> {
	if (options.project !== undefined) return toCanonicalPathAsync(options.project);

	const firstFile = options.files?.[0];
	const startDirectory = firstFile === undefined ? process.cwd() : nodePath.dirname(nodePath.resolve(firstFile));

	return findTsconfigAsync(startDirectory);
}

async function doesFileExistAsync(filePath: string): Promise<boolean> {
	try {
		await access(filePath);
		return true;
	} catch {
		return false;
	}
}

function collectCandidateAncestors(startDirectory: string): Array<string> {
	const candidates = new Array<string>();
	let directory = startDirectory;

	while (true) {
		candidates.push(nodePath.join(directory, "tsconfig.json"));

		const parent = nodePath.dirname(directory);

		if (parent === directory) return candidates;

		directory = parent;
	}
}

async function findTsconfigAsync(startDirectory: string): Promise<string> {
	const candidates = collectCandidateAncestors(startDirectory);
	const exists = await Promise.all(candidates.map(async (candidate) => doesFileExistAsync(candidate)));
	const found = candidates[exists.indexOf(true)];

	if (found !== undefined) return found;

	throw new Error(`No tsconfig.json found at or above ${startDirectory}. Pass --project to choose one.`);
}

async function loadProjectsAsync(api: API, projectPath: string): Promise<Array<Project>> {
	const snapshot = await api.createSnapshot({ openProjects: [projectPath] });
	const configured = snapshot.getConfiguredProject(projectPath);

	if (configured === undefined) {
		return [...snapshot.getProjects()];
	}

	const projectReferences = configured.parsedCommandLine.projectReferences ?? [];

	if (configured.parsedCommandLine.fileNames.length > 0 || projectReferences.length === 0) {
		return [configured];
	}

	const referencedConfigs = projectReferences.map(({ path }) =>
		path.endsWith(".json") ? path : nodePath.join(path, "tsconfig.json"),
	);
	const referenceSnapshot = await api.createSnapshot({ openProjects: referencedConfigs });

	return [...referenceSnapshot.getProjects()];
}

function isExcludedFile(fileName: string): boolean {
	return fileName.includes(`${nodePath.sep}node_modules${nodePath.sep}`) || LIB_DECLARATION.test(fileName);
}

async function findInProjectAsync(
	project: Project,
	targetFiles: ReadonlySet<string> | undefined,
	seenFiles: Set<string>,
): Promise<CheckMutableCollectionsResult> {
	const fileNames = await project.program.getSourceFileNames();
	const canonicalNames = await Promise.all(
		fileNames.map(async (fileName) => ({ canonical: await toCanonicalPathAsync(fileName), fileName })),
	);
	const targetNames = new Array<string>();

	for (const { canonical, fileName } of canonicalNames) {
		if (targetFiles !== undefined && !targetFiles.has(canonical)) continue;

		if (seenFiles.has(canonical) || isExcludedFile(canonical)) continue;

		seenFiles.add(canonical);
		targetNames.push(fileName);
	}

	const perFile = await Promise.all(targetNames.map(async (fileName) => findInFileAsync(fileName, project)));

	return { filesChecked: targetNames.length, findings: perFile.flat() };
}

async function findInFileAsync(fileName: string, project: Project): Promise<Array<MutableCollectionFinding>> {
	const sourceFile = await project.program.getSourceFile(fileName);

	if (sourceFile === undefined || sourceFile.isDeclarationFile) {
		return [];
	}

	const exportedNames = collectExportedNames(sourceFile);
	const declarations = new Array<CandidateDeclarationNode>();

	visitDeclarations(sourceFile, (declaration) => {
		declarations.push(declaration);
	});

	const candidates = await Promise.all(
		declarations.map(async (declaration) => toCandidateAsync(declaration, project, exportedNames)),
	);
	const present = candidates.filter((candidate) => candidate !== undefined);
	const mutated = await Promise.all(
		present.map(async (candidate) => isDeclarationMutatedOrEscapedAsync(candidate, project)),
	);

	const findings = new Array<MutableCollectionFinding>();

	for (const [index, candidate] of present.entries()) {
		if (mutated[index] !== true) {
			findings.push(toFinding(candidate, sourceFile));
		}
	}

	return findings;
}

function collectExportedNames(sourceFile: SourceFile): ReadonlySet<string> {
	const names = new Set<string>();

	visitChildren(sourceFile, (node) => {
		if (!isExportDeclaration(node) || node.exportClause === undefined || !isNamedExports(node.exportClause)) return;

		for (const element of node.exportClause.elements) {
			names.add(element.propertyName?.text ?? element.name.text);
		}
	});

	return names;
}

function visitDeclarations(node: Node, visit: (declaration: CandidateDeclarationNode) => void): void {
	if (isParameterDeclaration(node) || isVariableDeclaration(node)) {
		visit(node);
	}

	visitChildren(node, (child) => {
		visitDeclarations(child, visit);
	});
}

function visitChildren(node: Node, visit: (child: Node) => void): void {
	node.forEachChild((child) => {
		visit(child);
	});
}

async function toCandidateAsync(
	declaration: CandidateDeclarationNode,
	project: Project,
	exportedNames: ReadonlySet<string>,
): Promise<CandidateDeclaration | undefined> {
	if (!isIdentifier(declaration.name) || isSkippedDeclaration(declaration, exportedNames)) return undefined;

	const type = await project.checker.getTypeAtLocation(declaration);
	const kind = await classifyTypeAsync(type, project);

	// An indexed-access or conditional annotation merely projects a type owned
	// elsewhere (`ESTree.JSXOpeningElement["attributes"]`); the author never
	// wrote the collection type that resolved here.
	if (kind === undefined || declaration.type === undefined || !doesAnnotationOwnCollection(declaration.type, kind)) {
		return undefined;
	}

	const annotationText = declaration.type.getText(declaration.getSourceFile());
	const resolvedText = await project.checker.typeToString(type);
	const typeText = annotationText.includes(kind) ? annotationText : resolvedText;

	return { declaration, kind, nameNode: declaration.name, typeText };
}

function doesAnnotationOwnCollection(typeNode: TypeNode, kind: CollectionKind): boolean {
	let current = typeNode;

	while (isParenthesizedTypeNode(current)) {
		current = current.type;
	}

	if (isTypeReferenceNode(current)) {
		// Only a reference that names the collection itself counts. An alias
		// (`type Steps = typeof isSteps.infer`) or a projection
		// (`ESTree.JSXOpeningElement["attributes"]`) is a type this
		// declaration does not own, even when it resolves to a lib collection.
		return current.typeName.getText().split(".").at(-1) === kind;
	}

	if (isArrayTypeNode(current)) return kind === "Array";

	if (isUnionOrIntersectionTypeNode(current)) {
		return current.types.some((inner) => doesAnnotationOwnCollection(inner, kind));
	}

	return false;
}

function isSkippedDeclaration(declaration: CandidateDeclarationNode, exportedNames: ReadonlySet<string>): boolean {
	if (isParameterDeclaration(declaration)) {
		// Setters and parameter properties are not ordinary parameters: a
		// setter's parameter is the incoming value, a parameter property is also
		// a field.
		// Contextually typed parameters own no written type either; the
		// annotation lives on the interface or signature they implement.
		// Parameters of a function *type* are type-level names, not values:
		// their parent is a FunctionType/signature node, never a real function.
		return (
			declaration.parent.kind === SyntaxKind.SetAccessor ||
			!VALUE_PARAMETER_PARENTS.has(declaration.parent.kind) ||
			declaration.type === undefined ||
			(declaration.getModifiers()?.length ?? 0) > 0 ||
			!doesParameterHaveBody(declaration)
		);
	}

	// An unannotated local never had a mutable type chosen for it: its type
	// flows from an initializer (`new Set(...)`, a literal, a call), and there
	// is no readonly spelling to prefer at the creation site.
	if (declaration.type === undefined) return true;

	if (isIdentifier(declaration.name) && exportedNames.has(declaration.name.text)) return true;

	// `export const xs = ...` — the binding is part of the module surface, and
	// references from other files are outside this file's reference list.
	const statement = declaration.parent.parent;

	return (
		isVariableStatement(statement) &&
		(statement.getModifiers()?.some((modifier) => modifier.kind === SyntaxKind.ExportKeyword) ?? false)
	);
}

function doesParameterHaveBody(declaration: ParameterDeclaration): boolean {
	let ancestor = declaration.parent;

	while (!isFunctionLikeDeclaration(ancestor) && ancestor.kind !== SyntaxKind.SourceFile) {
		ancestor = ancestor.parent;
	}

	if (isArrowFunction(ancestor)) return true;

	if (
		isFunctionDeclaration(ancestor) ||
		isFunctionExpression(ancestor) ||
		isMethodDeclaration(ancestor) ||
		isConstructorDeclaration(ancestor) ||
		isGetAccessorDeclaration(ancestor) ||
		isSetAccessorDeclaration(ancestor)
	) {
		return ancestor.body !== undefined;
	}

	// A signature without a body (declare, overload, interface, type literal):
	// the implementation lives elsewhere and may mutate its parameters.
	return false;
}

interface FindingSpan {
	readonly column: number;
	readonly length: number;
}

function typeSpanOnNameLine(
	candidate: CandidateDeclaration,
	sourceFile: SourceFile,
	namePosition: LineAndCharacter,
): FindingSpan | undefined {
	const typeNode = candidate.declaration.type;

	if (typeNode === undefined) return undefined;

	const typePosition = sourceFile.getLineAndCharacterOfPosition(typeNode.getStart(sourceFile));

	if (typePosition.line !== namePosition.line) return undefined;

	const text = typeNode.getText(sourceFile);
	const newlineIndex = text.indexOf("\n");
	const firstLineLength = newlineIndex === -1 ? text.length : newlineIndex;

	return {
		column: typePosition.character + 1,
		length: text.startsWith(candidate.kind) ? candidate.kind.length : firstLineLength,
	};
}

function toFinding(candidate: CandidateDeclaration, sourceFile: SourceFile): MutableCollectionFinding {
	const position = sourceFile.getLineAndCharacterOfPosition(candidate.nameNode.getStart(sourceFile));
	const span = typeSpanOnNameLine(candidate, sourceFile, position);

	return {
		name: candidate.nameNode.text,
		column: span?.column ?? position.character + 1,
		file: sourceFile.fileName,
		kind: candidate.kind,
		length: span?.length ?? candidate.nameNode.text.length,
		line: position.line + 1,
		message: `Prefer \`${READONLY_NAMES[candidate.kind]}\` over the outermost \`${candidate.kind}\` in the type of \`${candidate.nameNode.text}\` (\`${candidate.typeText}\`).`,
		rule: RULES[candidate.kind],
	};
}

async function classifyTypeAsync(type: TsrsType, project: Project): Promise<CollectionKind | undefined> {
	if (type.isErrorType() || (type.flags & (TypeFlags.Any | TypeFlags.Unknown)) !== 0) return undefined;

	if (type.isUnionType() || type.isIntersectionType()) {
		return classifyConstituentsAsync(await type.getTypes(), project);
	}

	return classifySingleTypeAsync(type, project);
}

async function classifyConstituentsAsync(
	types: ReadonlyArray<TsrsType>,
	project: Project,
): Promise<CollectionKind | undefined> {
	const present = types.filter((constituent) => (constituent.flags & NULLISH_FLAGS) === 0);
	const kinds = await Promise.all(present.map(async (constituent) => classifyTypeAsync(constituent, project)));

	if (kinds.some((kind) => kind === undefined)) return undefined;

	const [first] = kinds;

	return kinds.every((kind) => kind === first) ? first : undefined;
}

async function classifySingleTypeAsync(type: TsrsType, project: Project): Promise<CollectionKind | undefined> {
	if (!isObjectType(type) || (type.objectFlags & ObjectFlags.Tuple) !== 0) return undefined;

	const symbol = await type.getSymbol();
	if (symbol === undefined) return undefined;

	const kind = COLLECTION_KINDS.get(symbol.name);
	if (kind === undefined) return undefined;

	const declaration = await symbol.declarations[0]?.resolve(project);
	if (declaration === undefined) return undefined;

	// Only the standard library's own Array/Set/Map count. A user type that
	// happens to be named `Set` resolves to a user declaration and is skipped.
	return LIB_DECLARATION.test(declaration.getSourceFile().fileName) ? kind : undefined;
}

async function isDeclarationMutatedOrEscapedAsync(candidate: CandidateDeclaration, project: Project): Promise<boolean> {
	const symbol = await getSymbol(candidate.declaration);
	const { checker } = project;
	const references = await checker.getReferencesToSymbolInFile(candidate.nameNode.getSourceFile().fileName, symbol);
	const resolved = await Promise.all(references.map(async (handle) => handle.resolve(project)));
	const uses = await Promise.all(
		resolved.map(async (reference) =>
			reference === undefined || reference.pos === candidate.nameNode.pos
				? false
				: referenceUseEscapesAsync(reference, candidate.kind, project),
		),
	);

	return uses.some(Boolean);
}

async function referenceUseEscapesAsync(reference: Node, kind: CollectionKind, project: Project): Promise<boolean> {
	let node = reference;
	let { parent } = node;

	while (isTransparentWrapper(parent)) {
		node = parent;
		({ parent } = parent);
	}

	if (isPropertyAccessExpression(parent)) return node === parent.expression && propertyAccessMutates(parent, kind);
	if (isElementAccessExpression(parent)) return node === parent.expression && doesElementAccessMutate(parent);
	if (isBinaryExpression(parent)) return ASSIGNMENT_OPERATORS.has(parent.operatorToken.kind) && parent.left !== node;
	if (isCallExpression(parent) || isNewExpression(parent)) return callArgumentEscapesAsync(parent, node, project);
	if (isReturnStatement(parent) || isYieldExpression(parent) || isTaggedTemplateExpression(parent)) return true;
	if (isArrowFunction(parent)) return parent.body === node;
	if (isVariableDeclaration(parent)) return parent.initializer === node && isIdentifier(parent.name);

	if (
		isPropertyAssignment(parent) ||
		isShorthandPropertyAssignment(parent) ||
		isArrayLiteralExpression(parent) ||
		isConditionalExpression(parent)
	) {
		return true;
	}

	// A use this checker does not understand might hand the collection to
	// code that mutates it. Stay silent rather than suggest a wrong edit.
	return !isKnownSafeParent(parent);
}

function isKnownSafeParent(parent: Node): boolean {
	return (
		isSpreadElement(parent) ||
		isSpreadAssignment(parent) ||
		isAwaitExpression(parent) ||
		isThrowStatement(parent) ||
		isPrefixUnaryExpression(parent) ||
		isPostfixUnaryExpression(parent) ||
		isExpressionStatement(parent) ||
		isSwitchStatement(parent) ||
		isCaseClause(parent) ||
		isForOfStatement(parent) ||
		isForInStatement(parent)
	);
}

function isTransparentWrapper(node: Node): boolean {
	return (
		isAsExpression(node) || isParenthesizedExpression(node) || isSatisfiesExpression(node) || isTypeAssertion(node)
	);
}

function isWriteThrough(propertyAccess: Node): boolean {
	const grandparent = propertyAccess.parent;

	return (
		isBinaryExpression(grandparent) &&
		ASSIGNMENT_OPERATORS.has(grandparent.operatorToken.kind) &&
		grandparent.left === propertyAccess
	);
}

function propertyAccessMutates(propertyAccess: Node, kind: CollectionKind): boolean {
	return (
		!isPropertyAccessExpression(propertyAccess) ||
		isWriteThrough(propertyAccess) ||
		MUTATING_METHODS[kind].has(propertyAccess.name.text)
	);
}

function doesElementAccessMutate(propertyAccess: Node): boolean {
	if (!isElementAccessExpression(propertyAccess) || isWriteThrough(propertyAccess)) return true;

	const grandparent = propertyAccess.parent;

	if (isDeleteExpression(grandparent)) return true;

	return (
		(isPrefixUnaryExpression(grandparent) || isPostfixUnaryExpression(grandparent)) &&
		(grandparent.operator === SyntaxKind.MinusMinusToken || grandparent.operator === SyntaxKind.PlusPlusToken)
	);
}

async function callArgumentEscapesAsync(
	call: CallExpression | NewExpression,
	node: Node,
	project: Project,
): Promise<boolean> {
	if (call.expression === node) return false;

	const argumentList = call.arguments ?? [];
	let argumentIndex = -1;

	for (const [index, argument] of argumentList.entries()) {
		if (argument === node) {
			argumentIndex = index;
			break;
		}
	}

	if (argumentIndex === -1 || isSpecialCalleeEscaping(call, argumentIndex)) return true;

	const { checker } = project;
	const signature = await checker.getResolvedSignature(call);

	if (await checker.isUnknownSignature(signature)) return true;

	const parameters = await signature.getParameters();
	if (parameters.length === 0) return true;

	const parameter = parameters[Math.min(argumentIndex, parameters.length - 1)];
	if (parameter === undefined) return true;

	const declaration = await parameter.declarations[0]?.resolve(project);
	if (declaration === undefined) return true;

	// A rest parameter collects its arguments into a fresh array; mutating that
	// array does not mutate the collection that was passed in.
	if (isParameterDeclaration(declaration) && declaration.dotDotDotToken !== undefined) return false;

	const parameterType = await checker.getTypeAtLocation(declaration);
	if (parameterType.isErrorType() || (parameterType.flags & TypeFlags.Any) !== 0) return true;

	return (await classifyTypeAsync(parameterType, project)) !== undefined;
}

function isSpecialCalleeEscaping(call: Node, argumentIndex: number): boolean {
	if (argumentIndex !== 0 || !isCallExpression(call) || !isPropertyAccessExpression(call.expression)) return false;

	const callee = call.expression;
	if (callee.name.text === "call" || callee.name.text === "bind") return true;

	return (
		callee.name.text === "apply" ||
		(callee.name.text === "assign" && isIdentifier(callee.expression) && callee.expression.text === "Object")
	);
}
