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

// Builds a guard from the brand's name, its primitive's `typeof`, and a test of a value of that type.
export function guard<P extends string | number | bigint, T extends P>(
	name: string,
	type: "string" | "number" | "bigint",
	test: (value: P) => boolean,
): Guard<P, T> {
	const is = (value: unknown): value is T => typeof value === type && test(value as P);
	const assert: (value: unknown) => asserts value is T = (value) => {
		if (!is(value)) throw new TypeError(`Not a ${name}: ${String(value)}`);
	};
	return Object.assign(
		(value: P): T => {
			assert(value);
			return value;
		},
		{ is, assert },
	);
}

const string = <T extends string>(name: string, test: (value: string) => boolean): Guard<string, T> =>
	guard(name, "string", test);
const number = <T extends number>(name: string, test: (value: number) => boolean): Guard<number, T> =>
	guard(name, "number", test);
const bigint = <T extends bigint>(name: string): Guard<bigint, T> => guard(name, "bigint", () => true);

// A unit: any number but NaN.
const unit = (value: number) => !Number.isNaN(value);
// A count, an index or an id: a safe integer from 0.
const count = (value: number) => Number.isSafeInteger(value) && value >= 0;
const positive = (value: number) => count(value) && value > 0;
const within = (max: number) => (value: number) => count(value) && value <= max;
const parses = (parse: () => unknown) => {
	try {
		parse();
		return true;
	} catch {
		return false;
	}
};
const matches = (pattern: string) => {
	const regexp = new RegExp(`^${pattern}$`);
	return (value: string) => regexp.test(value);
};
const token = /^[!#$%&'*+.^_`|~\w-]+$/;
const date = String.raw`[+-]?\d{4,6}-\d\d-\d\d`;
const time = String.raw`\d\d:\d\d(:\d\d(\.\d+)?)?`;
const calendar = String.raw`(\[u-ca=[\w-]+\])?`;

// ## Paths and files

export type FileDescriptor = B.FileDescriptor;
export const FileDescriptor: Guard<number, B.FileDescriptor> = number("FileDescriptor", count);
export type FileMode = B.FileMode;
export const FileMode: Guard<number, B.FileMode> = number("FileMode", within(0o177777));

// ## Time

export type EpochMilliseconds = B.EpochMilliseconds;
export const EpochMilliseconds: Guard<number, B.EpochMilliseconds> = number("EpochMilliseconds", unit);
export type ValidEpochMilliseconds = B.ValidEpochMilliseconds;
export const ValidEpochMilliseconds: Guard<number, B.ValidEpochMilliseconds> = number(
	"ValidEpochMilliseconds",
	(value) => Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15,
);
export type PerformanceTimestamp = B.PerformanceTimestamp;
export const PerformanceTimestamp: Guard<number, B.PerformanceTimestamp> = number(
	"PerformanceTimestamp",
	(value) => unit(value) && value >= 0,
);
export type EpochNanoseconds = B.EpochNanoseconds;
export const EpochNanoseconds: Guard<bigint, B.EpochNanoseconds> = bigint("EpochNanoseconds");

// ## Durations

export type Hours = B.Hours;
export const Hours: Guard<number, B.Hours> = number("Hours", unit);
export type Minutes = B.Minutes;
export const Minutes: Guard<number, B.Minutes> = number("Minutes", unit);
export type Seconds = B.Seconds;
export const Seconds: Guard<number, B.Seconds> = number("Seconds", unit);
export type Milliseconds = B.Milliseconds;
export const Milliseconds: Guard<number, B.Milliseconds> = number("Milliseconds", unit);
export type Microseconds = B.Microseconds;
export const Microseconds: Guard<number, B.Microseconds> = number("Microseconds", unit);
export type Nanoseconds = B.Nanoseconds;
export const Nanoseconds: Guard<number, B.Nanoseconds> = number("Nanoseconds", unit);
export type BigIntNanoseconds = B.BigIntNanoseconds;
export const BigIntNanoseconds: Guard<bigint, B.BigIntNanoseconds> = bigint("BigIntNanoseconds");

// ## Sizes

export type Bytes = B.Bytes;
export const Bytes: Guard<number, B.Bytes> = number("Bytes", count);
export type Kilobytes = B.Kilobytes;
export const Kilobytes: Guard<number, B.Kilobytes> = number("Kilobytes", count);

// ## Numbers

export type Finite = B.Finite;
export const Finite: Guard<number, B.Finite> = number("Finite", Number.isFinite);
export type Integer = B.Integer;
export const Integer: Guard<number, B.Integer> = number("Integer", Number.isInteger);
export type SafeInteger = B.SafeInteger;
export const SafeInteger: Guard<number, B.SafeInteger> = number("SafeInteger", Number.isSafeInteger);
export type Uint32 = B.Uint32;
export const Uint32: Guard<number, B.Uint32> = number("Uint32", within(2 ** 32 - 1));
export type ZeroBased = B.ZeroBased;
export const ZeroBased: Guard<number, B.ZeroBased> = number("ZeroBased", count);
export type OneBased = B.OneBased;
export const OneBased: Guard<number, B.OneBased> = number("OneBased", positive);
// Named so that importing it doesn't shadow the global NaN.
export const NotANumber: Guard<number, B.NaN> = number("NaN", Number.isNaN);

// ## Encodings

export type Hex = B.Hex;
export const Hex: Guard<string, B.Hex> = string("Hex", matches("([0-9a-f]{2})*"));
export type Base64 = B.Base64;
// Padded to a multiple of 4, as btoa() and Buffer give it.
export const Base64: Guard<string, B.Base64> = string(
	"Base64",
	matches("([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?"),
);
export type Base64Url = B.Base64Url;
// Padded (Uint8Array#toBase64 by default) or not (Buffer's "base64url"), but never a lone last character.
export const Base64Url: Guard<string, B.Base64Url> = string(
	"Base64Url",
	matches("([A-Za-z0-9_-]{4})*([A-Za-z0-9_-]{2}(==)?|[A-Za-z0-9_-]{3}=?)?"),
);
export type Json = B.Json;
export const Json: Guard<string, B.Json> = string("Json", (value) => parses(() => JSON.parse(value)));
export type Pem = B.Pem;
export const Pem: Guard<string, B.Pem> = string(
	"Pem",
	matches(String.raw`(-----BEGIN [A-Z0-9 ]+-----\n[A-Za-z0-9+/=\n]+-----END [A-Z0-9 ]+-----\n?)+`),
);
export type ColonHexFingerprint = B.ColonHexFingerprint;
export const ColonHexFingerprint: Guard<string, B.ColonHexFingerprint> = string(
	"ColonHexFingerprint",
	matches("[0-9A-F]{2}(:[0-9A-F]{2})+"),
);

// ## URLs

export type AbsoluteUrl = B.AbsoluteUrl;
export const AbsoluteUrl: Guard<string, B.AbsoluteUrl> = string("AbsoluteUrl", (value) => URL.canParse(value));
export type DataUrl = B.DataUrl;
export const DataUrl: Guard<string, B.DataUrl> = string(
	"DataUrl",
	(value) => value.startsWith("data:") && URL.canParse(value),
);
export type Origin = B.Origin;
export const Origin: Guard<string, B.Origin> = string(
	"Origin",
	(value) => URL.canParse(value) && new URL(value).origin === value,
);
export type EncodedUri = B.EncodedUri;
export const EncodedUri: Guard<string, B.EncodedUri> = string(
	"EncodedUri",
	(value) => /^[\x21-\x7e]*$/.test(value) && parses(() => decodeURI(value)),
);
export type EncodedUriComponent = B.EncodedUriComponent;
export const EncodedUriComponent: Guard<string, B.EncodedUriComponent> = string(
	"EncodedUriComponent",
	(value) => /^[\w.!~*'()%-]*$/.test(value) && parses(() => decodeURIComponent(value)),
);
export type FormUrlEncoded = B.FormUrlEncoded;
export const FormUrlEncoded: Guard<string, B.FormUrlEncoded> = string(
	"FormUrlEncoded",
	(value) => new URLSearchParams(value).toString() === value,
);

// ## Dates

export type IsoUtcString = B.IsoUtcString;
export const IsoUtcString: Guard<string, B.IsoUtcString> = string(
	"IsoUtcString",
	matches(String.raw`([+-]\d{6}|\d{4})-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z`),
);
export type IsoInstant = B.IsoInstant;
export const IsoInstant: Guard<string, B.IsoInstant> = string(
	"IsoInstant",
	matches(String.raw`${date}T${time}(Z|[+-]\d\d:\d\d)`),
);
export type IsoDate = B.IsoDate;
export const IsoDate: Guard<string, B.IsoDate> = string("IsoDate", matches(date + calendar));
export type IsoTime = B.IsoTime;
export const IsoTime: Guard<string, B.IsoTime> = string("IsoTime", matches(time));
export type IsoDateTime = B.IsoDateTime;
export const IsoDateTime: Guard<string, B.IsoDateTime> = string("IsoDateTime", matches(`${date}T${time}${calendar}`));
export type IsoZonedDateTime = B.IsoZonedDateTime;
export const IsoZonedDateTime: Guard<string, B.IsoZonedDateTime> = string(
	"IsoZonedDateTime",
	matches(String.raw`${date}T${time}[+-]\d\d:\d\d(\[[^\]]+\])+`),
);
export type IsoYearMonth = B.IsoYearMonth;
export const IsoYearMonth: Guard<string, B.IsoYearMonth> = string(
	"IsoYearMonth",
	matches(String.raw`[+-]?\d{4,6}-\d\d(-\d\d${calendar})?`),
);
export type IsoMonthDay = B.IsoMonthDay;
export const IsoMonthDay: Guard<string, B.IsoMonthDay> = string(
	"IsoMonthDay",
	matches(String.raw`(${date}${calendar}|\d\d-\d\d)`),
);
export type IsoDuration = B.IsoDuration;
export const IsoDuration: Guard<string, B.IsoDuration> = string(
	"IsoDuration",
	matches(String.raw`[+-]?P(?=.)(\d+[YMWD])*(T(\d+(\.\d+)?[HMS])+)?`),
);
export type HttpDate = B.HttpDate;
export const HttpDate: Guard<string, B.HttpDate> = string(
	"HttpDate",
	matches(
		String.raw`(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d\d (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d\d:\d\d:\d\d GMT`,
	),
);

// ## Text

export type WellFormedString = B.WellFormedString;
export const WellFormedString: Guard<string, B.WellFormedString> = string("WellFormedString", (value) =>
	value.isWellFormed(),
);
export type NfcString = B.NfcString;
export const NfcString: Guard<string, B.NfcString> = string("NfcString", (value) => value.normalize("NFC") === value);
export type NfdString = B.NfdString;
export const NfdString: Guard<string, B.NfdString> = string("NfdString", (value) => value.normalize("NFD") === value);
export type NfkcString = B.NfkcString;
export const NfkcString: Guard<string, B.NfkcString> = string(
	"NfkcString",
	(value) => value.normalize("NFKC") === value,
);
export type NfkdString = B.NfkdString;
export const NfkdString: Guard<string, B.NfkdString> = string(
	"NfkdString",
	(value) => value.normalize("NFKD") === value,
);
export type RegExpSource = B.RegExpSource;
export const RegExpSource: Guard<string, B.RegExpSource> = string("RegExpSource", (value) =>
	parses(() => new RegExp(value)),
);
export type CssIdentifier = B.CssIdentifier;
// CSS Syntax's ident-token, as CSS.escape() writes one: an escape is a backslash and up to six hex
// digits (with one whitespace after them), or a backslash and any other character but a newline.
const cssEscape = String.raw`\\([0-9A-Fa-f]{1,6}[ \t\n]?|[^\n\r\f0-9A-Fa-f])`;
const cssName = String.raw`([A-Za-z0-9_-]|[^\x00-\x7F]|${cssEscape})`;
export const CssIdentifier: Guard<string, B.CssIdentifier> = string(
	"CssIdentifier",
	matches(String.raw`(--|-?([A-Za-z_]|[^\x00-\x7F]|${cssEscape}))${cssName}*`),
);

// ## Identity

export type UUID = B.UUID;
export const UUID: Guard<string, B.UUID> = string("UUID", matches("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}"));
export type Uid = B.Uid;
export const Uid: Guard<number, B.Uid> = number("Uid", count);
export type Gid = B.Gid;
export const Gid: Guard<number, B.Gid> = number("Gid", count);
export type Pid = B.Pid;
export const Pid: Guard<number, B.Pid> = number("Pid", positive);
export type AsyncId = B.AsyncId;
export const AsyncId: Guard<number, B.AsyncId> = number("AsyncId", count);
export type TimerId = B.TimerId;
export const TimerId: Guard<number, B.TimerId> = number("TimerId", positive);
export type AnimationFrameId = B.AnimationFrameId;
export const AnimationFrameId: Guard<number, B.AnimationFrameId> = number("AnimationFrameId", positive);
export type IdleCallbackId = B.IdleCallbackId;
export const IdleCallbackId: Guard<number, B.IdleCallbackId> = number("IdleCallbackId", positive);
export type ThreadId = B.ThreadId;
export const ThreadId: Guard<number, B.ThreadId> = number("ThreadId", count);
export type ClusterWorkerId = B.ClusterWorkerId;
export const ClusterWorkerId: Guard<number, B.ClusterWorkerId> = number("ClusterWorkerId", positive);
export type Http2StreamId = B.Http2StreamId;
export const Http2StreamId: Guard<number, B.Http2StreamId> = number("Http2StreamId", within(2 ** 31 - 1));
export type TestId = B.TestId;
export const TestId: Guard<number, B.TestId> = number("TestId", count);
export type InteractionId = B.InteractionId;
export const InteractionId: Guard<number, B.InteractionId> = number("InteractionId", positive);
export type PointerId = B.PointerId;
export const PointerId: Guard<number, B.PointerId> = number("PointerId", count);
export type GeolocationWatchId = B.GeolocationWatchId;
export const GeolocationWatchId: Guard<number, B.GeolocationWatchId> = number("GeolocationWatchId", positive);
export type Pointer = B.Pointer;
export const Pointer: Guard<bigint, B.Pointer> = bigint("Pointer");

// ## Locales

export type LanguageTag = B.LanguageTag;
export const LanguageTag: Guard<string, B.LanguageTag> = string("LanguageTag", (value) =>
	parses(() => {
		const [canonical, ...more] = Intl.getCanonicalLocales(value);
		if (canonical !== value || more.length) throw new RangeError(value);
	}),
);
export type TimeZoneId = B.TimeZoneId;
export const TimeZoneId: Guard<string, B.TimeZoneId> = string("TimeZoneId", (value) =>
	parses(() => new Intl.DateTimeFormat("en", { timeZone: value })),
);
export type CurrencyCode = B.CurrencyCode;
export const CurrencyCode: Guard<string, B.CurrencyCode> = string("CurrencyCode", matches("[A-Z]{3}"));

// ## Network

export type Port = B.Port;
export const Port: Guard<number, B.Port> = number("Port", within(65535));
export type MacAddress = B.MacAddress;
export const MacAddress: Guard<string, B.MacAddress> = string("MacAddress", matches("[0-9a-f]{2}(:[0-9a-f]{2}){5}"));
export type HeaderName = B.HeaderName;
export const HeaderName: Guard<string, B.HeaderName> = string("HeaderName", (value) => token.test(value));
export type LowercaseHeaderName = B.LowercaseHeaderName;
export const LowercaseHeaderName: Guard<string, B.LowercaseHeaderName> = string(
	"LowercaseHeaderName",
	(value) => token.test(value) && value === value.toLowerCase(),
);
