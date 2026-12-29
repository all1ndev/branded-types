// Hand-written cases for every guard: the values it takes and the values it refuses, edge cases
// first (NaN, infinities, -0, the bounds, a near miss of each format). For each value it checks all
// three ways to use a guard: is() answers, assert() returns or throws a TypeError naming the brand,
// and the call returns the same value or throws. Every guard also refuses every value of another
// type, boxed primitives included.
//
// packages-private-test/brands runs the guards on what the branded APIs return; this file, beside
// them, is where a guard's own rules are pinned down. Node runs it with its types stripped and
// node:test, with no install, and the Windows job runs it with Windows' path rules.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import * as core from "./index.ts";
import type { Guard, LiteralArgument } from "./index.ts";
import * as node from "./node.ts";

const { guard: makeGuard, BrandError, ...anywhere } = core;
const guards = { ...anywhere, ...node };
type Name = keyof typeof guards;
type Primitive = "string" | "number" | "bigint";
type Cases = { type: Primitive; valid: unknown[]; invalid: unknown[] };

const MAX = Number.MAX_SAFE_INTEGER;
const windows = process.platform === "win32";

// Units: nothing in a number says its unit, so any number but NaN.
const unit: Cases = {
	type: "number",
	valid: [0, -0, 1, 1.5, -250, 1e-300, Number.MAX_VALUE, Infinity, -Infinity],
	invalid: [NaN],
};
// Counts, sizes and ids from 0: safe integers, never negative.
const count: Cases = {
	type: "number",
	valid: [0, -0, 1, 42, MAX],
	invalid: [-1, 1.5, 0.1, MAX + 1, 2 ** 53, NaN, Infinity, -Infinity, -MAX],
};
// Ids the runtime hands out from 1.
const positive: Cases = {
	type: "number",
	valid: [1, 2, MAX],
	invalid: [0, -0, -1, 1.5, MAX + 1, NaN, Infinity],
};
const upTo = (max: number): Cases => ({
	type: "number",
	valid: [0, 1, max - 1, max],
	invalid: [max + 1, -1, 0.5, max - 0.5, NaN, Infinity, -Infinity],
});
const anyBigInt: Cases = { type: "bigint", valid: [0n, 1n, -1n, 2n ** 64n, -(2n ** 64n)], invalid: [] };
const string = (valid: string[], invalid: string[]): Cases => ({ type: "string", valid, invalid });

const cases: { [K in Name]: Cases } = {
	// Paths and files
	AbsolutePath: windows
		? string(
				["C:\\", "C:\\Users\\a", "C:/a", "\\\\server\\share\\a", "\\a", "/a"],
				["", "a", "C:a", ".\\a", "..\\a"],
			)
		: string(["/", "/tmp", "/tmp/a b", "//a", "/a/../b"], ["", "a", "./a", "../a", "~/a", "C:\\a"]),
	FileDescriptor: count,
	FileMode: upTo(0o177777),
	DottedExtension: string(
		[".pdf", ".PDF", ".a b", ".x\\y", ".-"],
		["", ".", "..", "pdf", ".tar.gz", "./a", ".a/b", "a.pdf"],
	),
	DotlessExtension: string(["pdf", "PDF", "a b", "x\\y", "-"], ["", ".", ".pdf", "tar.gz", "a/b", "/"]),

	// Time
	EpochMilliseconds: unit,
	ValidEpochMilliseconds: {
		type: "number",
		valid: [0, -0, 1, Date.UTC(2024, 0, 1), 8.64e15, -8.64e15],
		invalid: [8.64e15 + 1, -8.64e15 - 1, 1.5, NaN, Infinity, -Infinity],
	},
	PerformanceTimestamp: {
		type: "number",
		valid: [0, -0, 0.005, 1234.567, Infinity],
		invalid: [-0.001, -1, -Infinity, NaN],
	},
	EpochNanoseconds: anyBigInt,

	// Durations
	Hours: unit,
	Minutes: unit,
	Seconds: unit,
	Milliseconds: unit,
	Microseconds: unit,
	Nanoseconds: unit,
	BigIntNanoseconds: anyBigInt,

	// Sizes
	Bytes: count,
	Kilobytes: count,

	// Numbers
	Finite: {
		type: "number",
		valid: [0, -0, 1, -1.5, Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE, 2 ** 60],
		invalid: [NaN, Infinity, -Infinity],
	},
	Integer: {
		type: "number",
		valid: [0, -0, 1, -3, MAX, MAX + 1, 2 ** 60, 1e300, -1e300],
		invalid: [1.5, -0.5, Number.MIN_VALUE, NaN, Infinity, -Infinity],
	},
	SafeInteger: {
		type: "number",
		valid: [0, -0, 1, -1, MAX, -MAX],
		invalid: [MAX + 1, -MAX - 1, 2 ** 60, 1.5, NaN, Infinity, -Infinity],
	},
	Uint32: upTo(2 ** 32 - 1),
	ZeroBased: count,
	OneBased: positive,
	NotANumber: { type: "number", valid: [NaN, 0 / 0, Number.NaN], invalid: [0, -0, 1, Infinity, -Infinity] },

	// Encodings
	Hex: string(
		["", "00", "0a", "deadbeef", "0123456789abcdef"],
		["0", "abc", "DEADBEEF", "0A", "zz", "0x00", " 00", "00 "],
	),
	Base64: string(
		["", "YQ==", "YWI=", "YWJj", "a+/9", "AAAAAAAA", "/+/+"],
		["a", "ab", "abc", "YQ", "YQ=", "YQ===", "Y===", "a=bc", "YQ==YQ==", "a-b_", "Y Q=", "YWJj\n", "===="],
	),
	Base64Url: string(
		["", "YQ", "YQ==", "YWI", "YWI=", "YWJj", "a-b_", "____"],
		["a", "YWJja", "YQ=", "YQ===", "YWI==", "a+b/", "a=bc", "YQ==YQ", "Y Q", "===="],
	),
	Json: string(
		["{}", "[]", '"a"', "1", "-1.5e3", "true", "null", ' {"a": [1, {"b": null}]} '],
		["", " ", "{", "{'a': 1}", "{a: 1}", "undefined", "NaN", "[1,]", "01", '"a'],
	),
	Pem: string(
		[
			"-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n",
			"-----BEGIN PUBLIC KEY-----\nMII+/=\nABC\n-----END PUBLIC KEY-----",
			"-----BEGIN A-----\nAA==\n-----END A-----\n-----BEGIN B-----\nBB==\n-----END B-----\n",
		],
		[
			"",
			"MIIB",
			"-----BEGIN CERTIFICATE-----\n-----END CERTIFICATE-----\n",
			"-----begin certificate-----\nMIIB\n-----end certificate-----\n",
			"-----BEGIN CERTIFICATE-----MIIB-----END CERTIFICATE-----",
			" -----BEGIN A-----\nAA==\n-----END A-----\n",
		],
	),
	ColonHexFingerprint: string(
		["AB:CD", "00:11:22:33", "FF:00"],
		["", "AB", "ABCD", "ab:cd", "AB:CD:", ":AB:CD", "AB-CD", "A:BC"],
	),

	// URLs
	AbsoluteUrl: string(
		[
			"https://example.com",
			"https://example.com/a?b#c",
			"file:///tmp/a",
			"data:,x",
			"urn:isbn:0451450523",
			"mailto:a@b.c",
			"blob:https://a.b/x",
		],
		["", "/path", "path", "example.com", "//example.com", "http://[::1", "https://exa mple.com", "?a=1"],
	),
	DataUrl: string(
		["data:,", "data:,x", "data:text/plain;base64,YQ==", "data:image/svg+xml,%3Csvg%3E"],
		["", "data", "https://a.b", "DATA:,x", " data:,x", "blob:data:,x"],
	),
	Origin: string(
		[
			"https://example.com",
			"http://localhost:8080",
			"http://127.0.0.1",
			"https://[::1]:8443",
			"https://xn--nxasmq6b.com",
		],
		[
			"",
			"null",
			"https://example.com/",
			"https://example.com/path",
			"https://Example.com",
			"https://example.com:443",
			"http://example.com:80",
			"file:///a",
			"https://user@example.com",
			"example.com",
		],
	),
	EncodedUri: string(
		["", "abc", "https://example.com/a%20b?c=d&e=f#g", "%E2%82%AC", "a/b?c#d;e,f"],
		["a b", "%", "%E2%82", "%zz", "é", "€", "a\nb", "a<b", "[a]", "a^b", "{a}", "a|b", "a\\b", '"a"', "`a`"],
	),
	EncodedUriComponent: string(
		["", "abc", "a%2Fb", "-_.!~*'()", "%E2%82%AC"],
		["a/b", "a b", "a?b", "a#b", "a&b", "%", "%E2%82", "é"],
	),
	FormUrlEncoded: string(
		["", "a=1", "a=1&b=2", "a=b+c", "a=%2F", "a=&b=", "a=%C3%A9"],
		["a", "a=b c", "a=%2f", "?a=1", "a=1&", "a=é", "a=b*c="],
	),

	// Dates
	IsoUtcString: string(
		["2024-01-02T03:04:05.678Z", "+275760-09-13T00:00:00.000Z", "-000001-01-01T00:00:00.000Z"],
		[
			"",
			"2024-01-02T03:04:05Z",
			"2024-01-02",
			"2024-01-02T03:04:05.678+00:00",
			"2024-01-02T03:04:05.67Z",
			"2024-01-02 03:04:05.678Z",
		],
	),
	IsoInstant: string(
		[
			"2024-01-02T03:04Z",
			"2024-01-02T03:04:05Z",
			"2024-01-02T03:04:05.123456789+01:00",
			"+002024-01-02T03:04:05-08:00",
		],
		[
			"",
			"2024-01-02T03:04:05",
			"2024-01-02",
			"2024-01-02T03:04:05+0100",
			"2024-01-02T03:04:05z",
			"2024-01-02T3:04Z",
		],
	),
	IsoDate: string(
		["2024-01-02", "+002024-01-02", "-000001-01-01", "2024-01-02[u-ca=iso8601]"],
		["", "2024-1-2", "20240102", "2024-01-02T00:00", "24-01-02", "2024-01-02[Europe/Paris]"],
	),
	IsoTime: string(
		["03:04", "03:04:05", "03:04:05.123", "23:59:60"],
		["", "3:04", "03:04:05Z", "T03:04", "03", "03:04:05+01:00"],
	),
	IsoDateTime: string(
		["2024-01-02T03:04", "2024-01-02T03:04:05", "2024-01-02T03:04:05.5[u-ca=gregory]"],
		["", "2024-01-02", "2024-01-02T03:04Z", "2024-01-02 03:04", "2024-01-02T03:04+01:00"],
	),
	IsoZonedDateTime: string(
		[
			"2024-01-02T03:04:05+01:00[Europe/Paris]",
			"2024-01-02T03:04+00:00[UTC][u-ca=iso8601]",
			"2024-01-02T03:04:05.5-05:00[America/New_York]",
		],
		[
			"",
			"2024-01-02T03:04:05+01:00",
			"2024-01-02T03:04:05[Europe/Paris]",
			"2024-01-02T03:04:05Z[UTC]",
			"2024-01-02T03:04:05+01:00[]",
		],
	),
	IsoYearMonth: string(
		["2024-01", "+002024-01", "2024-01-01[u-ca=hebrew]"],
		["", "2024", "2024-1", "202401", "2024-01-01T00:00"],
	),
	IsoMonthDay: string(
		["01-02", "1972-01-02", "1972-01-02[u-ca=chinese]"],
		["", "1-2", "--01-02", "0102", "01-02-03"],
	),
	IsoDuration: string(
		["PT1H", "P1Y2M3DT4H5M6.5S", "-P1W", "+P1D", "P0D", "PT0.000000001S", "PT1.5M"],
		["", "P", "PT", "1H", "P1H", "P1.5D", "PT1H2D", "p1d", "P1DT"],
	),
	HttpDate: string(
		["Tue, 02 Jan 2024 03:04:05 GMT", "Sun, 31 Dec 1899 23:59:59 GMT"],
		[
			"",
			"Tue, 2 Jan 2024 03:04:05 GMT",
			"Tuesday, 02 Jan 2024 03:04:05 GMT",
			"Tue, 02 Jan 2024 03:04:05 UTC",
			"Tue Jan 02 2024",
			"Tue, 02 jan 2024 03:04:05 GMT",
			"2024-01-02T03:04:05Z",
		],
	),

	// Text
	WellFormedString: string(
		["", "abc", "😀", "\uD83D\uDE00", "é"],
		["\uD800", "\uDC00", "a\uDC00b", "\uD83D", "😀\uD800"],
	),
	NfcString: string(["", "abc", "\u00E9", "ﬁ"], ["e\u0301", "a\u030A"]),
	NfdString: string(["", "abc", "e\u0301", "ﬁ"], ["\u00E9", "\u00C5"]),
	NfkcString: string(["", "abc", "\u00E9"], ["ﬁ", "e\u0301", "\u2460"]),
	NfkdString: string(["", "abc", "e\u0301"], ["ﬁ", "\u00E9", "\u2460"]),
	RegExpSource: string(
		["", "a+", "(?:x)", "\\d", "[a-z]", "(?<name>a)"],
		["(", ")", "[", "*", "a{2,1}", "(?<1>a)", "\\"],
	),
	CssIdentifier: string(
		["a", "-foo", "_a1", "--", "--x", "\\31 23", "\\-", "a\\ b", "\\31\t", "é", "\uFFFD", "a\\:b"],
		["", "-", "1a", "-1a", " a", "a b", "\t", "a\nb", "a\\", "a:b", "#a", ".a"],
	),

	// Identity
	UUID: string(
		["123e4567-e89b-12d3-a456-426614174000", "00000000-0000-0000-0000-000000000000", crypto.randomUUID()],
		[
			"",
			"123E4567-E89B-12D3-A456-426614174000",
			"123e4567e89b12d3a456426614174000",
			"{123e4567-e89b-12d3-a456-426614174000}",
			"123e4567-e89b-12d3-a456-42661417400",
			"123e4567-e89b-12d3-a456-4266141740000",
			"g23e4567-e89b-12d3-a456-426614174000",
		],
	),
	Uid: count,
	Gid: count,
	Pid: positive,
	AsyncId: count,
	TimerId: positive,
	AnimationFrameId: positive,
	IdleCallbackId: positive,
	ThreadId: count,
	ClusterWorkerId: positive,
	Http2StreamId: upTo(2 ** 31 - 1),
	TestId: count,
	InteractionId: positive,
	PointerId: count,
	GeolocationWatchId: positive,
	Pointer: anyBigInt,

	// Locales
	UnicodeCanonicalizedLocaleIdentifier: string(
		["en", "en-US", "zh-Hant-TW", "und", "de-CH-1996", "sr-Latn"],
		["", "en_US", "EN-us", "en-us", "x", "en-", "-en", "en US", "123"],
	),
	TimeZoneId: string(
		["UTC", "Europe/Paris", "America/New_York", "Asia/Kolkata"],
		["", "Mars/Olympus", "Europe/Pariss", "Not a zone"],
	),
	CurrencyCode: string(["USD", "EUR", "JPY"], ["", "usd", "Usd", "US", "USDD", "U$D", "123"]),

	// Network
	IPv4: string(
		["0.0.0.0", "127.0.0.1", "255.255.255.255", "10.1.2.3"],
		["", "256.0.0.1", "1.2.3", "1.2.3.4.5", "01.2.3.4", "::1", "1.2.3.4/8", " 1.2.3.4"],
	),
	IPv6: string(
		["::", "::1", "2001:db8::1", "fe80::1%eth0", "::ffff:127.0.0.1", "2001:0db8:0000:0000:0000:0000:0000:0001"],
		["", "1.2.3.4", "2001:db8:::1", "gggg::1", "[::1]", "1:2:3:4:5:6:7:8:9", "::1/128"],
	),
	Cidr: string(
		["10.0.0.0/8", "0.0.0.0/0", "192.168.0.1/32", "::/0", "2001:db8::/32", "::1/128"],
		[
			"",
			"10.0.0.0",
			"10.0.0.0/",
			"/8",
			"10.0.0.0/33",
			"10.0.0.0/999",
			"::/129",
			"10.0.0.0/08",
			"10.0.0.0/-1",
			"a/8",
			"10.0.0.0/8/8",
			"10.0.0.0/ 8",
		],
	),
	Port: upTo(65535),
	MacAddress: string(
		["00:1a:2b:3c:4d:5e", "ff:ff:ff:ff:ff:ff"],
		["", "00:1A:2B:3C:4D:5E", "00-1a-2b-3c-4d-5e", "00:1a:2b:3c:4d", "00:1a:2b:3c:4d:5e:6f", "001a2b3c4d5e"],
	),
	HeaderName: string(
		["Content-Type", "x-custom", "a", "!#$%&'*+.^_`|~", "X-1"],
		["", "a b", "a:b", "é", "a\nb", "a\tb", "(a)", "a/b", '"a"'],
	),
	LowercaseHeaderName: string(["content-type", "x-1", "a"], ["", "Content-Type", "X", "a b", "a:b"]),
	MimeEssence: string(
		["text/html", "image/svg+xml", "application/vnd.api+json", "a/b"],
		["", "Text/HTML", "text/html;charset=utf-8", "text/html ", "text", "text/html/x", "tëxt/html"],
	),
	MimeRange: string(
		["image/png", "image/*", "*/*", "image/svg+xml", "application/vnd.api+json", "a/b"],
		[
			"",
			"*/png",
			"ima*ge/p*g",
			"image/p*g",
			"image/**",
			"*",
			"image",
			"Image/PNG",
			"image/*;q=0.8",
			"text/html;charset=utf-8",
			" image/png",
			"image/png ",
			"image/png/x",
			'image/"png"',
			"image/png\n",
		],
	),
	MimeType: string(
		[
			"text/html",
			"text/html;charset=utf-8",
			"IMAGE/PNG",
			"application/vnd.api+json",
			"image/*",
			'video/webm; codecs="vp8, opus"',
			"video/webm;codecs=vp8,opus",
			'text/plain;x="a\\"b"',
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		],
		[
			"",
			"text",
			"text/",
			"/html",
			"text/html/x",
			"text /html",
			" text/html",
			"text/html ",
			"text/html;",
			"text/html;charset",
			"text/html;charset=",
			'text/plain;x="a',
			"text/html;charset=utf 8",
			"tëxt/html",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document;",
		],
	),
};

// Values of every other kind, which no guard takes.
const others: Record<Primitive, unknown[]> = {
	string: [0, 1n, NaN],
	number: ["0", "1", 0n, 1n],
	bigint: [0, 1, "1"],
};
const neither = [
	null,
	undefined,
	true,
	false,
	{},
	[],
	[1],
	() => 1,
	Symbol("a"),
	new Date(0),
	Object(1),
	Object("a"),
	Object(1n),
];
const show = (value: unknown) =>
	typeof value === "string"
		? JSON.stringify(value)
		: typeof value === "bigint"
			? `${value}n`
			: Object.is(value, -0)
				? "-0"
				: String(value);

// The brand's name, as the guard's errors say it: the NaN brand's guard is NotANumber.
const brandName = (name: string) => (name === "NotANumber" ? "NaN" : name);

// The guards that check a literal while it's a type too. Each of their cases above is a key here,
// with what their call's parameter type gives it: the literal itself when the guard takes it, or
// the error. The table type-checks only when every value is that type, and the test below has the
// runtime give the same answer, so the type-level copy of each check and its message can't drift
// from the guard's.
type LiteralName = "DottedExtension" | "DotlessExtension" | "MimeType" | "MimeEssence" | "MimeRange";
type Problems<V extends string> = {
	DottedExtension: core.DottedExtensionProblem<V>;
	DotlessExtension: core.DotlessExtensionProblem<V>;
	MimeType: core.MimeTypeProblem<V>;
	MimeEssence: core.MimeEssenceProblem<V>;
	MimeRange: core.MimeRangeProblem<V>;
};
type Answer<N extends LiteralName, V extends string> = LiteralArgument<
	N,
	ReturnType<(typeof core)[N]>,
	V,
	Problems<V>[N]
>;
const literalAnswers = {
	DottedExtension: {
		".pdf": ".pdf",
		".PDF": ".PDF",
		".a b": ".a b",
		".x\\y": ".x\\y",
		".-": ".-",
		"": 'Expected DottedExtension, received "": not a dot and a name without dots or slashes, such as .pdf',
		".": 'Expected DottedExtension, received ".": not a dot and a name without dots or slashes, such as .pdf',
		"..": 'Expected DottedExtension, received "..": not a dot and a name without dots or slashes, such as .pdf',
		"pdf": 'Expected DottedExtension, received "pdf": not a dot and a name without dots or slashes, such as .pdf',
		".tar.gz":
			'Expected DottedExtension, received ".tar.gz": not a dot and a name without dots or slashes, such as .pdf',
		"./a": 'Expected DottedExtension, received "./a": not a dot and a name without dots or slashes, such as .pdf',
		".a/b": 'Expected DottedExtension, received ".a/b": not a dot and a name without dots or slashes, such as .pdf',
		"a.pdf":
			'Expected DottedExtension, received "a.pdf": not a dot and a name without dots or slashes, such as .pdf',
	},
	DotlessExtension: {
		"pdf": "pdf",
		"PDF": "PDF",
		"a b": "a b",
		"x\\y": "x\\y",
		"-": "-",
		"": 'Expected DotlessExtension, received "": not a name without dots or slashes, such as pdf',
		".": 'Expected DotlessExtension, received ".": not a name without dots or slashes, such as pdf',
		".pdf": 'Expected DotlessExtension, received ".pdf": not a name without dots or slashes, such as pdf',
		"tar.gz": 'Expected DotlessExtension, received "tar.gz": not a name without dots or slashes, such as pdf',
		"a/b": 'Expected DotlessExtension, received "a/b": not a name without dots or slashes, such as pdf',
		"/": 'Expected DotlessExtension, received "/": not a name without dots or slashes, such as pdf',
	},
	MimeType: {
		"text/html": "text/html",
		"text/html;charset=utf-8": "text/html;charset=utf-8",
		"IMAGE/PNG": "IMAGE/PNG",
		"application/vnd.api+json": "application/vnd.api+json",
		"image/*": "image/*",
		'video/webm; codecs="vp8, opus"': 'video/webm; codecs="vp8, opus"',
		"video/webm;codecs=vp8,opus": "video/webm;codecs=vp8,opus",
		'text/plain;x="a\\"b"': 'text/plain;x="a\\"b"',
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document":
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		"": 'Expected MimeType, received "": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text": 'Expected MimeType, received "text": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/":
			'Expected MimeType, received "text/": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"/html":
			'Expected MimeType, received "/html": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html/x":
			'Expected MimeType, received "text/html/x": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text /html":
			'Expected MimeType, received "text /html": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		" text/html":
			'Expected MimeType, received " text/html": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html ":
			'Expected MimeType, received "text/html ": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html;":
			'Expected MimeType, received "text/html;": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html;charset":
			'Expected MimeType, received "text/html;charset": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html;charset=":
			'Expected MimeType, received "text/html;charset=": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		'text/plain;x="a':
			'Expected MimeType, received "text/plain;x=\\"a": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"text/html;charset=utf 8":
			'Expected MimeType, received "text/html;charset=utf 8": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"tëxt/html":
			'Expected MimeType, received "tëxt/html": not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document;":
			'Expected MimeType, received "application/vnd.openxmlformats-officedocument.wordprocessi…: not a type and a subtype, then any parameters, such as text/html;charset=utf-8',
	},
	MimeEssence: {
		"text/html": "text/html",
		"image/svg+xml": "image/svg+xml",
		"application/vnd.api+json": "application/vnd.api+json",
		"a/b": "a/b",
		"": 'Expected MimeEssence, received "": not a type and a subtype in lowercase without parameters, such as text/html',
		"Text/HTML":
			'Expected MimeEssence, received "Text/HTML": not a type and a subtype in lowercase without parameters, such as text/html',
		"text/html;charset=utf-8":
			'Expected MimeEssence, received "text/html;charset=utf-8": not a type and a subtype in lowercase without parameters, such as text/html',
		"text/html ":
			'Expected MimeEssence, received "text/html ": not a type and a subtype in lowercase without parameters, such as text/html',
		"text": 'Expected MimeEssence, received "text": not a type and a subtype in lowercase without parameters, such as text/html',
		"text/html/x":
			'Expected MimeEssence, received "text/html/x": not a type and a subtype in lowercase without parameters, such as text/html',
		"tëxt/html":
			'Expected MimeEssence, received "tëxt/html": not a type and a subtype in lowercase without parameters, such as text/html',
	},
	MimeRange: {
		"image/png": "image/png",
		"image/*": "image/*",
		"*/*": "*/*",
		"image/svg+xml": "image/svg+xml",
		"application/vnd.api+json": "application/vnd.api+json",
		"a/b": "a/b",
		"": 'Expected MimeRange, received "": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"*/png":
			'Expected MimeRange, received "*/png": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"ima*ge/p*g":
			'Expected MimeRange, received "ima*ge/p*g": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/p*g":
			'Expected MimeRange, received "image/p*g": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/**":
			'Expected MimeRange, received "image/**": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"*": 'Expected MimeRange, received "*": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image":
			'Expected MimeRange, received "image": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"Image/PNG":
			'Expected MimeRange, received "Image/PNG": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/*;q=0.8":
			'Expected MimeRange, received "image/*;q=0.8": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"text/html;charset=utf-8":
			'Expected MimeRange, received "text/html;charset=utf-8": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		" image/png":
			'Expected MimeRange, received " image/png": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/png ":
			'Expected MimeRange, received "image/png ": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/png/x":
			'Expected MimeRange, received "image/png/x": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		'image/"png"':
			'Expected MimeRange, received "image/\\"png\\"": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
		"image/png\n":
			'Expected MimeRange, received "image/png\\n": not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*',
	},
} as const;
const pinned: { [N in LiteralName]: { readonly [V in keyof (typeof literalAnswers)[N] & string]: Answer<N, V> } } =
	literalAnswers;

describe("literal checks", () => {
	for (const name of Object.keys(pinned) as LiteralName[]) {
		const answers: Record<string, string> = pinned[name];
		it(`lists each of ${name}'s cases once`, () => {
			const { valid, invalid } = cases[name];
			assert.deepEqual(Object.keys(answers).toSorted(), [...valid, ...invalid].map(String).toSorted());
		});
		it(`gives ${name}'s answer at runtime too`, () => {
			const guard = guards[name] as Guard<unknown, unknown>;
			for (const [value, answer] of Object.entries(answers))
				if (answer === value) assert.equal(guard(value), value);
				else assert.throws(() => guard(value), { name: "BrandError", message: answer });
		});
	}
});

describe("every guard has its cases, and every brand its guard", () => {
	it("lists each guard once", () => {
		assert.deepEqual(Object.keys(cases).toSorted(), Object.keys(guards).toSorted());
	});
	it("names a guard after each brand type", () => {
		const source = fs.readFileSync(path.join(import.meta.dirname, "../../builtins/src/index.ts"), "utf8");
		const brands = [...source.matchAll(/^export type (\w+) = Brand</gm)].map((match) => match[1]);
		assert.deepEqual(Object.keys(guards).map(brandName).toSorted(), brands.toSorted());
	});
	// Read from the source, since a type can't be looked up by its name: each guard's type and
	// guard name the brand it's named after, so a slip like `export type Port = B.Bytes` fails here.
	it("gives each guard its own brand's type", () => {
		const exports = ["index.ts", "node.ts"].flatMap((file) =>
			fs
				.readFileSync(path.join(import.meta.dirname, file), "utf8")
				.split(/\r?\n/)
				.filter((line) => line.startsWith("export "))
				.filter(
					(line) =>
						!/^export (interface (Guard|LiteralGuard)<|function guard<|class BrandError |type (LiteralArgument|\w+Problem)<)/.test(
							line,
						),
				)
				.map((line) => ({ file, line })),
		);
		const types = new Map<string, string>();
		const values = new Map<string, string>();
		for (const { file, line } of exports) {
			const type = /^export type (\w+) = B\.(\w+);$/.exec(line);
			// Prettier puts a long guard's value on the next line, after the `=`.
			const value = /^export const (\w+): (?:Guard<\w+|LiteralGuard<"\1"), B\.(\w+)> =( |$)/.exec(line);
			const [, name, brand] = type ?? value ?? [];
			assert.ok(name && brand, `${file}: an export the test doesn't read: ${line}`);
			assert.equal(brand, brandName(name), `${file}: ${name} is typed with B.${brand}`);
			(type ? types : values).set(name, brand);
		}
		assert.deepEqual([...types.keys()].toSorted(), Object.keys(guards).toSorted());
		assert.deepEqual([...values.keys()].toSorted(), Object.keys(guards).toSorted());
	});
	it("gives every guard a value it takes", () => {
		for (const [name, { valid }] of Object.entries(cases)) assert.ok(valid.length > 0, name);
	});
	it("gives every guard but a bigint's a value of its type it refuses", () => {
		for (const [name, { type, invalid }] of Object.entries(cases))
			if (type !== "bigint") assert.ok(invalid.length > 0, name);
	});
	it("lists values of the guard's own type", () => {
		for (const [name, { type, valid, invalid }] of Object.entries(cases))
			for (const value of [...valid, ...invalid]) assert.equal(typeof value, type, `${name}: ${show(value)}`);
	});
});

// The guards whose refusal of a value of their own type adds nothing to the brand's name and the
// value: `Expected Milliseconds, received NaN`, `Expected Finite, received Infinity`.
const unexplained = new Set<Name>([
	"EpochMilliseconds",
	"Hours",
	"Minutes",
	"Seconds",
	"Milliseconds",
	"Microseconds",
	"Nanoseconds",
	"Finite",
	"Integer",
	"NotANumber",
]);

for (const name of Object.keys(cases) as Name[]) {
	const { type, valid, invalid } = cases[name];
	const guard = guards[name] as Guard<unknown, unknown>;
	const message = new RegExp(`^Expected ${brandName(name)}, received `);
	describe(name, () => {
		for (const value of valid)
			it(`takes ${show(value)}`, () => {
				assert.equal(guard.is(value), true);
				assert.doesNotThrow(() => guard.assert(value));
				assert.ok(Object.is(guard(value), value), "returns the same value");
			});
		for (const value of [...invalid, ...others[type], ...neither])
			it(`refuses ${show(value)}`, () => {
				assert.equal(guard.is(value), false);
				assert.throws(() => guard.assert(value), { name: "BrandError", message });
				assert.throws(() => guard(value), { name: "BrandError", message });
			});
		for (const value of [...others[type], ...neither])
			it(`says ${show(value)} is not a ${type}`, () => {
				assert.throws(() => guard(value), { message: new RegExp(`: not a ${type}$`) });
			});
		if (!unexplained.has(name))
			for (const value of invalid)
				it(`says why it refuses ${show(value)}`, () => {
					assert.throws(() => guard(value), { message: /^Expected \w+, received .+: \S/s });
				});
	});
}

describe("guard()", () => {
	const Even = makeGuard<number, number>("Even", "number", (value) => value % 2 === 0);
	it("checks the type before the test, which never sees another type", () => {
		let calls = 0;
		const Counted = makeGuard<string, string>("Counted", "string", () => (calls++, true));
		assert.equal(Counted.is(1), false);
		assert.equal(Counted.is(null), false);
		assert.equal(calls, 0);
		assert.equal(Counted.is("a"), true);
		assert.equal(calls, 1);
	});
	it("names the brand and the value in its errors, a string quoted", () => {
		assert.throws(() => Even(3), { name: "BrandError", message: "Expected Even, received 3" });
		assert.throws(() => Even.assert("8"), {
			name: "BrandError",
			message: 'Expected Even, received "8": not a number',
		});
		assert.throws(() => Even.assert(-0.5), { name: "BrandError", message: "Expected Even, received -0.5" });
		assert.throws(() => Even.assert(1n), {
			name: "BrandError",
			message: "Expected Even, received 1n: not a number",
		});
	});
	it("throws a BrandError, a TypeError with the brand, the value and the reason", () => {
		const caught = (run: () => unknown): unknown => {
			try {
				run();
			} catch (error) {
				return error;
			}
			assert.fail("did not throw");
		};
		const error = caught(() => core.Port(70000));
		assert.ok(error instanceof BrandError);
		assert.ok(error instanceof TypeError);
		assert.equal(error.name, "BrandError");
		assert.equal(error.brand, "Port");
		assert.equal(error.value, 70000);
		assert.equal(error.reason, "not a safe integer from 0 to 65535");
		const silent = caught(() => core.Milliseconds(NaN));
		assert.ok(silent instanceof BrandError);
		assert.equal(silent.reason, "");
	});
	it("adds what the test says is wrong", () => {
		const Short = makeGuard<string, string>(
			"Short",
			"string",
			(value) => value.length <= 3 || `${value.length} long`,
		);
		assert.equal(Short.is("abc"), true);
		assert.equal(Short.is("abcd"), false);
		assert.throws(() => Short("abcd"), { name: "BrandError", message: 'Expected Short, received "abcd": 4 long' });
		const Silent = makeGuard<string, string>("Silent", "string", () => "");
		assert.throws(() => Silent("a"), { name: "BrandError", message: 'Expected Silent, received "a"' });
	});
	it("describes a value it can't print", () => {
		assert.throws(() => Even.assert(Symbol("s")), {
			name: "BrandError",
			message: "Expected Even, received Symbol(s): not a number",
		});
		assert.throws(() => Even.assert(null), {
			name: "BrandError",
			message: "Expected Even, received null: not a number",
		});
		assert.throws(() => Even.assert([2]), {
			name: "BrandError",
			message: "Expected Even, received an array: not a number",
		});
		assert.throws(() => Even.assert({}), {
			name: "BrandError",
			message: "Expected Even, received an object: not a number",
		});
		assert.throws(() => Even.assert(() => 2), {
			name: "BrandError",
			message: "Expected Even, received a function: not a number",
		});
	});
	it("cuts a long string short", () => {
		const message = `Expected Even, received "${"x".repeat(58)}…: not a number`;
		assert.throws(() => Even.assert("x".repeat(100)), { name: "BrandError", message });
	});
	it("works detached from its guard", () => {
		const { is, assert: check } = Even;
		assert.equal(is(2), true);
		assert.throws(() => check(1), TypeError);
		assert.deepEqual([1, 2, 3, 4].filter(Even.is), [2, 4]);
	});
	it("keeps no state between calls", () => {
		for (let i = 0; i < 3; i++) {
			assert.equal(core.Hex.is("0a"), true);
			assert.equal(core.Hex.is("0A"), false);
		}
	});
});
