import type { Table } from "./types.ts";

// APIs added in TypeScript's "es2025" lib, written into the lib copies.

export default {
	"RegExp.escape": { signatures: ["(string: string): RegExpSource"] },
	// As the other typed arrays' in packages-private/tables/src/es2024.ts.
	"Float16Array#findIndex": {
		signatures: ["(predicate: (value: number, index: number, obj: this) => boolean, thisArg?: any): SafeInteger"],
	},
	"Float16Array#indexOf": { signatures: ["(searchElement: number, fromIndex?: number): SafeInteger"] },
	"Float16Array#lastIndexOf": { signatures: ["(searchElement: number, fromIndex?: number): SafeInteger"] },
	"Float16Array#findLastIndex": {
		signatures: ["(predicate: (value: number, index: number, array: this) => unknown, thisArg?: any): SafeInteger"],
	},
	"Intl.DurationFormat.supportedLocalesOf": {
		signatures: [
			"(locales?: LocalesArgument, options?: { localeMatcher?: DurationFormatLocaleMatcher }): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.DurationFormat#resolvedOptions": {
		signatures: ["(): ResolvedDurationFormatOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
} satisfies Table;
