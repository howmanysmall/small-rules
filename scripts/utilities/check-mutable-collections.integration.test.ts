import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import nodePath from "node:path";
import { describe, it } from "vitest";

import { checkMutableCollectionsAsync } from "./check-mutable-collections";

import type { MutableCollectionFinding } from "./check-mutable-collections";

const TSCONFIG = `{
	"compilerOptions": {
		"lib": ["ESNext"],
		"module": "ESNext",
		"moduleResolution": "bundler",
		"noEmit": true,
		"strict": true,
		"target": "ESNext"
	},
	"include": ["fixture.ts"]
}`;

interface Fixture {
	readonly directory: string;
	readonly project: string;
	readonly source: string;
}

async function createFixtureAsync(source: string): Promise<Fixture> {
	const directory = await mkdtemp(nodePath.join(tmpdir(), "small-rules-mutable-collections-"));

	const project = nodePath.join(directory, "tsconfig.json");
	const fixturePath = nodePath.join(directory, "fixture.ts");

	await writeFile(project, `${TSCONFIG}\n`, "utf8");

	await writeFile(fixturePath, source, "utf8");

	return { directory, project, source: fixturePath };
}

type OnTestFinished = (cleanup: () => Promise<void>) => void;

async function checkAsync(source: string, onTestFinished: OnTestFinished): Promise<Array<MutableCollectionFinding>> {
	const fixture = await createFixtureAsync(source);

	onTestFinished(async () => rm(fixture.directory, { force: true, recursive: true }));

	const { findings } = await checkMutableCollectionsAsync({ files: [fixture.source], project: fixture.project });

	return findings;
}

const FIXTURE = `export declare function takeMutable(target: Set<string>): void;
export declare function takeReadonly(target: ReadonlySet<string>): void;
export declare function takeAnything<T>(value: T): T;

export function readOnlyArray(values: Array<number>): number {
	return values.map((value) => value + 1).length;
}

export function mutatedArray(values: number[]): void {
	values.push(4);
}

export function indexWrittenArray(values: number[]): void {
	values[0] = 4;
}

export function copiedSortedArray(values: number[]): number[] {
	return [...values].sort((a, b) => a - b);
}

export function sortedInPlace(values: number[]): number[] {
	return values.sort((a, b) => a - b);
}

export function readOnlySet(values: Set<string>): boolean {
	return values.has("a");
}

export function escapedSet(values: Set<string>): void {
	takeMutable(values);
}

export function readOnlyConsumerSet(values: Set<string>): boolean {
	takeReadonly(values);
	return values.size === 1;
}

export function genericSet(values: Set<string>): Set<string> {
	return takeAnything(values);
}

export function readOnlyMap(values: Map<string, number>): number | undefined {
	return values.get("a");
}

export function mutatedMap(values: Map<string, number>): void {
	values.set("a", 1);
}

type StringSet = Set<string>;

export function aliasedSet(values: StringSet): boolean {
	return values.has("a");
}

export interface ShadowedSet {
	readonly x: number;
}

export interface AttributesHolder {
	readonly items: Array<string>;
}

export function indexedAccessItems(items: AttributesHolder["items"]): number {
	return items.length;
}

export function shadowedSet(values: ShadowedSet): number {
	return values.x;
}

export function returnedSet(values: Set<string>): Set<string> {
	return values;
}

export function tupleParam(pair: readonly [number, string]): number {
	return pair[0];
}

export function mutableTuple(pair: [number, string]): number {
	pair[0] = 3;
	return pair[0];
}

export function optionalSet(values?: Set<string>): boolean {
	return values?.has("a") ?? false;
}

export function mixedUnion(values: Set<string> | Map<string, number>): boolean {
	return values instanceof Set;
}

export function callInferredLocal(): number {
	const values = ["a", "b"].filter((value) => value.length > 0).toSorted();

	return values.length;
}

export function walkWithCallback(
	node: string,
	pushChildren: (current: string, worklist: Array<string>) => void,
): void {
	const worklist = [node];

	for (const current of worklist) {
		pushChildren(current, worklist);
	}
}

export function inferredLocals(): number {
	const numbers = [1, 2, 3];
	const labels = new Set(["a"]);
	const alias = numbers;

	alias.push(4);

	return numbers.length + labels.size;
}

export class Holder {
	readonly items = new Set<string>();

	addAll(): void {
		for (const item of this.items) {
			this.items.add(item);
		}
	}
}
`;

describe("check-mutable-collections", () => {
	it("should report mutable collections that are never mutated or escaped, and nothing else", async ({
		expect,
		onTestFinished,
	}) => {
		expect.assertions(3);

		const findings = await checkAsync(FIXTURE, onTestFinished);

		expect(
			findings.map(({ name, kind }) => `${name}:${kind}`).toSorted((a, b) => a.localeCompare(b)),
		).toStrictEqual([
			"values:Array",
			"values:Array",
			"values:Map",
			"values:Set",
			"values:Set",
			"values:Set",
			"values:Set",
		]);

		expect(
			findings.some(({ message }) =>
				message.startsWith("Prefer `ReadonlyArray` over the outermost `Array` in the type of `values`"),
			),
		).toBe(true);

		expect(
			findings.some(({ message }) =>
				message.startsWith("Prefer `ReadonlySet` over the outermost `Set` in the type of `values`"),
			),
		).toBe(true);
	});

	it("should report an annotated local that is only read, at its declaration name", async ({
		expect,
		onTestFinished,
	}) => {
		expect.assertions(1);

		const findings = await checkAsync(
			"export function total(): number {\n\tconst numbers: Array<number> = [1, 2, 3];\n\treturn numbers.length;\n}\n",
			onTestFinished,
		);

		expect(findings).toStrictEqual([
			expect.objectContaining({
				name: "numbers",
				column: 17,
				kind: "Array",
				length: 5,
				line: 2,
				message:
					"Prefer `ReadonlyArray` over the outermost `Array` in the type of `numbers` (`Array<number>`).",
			}),
		]);
	});

	it("should report nothing for a file with no mutable collections", async ({ expect, onTestFinished }) => {
		expect.assertions(1);

		const findings = await checkAsync("export function answer(): number {\n\treturn 42;\n}\n", onTestFinished);

		expect(findings).toStrictEqual([]);
	});
});
