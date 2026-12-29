import type { Table } from "./types.ts";

// APIs in TypeScript's "es2024" lib and below, written into the lib copies.

export const prelude = `
// The primitive under a brand. Unbranded types, literal unions included, stay as they are.
type Unbranded<T> = T extends string & BrandTags<string>
	? string
	: T extends number & BrandTags<string>
		? number
		: T extends bigint & BrandTags<string>
			? bigint
			: T;
`;

const integerIfFinite = { signatures: ["(x: Finite): Integer"] };
const arraySearch = (returns: string) => ({
	signatures: [
		`(searchElement: Unbranded<T>, fromIndex?: number): ${returns}`,
		`(searchElement: T, fromIndex?: number): ${returns}`,
	],
});
const safeInteger = (parameters: string) => ({ signatures: [`(${parameters}): SafeInteger`] });
// Each typed array declares its own findIndex() and findLastIndex(). The bigint arrays name
// themselves in findIndex()'s predicate, where the others say "this".
const typedArraySearch = (name: string, value = "number", self = "obj: this") => ({
	[`${name}#findIndex`]: safeInteger(
		`predicate: (value: ${value}, index: number, ${self}) => boolean, thisArg?: any`,
	),
	[`${name}#findLastIndex`]: safeInteger(
		`predicate: (value: ${value}, index: number, array: this) => unknown, thisArg?: any`,
	),
});
// Not for Uint8Array: Buffer overrides its indexOf() and lastIndexOf(), and upstream's @types/node,
// which a project can use with the lib copies, returns a plain number from them. Its Buffer would
// stop being a Uint8Array (packages-private-test/stock-node). The @types/node copy brands Buffer's own.
const typedArrayIndexOf = (name: string, value = "number") => ({
	[`${name}#indexOf`]: safeInteger(`searchElement: ${value}, fromIndex?: number`),
	[`${name}#lastIndexOf`]: safeInteger(`searchElement: ${value}, fromIndex?: number`),
});
// A time value: NaN for an invalid date, else an integer within ±8.64e15, so a safe one.
const timeValue = (parameters: string) => ({
	signatures: [`(${parameters}): ValidEpochMilliseconds | NaN`],
});

// What an `unknown` that upstream types `any` says in API.md.
const check = "`unknown` rather than `any`: check the value before using it.";
const implemented = "What the runtime gets back is `unknown` rather than `any`; any function still fits.";

// What ts-reset's filter-boolean does: Boolean as the predicate keeps only the truthy values.
const filterBoolean = {
	comment: '`filter(Boolean)` leaves out the falsy types: `false`, `0`, `0n`, `""`, `null` and `undefined`.',
	signatures: [
		'(predicate: BooleanConstructor, thisArg?: any): Exclude<T, false | 0 | 0n | "" | null | undefined>[]',
	],
};

export default {
	"Date.now": {
		comment: "Always a valid time value: an integer within ±8.64e15, so a safe one.",
		signatures: ["(): ValidEpochMilliseconds"],
	},
	"Date.parse": {
		comment: "NaN carries no unit, so a time value can't be used as one until a check drops NaN.",
		...timeValue("s: string"),
	},
	"Date.UTC": timeValue(
		"year: number, monthIndex?: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number",
	),
	"Date#getTime": timeValue(""),
	"Date#valueOf": timeValue(""),
	"Date#toISOString": {
		comment: "Throws a RangeError for an invalid date, so the brand always holds.",
		signatures: ["(): IsoUtcString"],
	},
	"Date#toJSON": {
		comment: "null for an invalid date.",
		corrects: "Upstream types the result as a string, and an invalid date's is null.",
		signatures: ["(key?: any): IsoUtcString | null"],
	},
	"Date#toUTCString": {
		comment: 'A literal "Invalid Date" for an invalid date, so comparing with it narrows to HttpDate.',
		signatures: ['(): HttpDate | "Invalid Date"'],
	},
	"Date#getTimezoneOffset": { comment: "NaN for an invalid date.", signatures: ["(): Minutes | NaN"] },
	"Date#setTime": { comment: "The setters return the new time value.", ...timeValue("time: number") },
	"Date#setMilliseconds": timeValue("ms: number"),
	"Date#setUTCMilliseconds": timeValue("ms: number"),
	"Date#setSeconds": timeValue("sec: number, ms?: number"),
	"Date#setUTCSeconds": timeValue("sec: number, ms?: number"),
	"Date#setMinutes": timeValue("min: number, sec?: number, ms?: number"),
	"Date#setUTCMinutes": timeValue("min: number, sec?: number, ms?: number"),
	"Date#setHours": timeValue("hours: number, min?: number, sec?: number, ms?: number"),
	"Date#setUTCHours": timeValue("hours: number, min?: number, sec?: number, ms?: number"),
	"Date#setDate": timeValue("date: number"),
	"Date#setUTCDate": timeValue("date: number"),
	"Date#setMonth": timeValue("month: number, date?: number"),
	"Date#setUTCMonth": timeValue("month: number, date?: number"),
	"Date#setFullYear": timeValue("year: number, month?: number, date?: number"),
	"Date#setUTCFullYear": timeValue("year: number, month?: number, date?: number"),

	"String#normalize": {
		signatures: [
			'(form: "NFC"): NfcString',
			'(form: "NFD"): NfdString',
			'(form: "NFKC"): NfkcString',
			'(form: "NFKD"): NfkdString',
			// NFC is the default form.
			"(): NfcString",
		],
	},
	"String#isWellFormed": { signatures: ["(): this is WellFormedString"] },
	"String#toWellFormed": { signatures: ["(): WellFormedString"] },
	"String#indexOf": {
		comment: "Strings are shorter than 2 ** 53, so their indexes are safe.",
		...safeInteger("searchString: string, position?: number"),
	},
	"String#lastIndexOf": safeInteger("searchString: string, position?: number"),
	"String#search": {
		comment: "A custom searcher can return anything, so only strings and RegExps are branded.",
		...safeInteger("regexp: string | RegExp"),
	},
	"String#codePointAt": { signatures: ["(pos: number): SafeInteger | undefined"] },

	"Array#includes": {
		comment: "An array of branded values can be searched for a plain one, as with indexOf() and lastIndexOf().",
		...arraySearch("boolean"),
	},
	"Array#indexOf": {
		comment: "Arrays are shorter than 2 ** 32, so their indexes and lengths are safe.",
		...arraySearch("SafeInteger"),
	},
	"Array#lastIndexOf": arraySearch("SafeInteger"),
	"Array#findIndex": safeInteger("predicate: (value: T, index: number, obj: T[]) => unknown, thisArg?: any"),
	"Array#findLastIndex": safeInteger("predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any"),
	"Array#push": safeInteger("...items: T[]"),
	"Array#unshift": safeInteger("...items: T[]"),
	"ReadonlyArray#includes": arraySearch("boolean"),
	"ReadonlyArray#indexOf": arraySearch("SafeInteger"),
	"ReadonlyArray#lastIndexOf": arraySearch("SafeInteger"),
	"ReadonlyArray#findIndex": safeInteger(
		"predicate: (value: T, index: number, obj: readonly T[]) => unknown, thisArg?: any",
	),
	"ReadonlyArray#findLastIndex": safeInteger(
		"predicate: (value: T, index: number, array: readonly T[]) => unknown, thisArg?: any",
	),
	...typedArraySearch("Int8Array"),
	...typedArraySearch("Uint8Array"),
	...typedArraySearch("Uint8ClampedArray"),
	...typedArraySearch("Int16Array"),
	...typedArraySearch("Uint16Array"),
	...typedArraySearch("Int32Array"),
	...typedArraySearch("Uint32Array"),
	...typedArraySearch("Float32Array"),
	...typedArraySearch("Float64Array"),
	...typedArraySearch("BigInt64Array", "bigint", "array: BigInt64Array<TArrayBuffer>"),
	...typedArraySearch("BigUint64Array", "bigint", "array: BigUint64Array<TArrayBuffer>"),
	...typedArrayIndexOf("Int8Array"),
	...typedArrayIndexOf("Uint8ClampedArray"),
	...typedArrayIndexOf("Int16Array"),
	...typedArrayIndexOf("Uint16Array"),
	...typedArrayIndexOf("Int32Array"),
	...typedArrayIndexOf("Uint32Array"),
	...typedArrayIndexOf("Float32Array"),
	...typedArrayIndexOf("Float64Array"),
	...typedArrayIndexOf("BigInt64Array", "bigint"),
	...typedArrayIndexOf("BigUint64Array", "bigint"),

	"Number.isNaN": { signatures: ["(number: unknown): number is NaN"] },
	"isNaN": {
		comment: "Coerces its argument, but a number is NaN only if it is one.",
		signatures: ["(number: number): number is NaN"],
	},
	"NumberConstructor": { properties: { NaN: "NaN" } },
	"NaN": { comment: "Non-writable on the global object, so the brand holds.", constant: "NaN" },
	"Number.isFinite": { signatures: ["(number: unknown): number is Finite"] },
	"Number.isInteger": { signatures: ["(number: unknown): number is Integer"] },
	"Number.isSafeInteger": { signatures: ["(number: unknown): number is SafeInteger"] },

	"Math.floor": {
		comment: "Only for Finite input: Math.floor(Infinity) is Infinity and Math.floor(NaN) is NaN.",
		// Each original signature is restated last, because TypeScript reads the last overload when a
		// function is passed as a value or reflected with ReturnType or Parameters.
		...integerIfFinite,
	},
	"Math.ceil": integerIfFinite,
	"Math.round": integerIfFinite,
	"Math.trunc": integerIfFinite,
	"Math.clz32": {
		comment: "Both convert their arguments to 32-bit integers, so even NaN gives an integer.",
		...safeInteger("x: number"),
	},
	"Math.imul": safeInteger("x: number, y: number"),

	"DataView#getInt8": { signatures: ["(byteOffset: Bytes): SafeInteger"], strict: true },
	"DataView#getInt16": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): SafeInteger"], strict: true },
	"DataView#getInt32": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): SafeInteger"], strict: true },
	"DataView#getUint8": { signatures: ["(byteOffset: Bytes): SafeInteger"], strict: true },
	"DataView#getUint16": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): SafeInteger"], strict: true },
	"DataView#getUint32": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): SafeInteger"], strict: true },
	"DataView#getFloat32": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): number"], strict: true },
	"DataView#getFloat64": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): number"], strict: true },
	"DataView#getBigInt64": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): bigint"], strict: true },
	"DataView#getBigUint64": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): bigint"], strict: true },
	"DataView#setInt8": { signatures: ["(byteOffset: Bytes, value: number): void"], strict: true },
	"DataView#setInt16": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setInt32": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setUint8": { signatures: ["(byteOffset: Bytes, value: number): void"], strict: true },
	"DataView#setUint16": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setUint32": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setFloat32": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setFloat64": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setBigInt64": {
		signatures: ["(byteOffset: Bytes, value: bigint, littleEndian?: boolean): void"],
		strict: true,
	},
	"DataView#setBigUint64": {
		signatures: ["(byteOffset: Bytes, value: bigint, littleEndian?: boolean): void"],
		strict: true,
	},
	"ArrayBuffer#resize": { signatures: ["(newByteLength?: Bytes): void"], strict: true },
	"ArrayBuffer#transfer": { signatures: ["(newByteLength?: Bytes): ArrayBuffer"], strict: true },
	"ArrayBuffer#transferToFixedLength": { signatures: ["(newByteLength?: Bytes): ArrayBuffer"], strict: true },
	"SharedArrayBuffer#grow": { signatures: ["(newByteLength?: Bytes): void"], strict: true },

	"Intl.getCanonicalLocales": {
		signatures: ["(locale?: string | readonly string[]): UnicodeCanonicalizedLocaleIdentifier[]"],
	},
	"Intl.supportedValuesOf": {
		signatures: ['(key: "timeZone"): TimeZoneId[]', '(key: "currency"): CurrencyCode[]'],
	},
	"Intl.Locale#toString": { signatures: ["(): UnicodeCanonicalizedLocaleIdentifier"] },
	"Intl.DateTimeFormatOptions": {
		comment: "TimeZoneId's guard accepts what Intl.DateTimeFormat does.",
		properties: { timeZone: "TimeZoneId | undefined" },
	},
	"Intl.DateTimeFormat#resolvedOptions": {
		comment: "Resolved locales are canonicalized, and currency codes uppercased.",
		signatures: [
			"(): ResolvedDateTimeFormatOptions & { locale: UnicodeCanonicalizedLocaleIdentifier; timeZone: TimeZoneId }",
		],
	},
	"Intl.Collator#resolvedOptions": {
		signatures: ["(): ResolvedCollatorOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.NumberFormat#resolvedOptions": {
		signatures: [
			"(): ResolvedNumberFormatOptions & { locale: UnicodeCanonicalizedLocaleIdentifier; currency?: CurrencyCode }",
		],
	},
	"Intl.PluralRules#resolvedOptions": {
		signatures: ["(): ResolvedPluralRulesOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.RelativeTimeFormat#resolvedOptions": {
		signatures: ["(): ResolvedRelativeTimeFormatOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.DisplayNames#resolvedOptions": {
		signatures: ["(): ResolvedDisplayNamesOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.ListFormat#resolvedOptions": {
		signatures: ["(): ResolvedListFormatOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.Segmenter#resolvedOptions": {
		signatures: ["(): ResolvedSegmenterOptions & { locale: UnicodeCanonicalizedLocaleIdentifier }"],
	},
	"Intl.DateTimeFormat.supportedLocalesOf": {
		// es5 (es2018 for PluralRules) declares the string overload and es2020 the LocalesArgument one,
		// which a lower lib doesn't declare: inPlace keeps each in its lib.
		inPlace: true,
		signatures: [
			"(locales: string | string[], options?: DateTimeFormatOptions): UnicodeCanonicalizedLocaleIdentifier[]",
			"(locales: LocalesArgument, options?: DateTimeFormatOptions): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.Collator.supportedLocalesOf": {
		inPlace: true,
		signatures: [
			"(locales: string | string[], options?: CollatorOptions): UnicodeCanonicalizedLocaleIdentifier[]",
			"(locales: LocalesArgument, options?: CollatorOptions): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.NumberFormat.supportedLocalesOf": {
		inPlace: true,
		signatures: [
			"(locales: string | string[], options?: NumberFormatOptions): UnicodeCanonicalizedLocaleIdentifier[]",
			"(locales: LocalesArgument, options?: NumberFormatOptions): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.PluralRules.supportedLocalesOf": {
		inPlace: true,
		signatures: [
			'(locales: string | readonly string[], options?: { localeMatcher?: "lookup" | "best fit" }): UnicodeCanonicalizedLocaleIdentifier[]',
			'(locales: LocalesArgument, options?: { localeMatcher?: "lookup" | "best fit" }): UnicodeCanonicalizedLocaleIdentifier[]',
		],
	},

	"Intl.RelativeTimeFormat.supportedLocalesOf": {
		signatures: [
			"(locales?: LocalesArgument, options?: RelativeTimeFormatOptions): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.DisplayNames.supportedLocalesOf": {
		signatures: [
			"(locales?: LocalesArgument, options?: { localeMatcher?: RelativeTimeFormatLocaleMatcher }): UnicodeCanonicalizedLocaleIdentifier[]",
		],
	},
	"Intl.ListFormat.supportedLocalesOf": {
		signatures: [
			'(locales: LocalesArgument, options?: Pick<ListFormatOptions, "localeMatcher">): UnicodeCanonicalizedLocaleIdentifier[]',
		],
	},
	"Intl.Segmenter.supportedLocalesOf": {
		signatures: [
			'(locales: LocalesArgument, options?: Pick<SegmenterOptions, "localeMatcher">): UnicodeCanonicalizedLocaleIdentifier[]',
		],
	},

	"JSON.parse": {
		comment: "`unknown` rather than `any`: check the parsed value before using it.",
		// es2026 declares its own overload, whose reviver also gets the source text.
		signatures: [
			"(text: string, reviver?: (this: any, key: string, value: any) => any): unknown",
			"(text: string, reviver?: (this: any, key: string, value: any, context: { source?: string }) => any): unknown",
		],
		inPlace: true,
	},
	"JSON.stringify": {
		signatures: [
			"(value: any, replacer?: (this: any, key: string, value: any) => any, space?: string | number): Json",
			"(value: any, replacer?: (number | string)[] | null, space?: string | number): Json",
		],
	},

	"encodeURIComponent": { signatures: ["(uriComponent: string | number | boolean): EncodedUriComponent"] },
	"encodeURI": { signatures: ["(uri: string): EncodedUri"] },

	"Math.sign": integerIfFinite,
	"Array.isArray": {
		comment: "Narrows to `unknown[]` rather than `any[]`; a union with an array type still narrows to that type.",
		signatures: ["(arg: any): arg is unknown[]"],
	},
	"MapConstructor#constructor": {
		comment:
			"`new Map()` without type arguments or entries is a `Map<unknown, unknown>` rather than a `Map<any, any>`.",
		signatures: ["(): Map<unknown, unknown>"],
	},
	"Promise#then": {
		comment: "The reason a rejection handler gets is `unknown` rather than `any`, as a `catch` clause's is.",
		signatures: [
			"<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | undefined | null): Promise<TResult1 | TResult2>",
		],
	},
	"Promise#catch": {
		comment: "The reason a rejection handler gets is `unknown` rather than `any`, as a `catch` clause's is.",
		signatures: [
			"<TResult = never>(onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | undefined | null): Promise<T | TResult>",
		],
	},
	"Array#filter": filterBoolean,
	"ReadonlyArray#filter": filterBoolean,
	"eval": { comment: check, signatures: ["(x: string): unknown"] },
	"Function#apply": { comment: check, signatures: ["(this: Function, thisArg: any, argArray?: any): unknown"] },
	"Function#call": { comment: check, signatures: ["(this: Function, thisArg: any, ...argArray: any[]): unknown"] },
	"Function#bind": { comment: check, signatures: ["(this: Function, thisArg: any, ...argArray: any[]): unknown"] },
	"Function": { comment: check, properties: { prototype: "unknown", arguments: "unknown" } },
	"Reflect.apply": {
		comment: check,
		inPlace: true,
		signatures: ["(target: Function, thisArgument: any, argumentsList: ArrayLike<any>): unknown"],
	},
	"Reflect.construct": {
		comment: check,
		inPlace: true,
		signatures: ["(target: Function, argumentsList: ArrayLike<any>, newTarget?: Function): unknown"],
	},
	"Reflect.get": {
		comment: check,
		signatures: [
			"<T extends object, P extends PropertyKey>(target: T, propertyKey: P, receiver?: unknown): P extends keyof T ? T[P] : unknown",
		],
	},
	"Reflect.getOwnPropertyDescriptor": {
		comment: check,
		signatures: [
			"<T extends object, P extends PropertyKey>(target: T, propertyKey: P): TypedPropertyDescriptor<P extends keyof T ? T[P] : unknown> | undefined",
		],
	},
	"Object.create": {
		comment: check,
		signatures: [
			"(o: object | null): unknown",
			"(o: object | null, properties: PropertyDescriptorMap & ThisType<any>): unknown",
		],
	},
	"Object.getPrototypeOf": { comment: check, signatures: ["(o: any): unknown"] },
	"Object.setPrototypeOf": { comment: check, signatures: ["(o: any, proto: object | null): unknown"] },
	"Object.assign": { comment: check, inPlace: true, signatures: ["(target: object, ...sources: any[]): unknown"] },
	"Object.values": { comment: check, inPlace: true, signatures: ["(o: {}): unknown[]"] },
	"Object.entries": { comment: check, inPlace: true, signatures: ["(o: {}): [string, unknown][]"] },
	// Object.fromEntries stays: es2019 declares it, and es2019 has no copy to write it into.
	"AggregateError": { comment: check, properties: { errors: "unknown[]" } },
	"PromiseRejectedResult": { comment: check, properties: { reason: "unknown" } },
	"ProxyHandler#apply": { comment: implemented, signatures: ["(target: T, thisArg: any, argArray: any[]): unknown"] },
	"ProxyHandler#get": {
		comment: implemented,
		signatures: ["(target: T, p: string | symbol, receiver: any): unknown"],
	},
	"Array": {
		comment:
			"`Array(n)` and `new Array(n)` without a type argument are `unknown[]` rather than `any[]`, as `new Map()` is a `Map<unknown, unknown>`.",
		signatures: ["(arrayLength?: number): unknown[]"],
	},
	"ArrayConstructor#constructor": { signatures: ["(arrayLength?: number): unknown[]"] },
	"Object": { comment: check, inPlace: true, signatures: ["(): unknown", "(value: any): unknown"] },
	"ArrayConstructor": { comment: check, properties: { prototype: "unknown[]" } },
	"MapConstructor": { comment: check, properties: { prototype: "Map<unknown, unknown>" } },
	"SetConstructor": { comment: check, properties: { prototype: "Set<unknown>" } },
	"WeakMapConstructor": { comment: check, properties: { prototype: "WeakMap<WeakKey, unknown>" } },
	"PromiseConstructor": { comment: check, properties: { prototype: "Promise<unknown>" } },
	"WeakRefConstructor": { comment: check, properties: { prototype: "WeakRef<WeakKey>" } },
	"FinalizationRegistryConstructor": { comment: check, properties: { prototype: "FinalizationRegistry<unknown>" } },
	"Array#keys": { signatures: ["(): ArrayIterator<SafeInteger>"] },
	"Array#entries": { signatures: ["(): ArrayIterator<[SafeInteger, T]>"] },
	"ReadonlyArray#keys": { signatures: ["(): ArrayIterator<SafeInteger>"] },
	"ReadonlyArray#entries": { signatures: ["(): ArrayIterator<[SafeInteger, T]>"] },
	"RegExp#exec": {
		comment: "A match's index is a position in the input string.",
		signatures: ["(string: string): (RegExpExecArray & { index: ZeroBased }) | null"],
	},
	"String#match": {
		comment: "Only strings and RegExps: a custom matcher can return anything. A global match has no index.",
		signatures: ["(regexp: string | RegExp): (RegExpMatchArray & { index?: ZeroBased }) | null"],
	},
	"String#matchAll": {
		signatures: ["(regexp: RegExp): RegExpStringIterator<RegExpExecArray & { index: ZeroBased }>"],
	},
	"RegExp": {
		comment:
			"Where the next match starts: the runtime only ever sets it to 0 or a match's end, and assigning it takes a ZeroBased.",
		properties: { lastIndex: "ZeroBased" },
	},
	"RegExpExecArray": { properties: { index: "ZeroBased" } },
	"Intl.SegmentData": { properties: { index: "ZeroBased" } },
	"Intl.Locale": {
		comment: "The language subtag, itself a Unicode canonicalized locale identifier.",
		properties: { language: "UnicodeCanonicalizedLocaleIdentifier" },
	},

	// Properties of objects only the runtime creates.
	"ArrayBuffer": { properties: { byteLength: "Bytes", maxByteLength: "Bytes" } },
	"SharedArrayBuffer": { properties: { byteLength: "Bytes", maxByteLength: "Bytes" } },
	// Each view declares its own byteLength and byteOffset, so each is listed.
	"ArrayBufferView": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"DataView": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Int8Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Uint8Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Uint8ClampedArray": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Int16Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Uint16Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Int32Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Uint32Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Float16Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Float32Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Float64Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"BigInt64Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"BigUint64Array": { properties: { byteLength: "Bytes", byteOffset: "Bytes" } },
	"Atomics.wait": {
		comment: "The timeout is in milliseconds, Infinity by default.",
		// es2017 declares the Int32Array overload and es2020 the BigInt64Array one.
		inPlace: true,
		signatures: [
			'(typedArray: Int32Array<ArrayBufferLike>, index: number, value: number, timeout?: Milliseconds): "ok" | "not-equal" | "timed-out"',
			'(typedArray: BigInt64Array<ArrayBufferLike>, index: number, value: bigint, timeout?: Milliseconds): "ok" | "not-equal" | "timed-out"',
		],
		strict: true,
	},
	"Atomics.waitAsync": {
		signatures: [
			'(typedArray: Int32Array, index: number, value: number, timeout?: Milliseconds): { async: false; value: "not-equal" | "timed-out" } | { async: true; value: Promise<"ok" | "timed-out"> }',
			'(typedArray: BigInt64Array, index: number, value: bigint, timeout?: Milliseconds): { async: false; value: "not-equal" | "timed-out" } | { async: true; value: Promise<"ok" | "timed-out"> }',
		],
		strict: true,
	},
} satisfies Table;
