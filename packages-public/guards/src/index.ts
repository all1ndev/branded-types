// A guard for each brand of @branded-types/builtins that any JavaScript runtime can check: the brands
// that need Node.js (paths, IP addresses) are in ./node.ts. Each brand's name is both its type and its
// guard, so `Milliseconds(250)` makes one, `Milliseconds.is(value)` tests a value and
// `Milliseconds.assert(value)` narrows it or throws.
//
// A guard checks what a value can show: a format, a range, or for a unit only that it is a number,
// since nothing in 250 says milliseconds. packages-private-test/brands runs every guard on the values
// the branded APIs return.
import type * as B from "@branded-types/builtins";

// The guard of a brand T made from the primitive P.
export interface Guard<P, T extends P> {
	// Returns the value as the brand, or throws a TypeError when it isn't one.
	(value: P): T;
	// Whether the value is the brand.
	is(value: unknown): value is T;
	// Throws a TypeError when the value isn't the brand.
	assert(value: unknown): asserts value is T;
}

// What a guard's call takes as the value V, for a guard that checks string literals while they're
// still types: V itself when it's a plain string or one with holes (checked when the call runs), a
// value already branded T, or a literal with no Problem; otherwise the error the call would throw,
// `Expected Name, received "V": Problem`, so a literal the guard refuses is a type error that says
// why. Problem is what's wrong with V, or never: a guard of your own types its call
// `<const V extends string>(value: LiteralArgument<"Name", T, V, NameProblem<V>>): T`.
export type LiteralArgument<Name extends string, T extends string, V extends string, Problem extends string> = [
	V,
] extends [T]
	? V
	: {} extends Record<V, 1>
		? V
		: [Problem] extends [never]
			? V
			: `Expected ${Name}, received ${Quoted<V>}: ${Problem}`;

// V as BrandError's message quotes it: JSON's escapes, and cut to 60 characters.
type Quoted<V extends string> = Cut<`"${Escaped<V>}"`>;
type Escapes = { '"': '\\"'; "\\": "\\\\"; "\n": "\\n"; "\r": "\\r"; "\t": "\\t"; "\b": "\\b"; "\f": "\\f" };
type Escaped<S extends string, Done extends string = ""> = S extends `${infer C}${infer Rest}`
	? Escaped<Rest, `${Done}${C extends keyof Escapes ? Escapes[C] : C}`>
	: Done;
type Cut<S extends string, Done extends string = "", Count extends 0[] = []> = S extends `${infer C}${infer Rest}`
	? Count["length"] extends 59
		? Rest extends ""
			? `${Done}${C}`
			: `${Done}…`
		: Cut<Rest, `${Done}${C}`, [...Count, 0]>
	: Done;

// What's wrong with each literal a guard below checks while it's a type, by the guard: the reason
// its runtime check gives, or never. A union is refused when any of its members is.
type Problem<Name extends keyof Literals<string>, V extends string> = V extends unknown
	? {} extends Record<V, 1>
		? never
		: Literals<V>[Name] extends true
			? never
			: Reasons[Name]
	: never;
// The reasons the checks below give, each written once for both the type and the runtime check.
interface Reasons {
	DottedExtension: "not a dot and a name without dots or slashes, such as .pdf";
	DotlessExtension: "not a name without dots or slashes, such as pdf";
	MimeType: "not a type and a subtype, then any parameters, such as text/html;charset=utf-8";
	MimeEssence: "not a type and a subtype in lowercase without parameters, such as text/html";
	MimeRange: "not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*";
}
// Whether the literal V is the brand, by the guard: each a type-level copy of the guard's pattern below.
interface Literals<V extends string> {
	DottedExtension: V extends `.${infer Name}` ? Literals<Name>["DotlessExtension"] : false;
	DotlessExtension: V extends "" | `${string}${"." | "/"}${string}` ? false : true;
	MimeType: V extends `${infer Type}/${infer Rest}`
		? Every<Type, MimeTokenChar> extends true
			? Span<Rest, MimeTokenChar> extends [infer Subtype extends string, infer Parameters extends string]
				? Subtype extends ""
					? false
					: MimeParameters<Parameters>
				: false
			: false
		: false;
	MimeEssence: V extends `${infer Type}/${infer Subtype}`
		? Every<Type, LowercaseMimeTokenChar> extends true
			? Every<Subtype, LowercaseMimeTokenChar>
			: false
		: false;
	MimeRange: V extends "*/*"
		? true
		: V extends `${infer Type}/${infer Subtype}`
			? Every<Type, Exclude<LowercaseMimeTokenChar, "*">> extends true
				? Subtype extends "*"
					? true
					: Every<Subtype, Exclude<LowercaseMimeTokenChar, "*">>
				: false
			: false;
}
export type DottedExtensionProblem<V extends string> = Problem<"DottedExtension", V>;
export type DotlessExtensionProblem<V extends string> = Problem<"DotlessExtension", V>;
export type MimeTypeProblem<V extends string> = Problem<"MimeType", V>;
export type MimeEssenceProblem<V extends string> = Problem<"MimeEssence", V>;
export type MimeRangeProblem<V extends string> = Problem<"MimeRange", V>;

// The guard of a string brand that also checks a literal while it's a type: `MimeRange("Image/PNG")`
// is a type error whose text is the error the call would throw. Its call is generic, so it isn't a
// Guard<string, T>, but it fits where one goes.
export interface LiteralGuard<Name extends keyof Literals<string>, T extends string> {
	// Returns the value as the brand, or throws a TypeError when it isn't one: a literal it refuses
	// is a type error.
	<const V extends string>(value: LiteralArgument<Name, T, V, Problem<Name, V>>): T;
	// Whether the value is the brand.
	is(value: unknown): value is T;
	// Throws a TypeError when the value isn't the brand.
	assert(value: unknown): asserts value is T;
}

// Whether S is one or more characters, each of C.
type Every<S extends string, C extends string> = S extends `${infer First}${infer Rest}`
	? First extends C
		? Rest extends ""
			? true
			: Every<Rest, C>
		: false
	: false;
// S's longest start made of characters of C, and the rest.
type Span<S extends string, C extends string, Done extends string = ""> = S extends `${infer First}${infer Rest}`
	? First extends C
		? Span<Rest, C, `${Done}${First}`>
		: [Done, S]
	: [Done, ""];
type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Lower = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m";
type LowerToo = "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z";
// A token's characters in a MIME type: `[!#$%&'*+.^_\`|~\w-]`, and without uppercase letters.
type LowercaseMimeTokenChar =
	"!" | "#" | "$" | "%" | "&" | "'" | "*" | "+" | "." | "^" | "_" | "`" | "|" | "~" | "-" | Digit | Lower | LowerToo;
type MimeTokenChar = LowercaseMimeTokenChar | Uppercase<Lower | LowerToo>;
// A parameter's unquoted value: visible characters but '"' and ";", `[!#-:<-~]`.
type MimeValueChar =
	MimeTokenChar | "(" | ")" | "," | "/" | ":" | "<" | "=" | ">" | "?" | "@" | "[" | "\\" | "]" | "{" | "}";
type Blank<S extends string> = S extends `${" " | "\t"}${infer Rest}` ? Blank<Rest> : S;
// Whether S is any number of parameters, each `;name=value` with blanks around the ";".
type MimeParameters<S extends string> = S extends ""
	? true
	: Blank<S> extends `;${infer Parameter}`
		? Span<Blank<Parameter>, MimeTokenChar> extends [infer Name extends string, `=${infer Value}`]
			? Name extends ""
				? false
				: Value extends `"${infer Quoted}`
					? MimeQuoted<Quoted>
					: Span<Value, MimeValueChar> extends [infer Unquoted extends string, infer Rest extends string]
						? Unquoted extends ""
							? false
							: MimeParameters<Rest>
						: false
			: false
		: false;
// Whether S is the rest of a quoted string, its closing quote, then any parameters.
type MimeQuoted<S extends string> = S extends `"${infer Rest}`
	? MimeParameters<Rest>
	: S extends `\\${infer C}${infer Rest}`
		? C extends "\n" | "\r" | "\u2028" | "\u2029"
			? false
			: MimeQuoted<Rest>
		: S extends `${infer _}${infer Rest}`
			? MimeQuoted<Rest>
			: false;

// A value as an error message shows it: a string quoted, so `"8080"` doesn't read as the number.
const describe = (value: unknown): string => {
	switch (typeof value) {
		case "string": {
			const quoted = JSON.stringify(value);
			return quoted.length > 60 ? `${quoted.slice(0, 59)}…` : quoted;
		}
		case "number":
			return Object.is(value, -0) ? "-0" : String(value);
		case "bigint":
			return `${value}n`;
		case "function":
			return "a function";
		case "object":
			return value === null ? "null" : Array.isArray(value) ? "an array" : "an object";
		default:
			return String(value);
	}
};

// The error a guard throws: a TypeError that also says, as properties, which brand the value
// failed, the value, and what's wrong with it, so code can act on it without reading the message.
export class BrandError extends TypeError {
	override name = "BrandError";
	// The brand's name, as in `Expected Port`.
	readonly brand: string;
	// The value the guard received.
	readonly value: unknown;
	// What's wrong with the value, or "" when the guard doesn't say more than the brand's name.
	readonly reason: string;
	constructor(brand: string, value: unknown, reason: string) {
		super(`Expected ${brand}, received ${describe(value)}${reason && `: ${reason}`}`);
		this.brand = brand;
		this.value = value;
		this.reason = reason;
	}
}

// Builds a guard from the brand's name, its primitive's `typeof`, and a test of a value of that type.
// The test returns true for a brand, and for anything else false, or what's wrong with the value,
// which the error adds after the value: `Expected Port, received 70000: not a safe integer from 0 to 65535`.
export function guard<P extends string | number | bigint, T extends P>(
	name: string,
	type: "string" | "number" | "bigint",
	test: (value: P) => boolean | string,
): Guard<P, T> {
	// What's wrong with the value: undefined for none, "" when the test doesn't say.
	const problem = (value: unknown): string | undefined => {
		if (typeof value !== type) return `not a ${type}`;
		const result = test(value as P);
		return result === true ? undefined : result || "";
	};
	const is = (value: unknown): value is T => problem(value) === undefined;
	const assert: (value: unknown) => asserts value is T = (value) => {
		const found = problem(value);
		if (found !== undefined) throw new BrandError(name, value, found);
	};
	return Object.assign(
		(value: P): T => {
			assert(value);
			return value;
		},
		{ is, assert },
	);
}

// Each guard below is built by a call marked pure, as are the calls in its arguments, so that a
// bundler drops the guards an import leaves unused: sideEffects in package.json covers whole
// modules only.
const string = <T extends string>(name: string, test: (value: string) => boolean | string): Guard<string, T> =>
	guard(name, "string", test);
const number = <T extends number>(name: string, test: (value: number) => boolean | string): Guard<number, T> =>
	guard(name, "number", test);
// A string guard that checks literals while they're types too, with the reason Reasons gives it.
const literal = <Name extends keyof Literals<string>, T extends string>(
	name: Name,
	pattern: string,
	reason: Reasons[Name],
): LiteralGuard<Name, T> => guard<string, T>(name, "string", matches(pattern, reason));
const bigint = <T extends bigint>(name: string): Guard<bigint, T> => guard(name, "bigint", () => true);

// A unit: any number but NaN.
const unit = (value: number) => !Number.isNaN(value);
// A count, an index or an id: a safe integer from 0.
const count = (value: number) => (Number.isSafeInteger(value) && value >= 0) || "not a safe integer from 0";
const positive = (value: number) => (Number.isSafeInteger(value) && value > 0) || "not a safe integer from 1";
const within =
	(max: number, shown = String(max)) =>
	(value: number) =>
		(Number.isSafeInteger(value) && value >= 0 && value <= max) || `not a safe integer from 0 to ${shown}`;
// Whether parse() returns, and if it throws, its error's message.
const parses = (parse: () => unknown) => {
	try {
		parse();
		return true;
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
};
const matches = (pattern: string, problem: string) => {
	const regexp = new RegExp(`^${pattern}$`);
	return (value: string) => regexp.test(value) || problem;
};
const token = /^[!#$%&'*+.^_`|~\w-]+$/;
const mimeToken = "[!#$%&'*+.^_`|~\\w-]+";
const lowercaseMimeToken = "[!#$%&'*+.^_`|~0-9a-z-]+";
const lowercaseMimeTokenWithoutStar = "[!#$%&'+.^_`|~0-9a-z-]+";
const date = String.raw`[+-]?\d{4,6}-\d\d-\d\d`;
const time = String.raw`\d\d:\d\d(:\d\d(\.\d+)?)?`;
const calendar = String.raw`(\[u-ca=[\w-]+\])?`;

// ## Paths and files

export type FileDescriptor = B.FileDescriptor;
export const FileDescriptor: Guard<number, B.FileDescriptor> = /* @__PURE__ */ number("FileDescriptor", count);
export type FileMode = B.FileMode;
export const FileMode: Guard<number, B.FileMode> = /* @__PURE__ */ number(
	"FileMode",
	/* @__PURE__ */ within(0o177777, "0o177777"),
);
export type DottedExtension = B.DottedExtension;
export const DottedExtension: LiteralGuard<"DottedExtension", B.DottedExtension> = /* @__PURE__ */ literal(
	"DottedExtension",
	String.raw`\.[^./]+`,
	"not a dot and a name without dots or slashes, such as .pdf",
);
export type DotlessExtension = B.DotlessExtension;
export const DotlessExtension: LiteralGuard<"DotlessExtension", B.DotlessExtension> = /* @__PURE__ */ literal(
	"DotlessExtension",
	"[^./]+",
	"not a name without dots or slashes, such as pdf",
);

// ## Time

export type EpochMilliseconds = B.EpochMilliseconds;
export const EpochMilliseconds: Guard<number, B.EpochMilliseconds> = /* @__PURE__ */ number("EpochMilliseconds", unit);
export type ValidEpochMilliseconds = B.ValidEpochMilliseconds;
export const ValidEpochMilliseconds: Guard<number, B.ValidEpochMilliseconds> = /* @__PURE__ */ number(
	"ValidEpochMilliseconds",
	(value) =>
		(Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15) || "not a safe integer from -8.64e15 to 8.64e15",
);
export type PerformanceTimestamp = B.PerformanceTimestamp;
export const PerformanceTimestamp: Guard<number, B.PerformanceTimestamp> = /* @__PURE__ */ number(
	"PerformanceTimestamp",
	(value) => (unit(value) && value >= 0) || "not a number from 0",
);
export type EpochNanoseconds = B.EpochNanoseconds;
export const EpochNanoseconds: Guard<bigint, B.EpochNanoseconds> = /* @__PURE__ */ bigint("EpochNanoseconds");

// ## Durations

export type Hours = B.Hours;
export const Hours: Guard<number, B.Hours> = /* @__PURE__ */ number("Hours", unit);
export type Minutes = B.Minutes;
export const Minutes: Guard<number, B.Minutes> = /* @__PURE__ */ number("Minutes", unit);
export type Seconds = B.Seconds;
export const Seconds: Guard<number, B.Seconds> = /* @__PURE__ */ number("Seconds", unit);
export type Milliseconds = B.Milliseconds;
export const Milliseconds: Guard<number, B.Milliseconds> = /* @__PURE__ */ number("Milliseconds", unit);
export type Microseconds = B.Microseconds;
export const Microseconds: Guard<number, B.Microseconds> = /* @__PURE__ */ number("Microseconds", unit);
export type Nanoseconds = B.Nanoseconds;
export const Nanoseconds: Guard<number, B.Nanoseconds> = /* @__PURE__ */ number("Nanoseconds", unit);
export type BigIntNanoseconds = B.BigIntNanoseconds;
export const BigIntNanoseconds: Guard<bigint, B.BigIntNanoseconds> = /* @__PURE__ */ bigint("BigIntNanoseconds");

// ## Sizes

export type Bytes = B.Bytes;
export const Bytes: Guard<number, B.Bytes> = /* @__PURE__ */ number("Bytes", count);
export type Kilobytes = B.Kilobytes;
export const Kilobytes: Guard<number, B.Kilobytes> = /* @__PURE__ */ number("Kilobytes", count);

// ## Numbers

export type Finite = B.Finite;
export const Finite: Guard<number, B.Finite> = /* @__PURE__ */ number("Finite", Number.isFinite);
export type Integer = B.Integer;
export const Integer: Guard<number, B.Integer> = /* @__PURE__ */ number("Integer", Number.isInteger);
export type SafeInteger = B.SafeInteger;
export const SafeInteger: Guard<number, B.SafeInteger> = /* @__PURE__ */ number(
	"SafeInteger",
	(value) => Number.isSafeInteger(value) || "not an integer from -(2 ** 53 - 1) to 2 ** 53 - 1",
);
export type Uint32 = B.Uint32;
export const Uint32: Guard<number, B.Uint32> = /* @__PURE__ */ number(
	"Uint32",
	/* @__PURE__ */ within(2 ** 32 - 1, "2 ** 32 - 1"),
);
export type ZeroBased = B.ZeroBased;
export const ZeroBased: Guard<number, B.ZeroBased> = /* @__PURE__ */ number("ZeroBased", count);
export type OneBased = B.OneBased;
export const OneBased: Guard<number, B.OneBased> = /* @__PURE__ */ number("OneBased", positive);
// Named so that importing it doesn't shadow the global NaN.
export type NotANumber = B.NaN;
export const NotANumber: Guard<number, B.NaN> = /* @__PURE__ */ number("NaN", Number.isNaN);

// ## Encodings

export type Hex = B.Hex;
export const Hex: Guard<string, B.Hex> = /* @__PURE__ */ string(
	"Hex",
	/* @__PURE__ */ matches("([0-9a-f]{2})*", "not pairs of lowercase hex digits"),
);
export type Base64 = B.Base64;
// Padded to a multiple of 4, as btoa() and Buffer give it.
export const Base64: Guard<string, B.Base64> = /* @__PURE__ */ string(
	"Base64",
	/* @__PURE__ */ matches(
		"([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?",
		"not base64 padded with = to a multiple of 4 characters",
	),
);
export type Base64Url = B.Base64Url;
// Padded (Uint8Array#toBase64 by default) or not (Buffer's "base64url"), but never a lone last character.
export const Base64Url: Guard<string, B.Base64Url> = /* @__PURE__ */ string(
	"Base64Url",
	/* @__PURE__ */ matches(
		"([A-Za-z0-9_-]{4})*([A-Za-z0-9_-]{2}(==)?|[A-Za-z0-9_-]{3}=?)?",
		"not base64url (A-Z, a-z, 0-9, - and _)",
	),
);
export type Json = B.Json;
export const Json: Guard<string, B.Json> = /* @__PURE__ */ string("Json", (value) => parses(() => JSON.parse(value)));
export type Pem = B.Pem;
export const Pem: Guard<string, B.Pem> = /* @__PURE__ */ string(
	"Pem",
	/* @__PURE__ */ matches(
		String.raw`(-----BEGIN [A-Z0-9 ]+-----\n[A-Za-z0-9+/=\n]+-----END [A-Z0-9 ]+-----\n?)+`,
		"not PEM blocks from -----BEGIN …----- to -----END …-----",
	),
);
export type ColonHexFingerprint = B.ColonHexFingerprint;
export const ColonHexFingerprint: Guard<string, B.ColonHexFingerprint> = /* @__PURE__ */ string(
	"ColonHexFingerprint",
	/* @__PURE__ */ matches(
		"[0-9A-F]{2}(:[0-9A-F]{2})+",
		"not pairs of uppercase hex digits joined by colons, such as AB:CD",
	),
);

// ## URLs

export type AbsoluteUrl = B.AbsoluteUrl;
export const AbsoluteUrl: Guard<string, B.AbsoluteUrl> = /* @__PURE__ */ string(
	"AbsoluteUrl",
	(value) => URL.canParse(value) || "not a URL that URL.canParse() takes",
);
export type DataUrl = B.DataUrl;
export const DataUrl: Guard<string, B.DataUrl> = /* @__PURE__ */ string(
	"DataUrl",
	(value) => (value.startsWith("data:") && URL.canParse(value)) || "not a URL that starts with data:",
);
export type Origin = B.Origin;
export const Origin: Guard<string, B.Origin> = /* @__PURE__ */ string("Origin", (value) => {
	if (!URL.canParse(value)) return "not a URL";
	const { origin } = new URL(value);
	return origin === value || `its origin is ${describe(origin)}`;
});
export type EncodedUri = B.EncodedUri;
export const EncodedUri: Guard<string, B.EncodedUri> = /* @__PURE__ */ string(
	"EncodedUri",
	// What encodeURI() leaves as it is, and its escapes.
	(value) =>
		(/^[\w;,/?:@&=+$.!~*'()#%-]*$/.test(value) && parses(() => decodeURI(value)) === true) ||
		"not what encodeURI() returns",
);
export type EncodedUriComponent = B.EncodedUriComponent;
export const EncodedUriComponent: Guard<string, B.EncodedUriComponent> = /* @__PURE__ */ string(
	"EncodedUriComponent",
	(value) =>
		(/^[\w.!~*'()%-]*$/.test(value) && parses(() => decodeURIComponent(value)) === true) ||
		"not what encodeURIComponent() returns",
);
export type FormUrlEncoded = B.FormUrlEncoded;
export const FormUrlEncoded: Guard<string, B.FormUrlEncoded> = /* @__PURE__ */ string("FormUrlEncoded", (value) => {
	const written = new URLSearchParams(value).toString();
	return written === value || `URLSearchParams writes it as ${describe(written)}`;
});

// ## Dates

export type IsoUtcString = B.IsoUtcString;
export const IsoUtcString: Guard<string, B.IsoUtcString> = /* @__PURE__ */ string(
	"IsoUtcString",
	/* @__PURE__ */ matches(
		String.raw`([+-]\d{6}|\d{4})-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z`,
		"not what Date#toISOString() returns, such as 2026-01-31T12:00:00.000Z",
	),
);
export type IsoInstant = B.IsoInstant;
export const IsoInstant: Guard<string, B.IsoInstant> = /* @__PURE__ */ string(
	"IsoInstant",
	/* @__PURE__ */ matches(
		String.raw`${date}T${time}(Z|[+-]\d\d:\d\d)`,
		"not a date and time with Z or an offset, such as 2026-01-31T12:00Z",
	),
);
export type IsoDate = B.IsoDate;
export const IsoDate: Guard<string, B.IsoDate> = /* @__PURE__ */ string(
	"IsoDate",
	/* @__PURE__ */ matches(date + calendar, "not a date such as 2026-01-31"),
);
export type IsoTime = B.IsoTime;
export const IsoTime: Guard<string, B.IsoTime> = /* @__PURE__ */ string(
	"IsoTime",
	/* @__PURE__ */ matches(time, "not a time such as 12:00 or 12:00:00"),
);
export type IsoDateTime = B.IsoDateTime;
export const IsoDateTime: Guard<string, B.IsoDateTime> = /* @__PURE__ */ string(
	"IsoDateTime",
	/* @__PURE__ */ matches(`${date}T${time}${calendar}`, "not a date and time such as 2026-01-31T12:00"),
);
export type IsoZonedDateTime = B.IsoZonedDateTime;
export const IsoZonedDateTime: Guard<string, B.IsoZonedDateTime> = /* @__PURE__ */ string(
	"IsoZonedDateTime",
	/* @__PURE__ */ matches(
		String.raw`${date}T${time}[+-]\d\d:\d\d(\[[^\]]+\])+`,
		"not a date and time with an offset and a time zone, such as 2026-01-31T12:00+01:00[Europe/Paris]",
	),
);
export type IsoYearMonth = B.IsoYearMonth;
export const IsoYearMonth: Guard<string, B.IsoYearMonth> = /* @__PURE__ */ string(
	"IsoYearMonth",
	/* @__PURE__ */ matches(String.raw`[+-]?\d{4,6}-\d\d(-\d\d${calendar})?`, "not a year and month such as 2026-01"),
);
export type IsoMonthDay = B.IsoMonthDay;
export const IsoMonthDay: Guard<string, B.IsoMonthDay> = /* @__PURE__ */ string(
	"IsoMonthDay",
	/* @__PURE__ */ matches(String.raw`(${date}${calendar}|\d\d-\d\d)`, "not a month and day such as 01-31"),
);
export type IsoDuration = B.IsoDuration;
export const IsoDuration: Guard<string, B.IsoDuration> = /* @__PURE__ */ string(
	"IsoDuration",
	/* @__PURE__ */ matches(
		String.raw`[+-]?P(?=.)(\d+[YMWD])*(T(\d+(\.\d+)?[HMS])+)?`,
		"not a duration such as PT1H30M",
	),
);
export type HttpDate = B.HttpDate;
export const HttpDate: Guard<string, B.HttpDate> = /* @__PURE__ */ string(
	"HttpDate",
	/* @__PURE__ */ matches(
		String.raw`(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d\d (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d\d:\d\d:\d\d GMT`,
		"not an HTTP date such as Sat, 31 Jan 2026 12:00:00 GMT",
	),
);

// ## Text

export type WellFormedString = B.WellFormedString;
export const WellFormedString: Guard<string, B.WellFormedString> = /* @__PURE__ */ string(
	"WellFormedString",
	(value) => value.isWellFormed() || "has a lone surrogate",
);
export type NfcString = B.NfcString;
export const NfcString: Guard<string, B.NfcString> = /* @__PURE__ */ string(
	"NfcString",
	(value) => value.normalize("NFC") === value || "not in NFC",
);
export type NfdString = B.NfdString;
export const NfdString: Guard<string, B.NfdString> = /* @__PURE__ */ string(
	"NfdString",
	(value) => value.normalize("NFD") === value || "not in NFD",
);
export type NfkcString = B.NfkcString;
export const NfkcString: Guard<string, B.NfkcString> = /* @__PURE__ */ string(
	"NfkcString",
	(value) => value.normalize("NFKC") === value || "not in NFKC",
);
export type NfkdString = B.NfkdString;
export const NfkdString: Guard<string, B.NfkdString> = /* @__PURE__ */ string(
	"NfkdString",
	(value) => value.normalize("NFKD") === value || "not in NFKD",
);
export type RegExpSource = B.RegExpSource;
export const RegExpSource: Guard<string, B.RegExpSource> = /* @__PURE__ */ string("RegExpSource", (value) =>
	parses(() => new RegExp(value)),
);
export type CssIdentifier = B.CssIdentifier;
// CSS Syntax's ident-token, as CSS.escape() writes one: an escape is a backslash and up to six hex
// digits (with one whitespace after them), or a backslash and any other character but a newline.
const cssEscape = String.raw`\\([0-9A-Fa-f]{1,6}[ \t\n]?|[^\n\r\f0-9A-Fa-f])`;
const cssName = String.raw`([A-Za-z0-9_-]|[^\x00-\x7F]|${cssEscape})`;
export const CssIdentifier: Guard<string, B.CssIdentifier> = /* @__PURE__ */ string(
	"CssIdentifier",
	/* @__PURE__ */ matches(
		String.raw`(--|-?([A-Za-z_]|[^\x00-\x7F]|${cssEscape}))${cssName}*`,
		"not a CSS identifier as CSS.escape() writes one",
	),
);

// ## Identity

export type UUID = B.UUID;
export const UUID: Guard<string, B.UUID> = /* @__PURE__ */ string(
	"UUID",
	/* @__PURE__ */ matches(
		"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}",
		"not a lowercase UUID in 8-4-4-4-12 hex digits",
	),
);
export type Uid = B.Uid;
export const Uid: Guard<number, B.Uid> = /* @__PURE__ */ number("Uid", count);
export type Gid = B.Gid;
export const Gid: Guard<number, B.Gid> = /* @__PURE__ */ number("Gid", count);
export type Pid = B.Pid;
export const Pid: Guard<number, B.Pid> = /* @__PURE__ */ number("Pid", positive);
export type AsyncId = B.AsyncId;
export const AsyncId: Guard<number, B.AsyncId> = /* @__PURE__ */ number("AsyncId", count);
export type TimerId = B.TimerId;
export const TimerId: Guard<number, B.TimerId> = /* @__PURE__ */ number("TimerId", positive);
export type AnimationFrameId = B.AnimationFrameId;
export const AnimationFrameId: Guard<number, B.AnimationFrameId> = /* @__PURE__ */ number("AnimationFrameId", positive);
export type IdleCallbackId = B.IdleCallbackId;
export const IdleCallbackId: Guard<number, B.IdleCallbackId> = /* @__PURE__ */ number("IdleCallbackId", positive);
export type ThreadId = B.ThreadId;
export const ThreadId: Guard<number, B.ThreadId> = /* @__PURE__ */ number("ThreadId", count);
export type ClusterWorkerId = B.ClusterWorkerId;
export const ClusterWorkerId: Guard<number, B.ClusterWorkerId> = /* @__PURE__ */ number("ClusterWorkerId", positive);
export type Http2StreamId = B.Http2StreamId;
export const Http2StreamId: Guard<number, B.Http2StreamId> = /* @__PURE__ */ number(
	"Http2StreamId",
	/* @__PURE__ */ within(2 ** 31 - 1, "2 ** 31 - 1"),
);
export type TestId = B.TestId;
export const TestId: Guard<number, B.TestId> = /* @__PURE__ */ number("TestId", count);
export type InteractionId = B.InteractionId;
export const InteractionId: Guard<number, B.InteractionId> = /* @__PURE__ */ number("InteractionId", positive);
export type PointerId = B.PointerId;
export const PointerId: Guard<number, B.PointerId> = /* @__PURE__ */ number("PointerId", count);
export type GeolocationWatchId = B.GeolocationWatchId;
export const GeolocationWatchId: Guard<number, B.GeolocationWatchId> = /* @__PURE__ */ number(
	"GeolocationWatchId",
	positive,
);
export type Pointer = B.Pointer;
export const Pointer: Guard<bigint, B.Pointer> = /* @__PURE__ */ bigint("Pointer");

// ## Locales

export type UnicodeCanonicalizedLocaleIdentifier = B.UnicodeCanonicalizedLocaleIdentifier;
export const UnicodeCanonicalizedLocaleIdentifier: Guard<string, B.UnicodeCanonicalizedLocaleIdentifier> =
	/* @__PURE__ */ string("UnicodeCanonicalizedLocaleIdentifier", (value) => {
		const found = parses(() => Intl.getCanonicalLocales(value));
		if (found !== true) return found;
		const [canonical] = Intl.getCanonicalLocales(value);
		return canonical === value || `its canonical form is ${describe(canonical)}`;
	});
export type TimeZoneId = B.TimeZoneId;
export const TimeZoneId: Guard<string, B.TimeZoneId> = /* @__PURE__ */ string("TimeZoneId", (value) =>
	// The copies' timeZone option takes a TimeZoneId: this is the check that makes one.
	parses(() => new Intl.DateTimeFormat("en", { timeZone: value as B.TimeZoneId })),
);
export type CurrencyCode = B.CurrencyCode;
export const CurrencyCode: Guard<string, B.CurrencyCode> = /* @__PURE__ */ string(
	"CurrencyCode",
	/* @__PURE__ */ matches("[A-Z]{3}", "not three uppercase letters, such as USD"),
);

// ## Network

export type Port = B.Port;
export const Port: Guard<number, B.Port> = /* @__PURE__ */ number("Port", /* @__PURE__ */ within(65535));
export type MacAddress = B.MacAddress;
export const MacAddress: Guard<string, B.MacAddress> = /* @__PURE__ */ string(
	"MacAddress",
	/* @__PURE__ */ matches("[0-9a-f]{2}(:[0-9a-f]{2}){5}", "not six pairs of lowercase hex digits joined by colons"),
);
export type HeaderName = B.HeaderName;
export const HeaderName: Guard<string, B.HeaderName> = /* @__PURE__ */ string(
	"HeaderName",
	(value) => token.test(value) || "not an HTTP token",
);
export type LowercaseHeaderName = B.LowercaseHeaderName;
export const LowercaseHeaderName: Guard<string, B.LowercaseHeaderName> = /* @__PURE__ */ string(
	"LowercaseHeaderName",
	(value) => (token.test(value) ? value === value.toLowerCase() || "not lowercase" : "not an HTTP token"),
);
export type MimeType = B.MimeType;
// A type and a subtype, then parameters, each a name and a value that is a token, a quoted string,
// or other visible characters but ";" and '"', as browsers write `codecs=vp8,opus`.
export const MimeType: LiteralGuard<"MimeType", B.MimeType> = /* @__PURE__ */ literal(
	"MimeType",
	String.raw`${mimeToken}/${mimeToken}([ \t]*;[ \t]*${mimeToken}=("([^"\\]|\\.)*"|[!#-:<-~]+))*`,
	"not a type and a subtype, then any parameters, such as text/html;charset=utf-8",
);
export type MimeEssence = B.MimeEssence;
export const MimeEssence: LiteralGuard<"MimeEssence", B.MimeEssence> = /* @__PURE__ */ literal(
	"MimeEssence",
	`${lowercaseMimeToken}/${lowercaseMimeToken}`,
	"not a type and a subtype in lowercase without parameters, such as text/html",
);
export type MimeRange = B.MimeRange;
export const MimeRange: LiteralGuard<"MimeRange", B.MimeRange> = /* @__PURE__ */ literal(
	"MimeRange",
	`(\\*/\\*|${lowercaseMimeTokenWithoutStar}/(\\*|${lowercaseMimeTokenWithoutStar}))`,
	"not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*",
);
