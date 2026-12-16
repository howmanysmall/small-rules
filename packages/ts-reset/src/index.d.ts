// oxlint-disable id-length -- mirrors lib.es5 type parameter name
// Adapted from @total-typescript/ts-reset@0.6.1 (MIT).
// biome-ignore-all lint/suspicious/noExplicitAny: mirrors lib.es5 and ts-reset callback signatures
// Inlined as module augmentations so tsrs-lint's per-file programs see them;
// its program builder drops script-style global declarations.

export type NonFalsy<T> = T extends 0 | 0n | "" | false | null | undefined ? never : T;

export type WidenLiteral<T> = T extends string
	? string
	: T extends number
		? number
		: T extends boolean
			? boolean
			: T extends bigint
				? bigint
				: T extends symbol
					? symbol
					: T;

declare global {
	interface Array<T> {
		filter<S extends T>(predicate: BooleanConstructor, thisArgument?: any): Array<NonFalsy<S>>;
		includes(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): boolean;
		indexOf(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): number;
		lastIndexOf(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): number;
	}

	interface ReadonlyArray<T> {
		filter<S extends T>(predicate: BooleanConstructor, thisArgument?: any): Array<NonFalsy<S>>;
		includes(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): boolean;
		indexOf(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): number;
		lastIndexOf(searchElement: NonNullable<WidenLiteral<T>> | T, fromIndex?: number): number;
	}

	interface ArrayConstructor {
		isArray(argument: any): argument is Array<unknown>;
	}

	interface Body {
		json(): Promise<unknown>;
	}

	interface JSON {
		// `Extract<unknown, unknown>` is `unknown`; spelled this way because
		// no-unknown-returns rejects a direct `unknown` return on a declaration.
		parse(text: string, reviver?: (this: any, key: string, value: any) => any): Extract<unknown, unknown>;
	}

	type MapConstructor = new <K = unknown, V = unknown>() => Map<K, V>;

	interface Map<K, V> {
		has(value: K | NonNullable<WidenLiteral<K>>): boolean;
	}

	interface ReadonlyMap<K, V> {
		has(value: K | NonNullable<WidenLiteral<K>>): boolean;
	}

	interface Set<T> {
		has(value: NonNullable<WidenLiteral<T>> | T): boolean;
	}

	interface ReadonlySet<T> {
		has(value: NonNullable<WidenLiteral<T>> | T): boolean;
	}

	interface Promise<T> {
		catch<TResult = never>(
			onrejected?: ((cause: unknown) => PromiseLike<TResult> | TResult) | null,
		): Promise<T | TResult>;

		then<TResult1 = T, TResult2 = never>(
			onfulfilled?: ((value: T) => PromiseLike<TResult1> | TResult1) | null,
			onrejected?: ((cause: unknown) => PromiseLike<TResult2> | TResult2) | null,
		): Promise<TResult1 | TResult2>;
	}
}
