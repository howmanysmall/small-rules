// biome-ignore-all lint/suspicious/noExplicitAny: tsrs is slop
import "@total-typescript/ts-reset";

// tsrs-lint ignores script-style global augmentations, so ts-reset's
// json-parse augmentation never reaches its program. Restating it as a module
// augmentation makes it visible there.
declare global {
	interface JSON {
		// oxlint-disable-next-line small-rules/no-unknown-returns -- mirrors @total-typescript/ts-reset
		parse(text: string, reviver?: (this: any, key: string, value: any) => any): unknown;
	}
}
