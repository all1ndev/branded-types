// A validator for every brand, run on values the branded APIs return.
//
// The type tests show that an API returns a brand, and packages-private/scripts/lib/checks/runtime.mjs checks facts about single
// APIs. This file is what ties the two for every brand: `check("Hex", value)` compiles only if
// `value` has the brand's type, and passes only if the value is what the brand says. It fails for a
// brand without a validator, and for a validator that ran on no value, so a new brand needs both.
//
// A validator checks what a value can show: a format, a range, or for a unit only that it is a
// number, since nothing in 250 says milliseconds. Node runs the file itself, with its types stripped.
import assert from "node:assert/strict";
import { executionAsyncId } from "node:async_hooks";
import cluster from "node:cluster";
import crypto from "node:crypto";
import { EventEmitterAsyncResource, once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import http2 from "node:http2";
import { SourceMap } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { createHistogram, monitorEventLoopDelay } from "node:perf_hooks";
import { run } from "node:test";
import type { TestEvent } from "node:test/reporters";
import tls from "node:tls";
import util from "node:util";
import { threadId, Worker } from "node:worker_threads";
import zlib from "node:zlib";
import type * as B from "@branded-types/builtins";

const number = (value: number) => typeof value === "number" && !Number.isNaN(value);
const count = (value: number) => Number.isSafeInteger(value) && value >= 0;
const within = (value: number, max: number) => count(value) && value <= max;
const bigint = (value: bigint) => typeof value === "bigint";
const parses = (parse: () => unknown) => {
	try {
		parse();
		return true;
	} catch {
		return false;
	}
};
const token = /^[!#$%&'*+.^_`|~\w-]+$/;
const date = String.raw`[+-]?\d{4,6}-\d\d-\d\d`;
const time = String.raw`\d\d:\d\d(:\d\d(\.\d+)?)?`;
const calendar = String.raw`(\[u-ca=[\w-]+\])?`;
const matches = (pattern: string) => (value: string) => new RegExp(`^${pattern}$`).test(value);

const validators = {
	AbsolutePath: (value: B.AbsolutePath) => path.isAbsolute(value),
	FileDescriptor: (value: B.FileDescriptor) => count(value),
	FileMode: (value: B.FileMode) => within(value, 0o177777),

	EpochMilliseconds: (value: B.EpochMilliseconds) => number(value),
	ValidEpochMilliseconds: (value: B.ValidEpochMilliseconds) =>
		Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15,
	PerformanceTimestamp: (value: B.PerformanceTimestamp) => number(value) && value >= 0,
	EpochNanoseconds: (value: B.EpochNanoseconds) => bigint(value),

	Hours: (value: B.Hours) => number(value),
	Minutes: (value: B.Minutes) => number(value),
	Seconds: (value: B.Seconds) => number(value),
	Milliseconds: (value: B.Milliseconds) => number(value),
	Microseconds: (value: B.Microseconds) => number(value),
	Nanoseconds: (value: B.Nanoseconds) => number(value),
	BigIntNanoseconds: (value: B.BigIntNanoseconds) => bigint(value),

	Bytes: (value: B.Bytes) => count(value),
	Kilobytes: (value: B.Kilobytes) => count(value),

	Finite: (value: B.Finite) => Number.isFinite(value),
	Integer: (value: B.Integer) => Number.isInteger(value),
	SafeInteger: (value: B.SafeInteger) => Number.isSafeInteger(value),
	Uint32: (value: B.Uint32) => within(value, 2 ** 32 - 1),
	ZeroBased: (value: B.ZeroBased) => count(value),
	OneBased: (value: B.OneBased) => count(value) && value >= 1,
	NaN: (value: B.NaN) => Number.isNaN(value),

	Hex: (value: B.Hex) => /^([0-9a-f]{2})*$/.test(value),
	Base64: (value: B.Base64) => /^[A-Za-z0-9+/]*={0,2}$/.test(value),
	Base64Url: (value: B.Base64Url) => /^[A-Za-z0-9_-]*={0,2}$/.test(value),
	Json: (value: B.Json) => parses(() => JSON.parse(value)),
	Pem: (value: B.Pem) => /^(-----BEGIN [A-Z0-9 ]+-----\n[A-Za-z0-9+/=\n]+-----END [A-Z0-9 ]+-----\n?)+$/.test(value),
	ColonHexFingerprint: (value: B.ColonHexFingerprint) => /^[0-9A-F]{2}(:[0-9A-F]{2})+$/.test(value),

	AbsoluteUrl: (value: B.AbsoluteUrl) => URL.canParse(value),
	DataUrl: (value: B.DataUrl) => value.startsWith("data:") && URL.canParse(value),
	Origin: (value: B.Origin) => parses(() => assert.equal(new URL(value).origin, value)),
	EncodedUri: (value: B.EncodedUri) => /^[\x21-\x7e]*$/.test(value) && parses(() => decodeURI(value)),
	EncodedUriComponent: (value: B.EncodedUriComponent) =>
		/^[\w.!~*'()%-]*$/.test(value) && parses(() => decodeURIComponent(value)),
	FormUrlEncoded: (value: B.FormUrlEncoded) => new URLSearchParams(value).toString() === value,

	IsoUtcString: (value: B.IsoUtcString) =>
		matches(String.raw`([+-]\d{6}|\d{4})-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z`)(value),
	IsoInstant: (value: B.IsoInstant) => matches(String.raw`${date}T${time}(Z|[+-]\d\d:\d\d)`)(value),
	IsoDate: (value: B.IsoDate) => matches(date + calendar)(value),
	IsoTime: (value: B.IsoTime) => matches(time)(value),
	IsoDateTime: (value: B.IsoDateTime) => matches(`${date}T${time}${calendar}`)(value),
	IsoZonedDateTime: (value: B.IsoZonedDateTime) =>
		matches(String.raw`${date}T${time}[+-]\d\d:\d\d(\[[^\]]+\])+`)(value),
	IsoYearMonth: (value: B.IsoYearMonth) => matches(String.raw`[+-]?\d{4,6}-\d\d(-\d\d${calendar})?`)(value),
	IsoMonthDay: (value: B.IsoMonthDay) => matches(String.raw`(${date}${calendar}|\d\d-\d\d)`)(value),
	IsoDuration: (value: B.IsoDuration) => /^[+-]?P(?=.)(\d+[YMWD])*(T(\d+(\.\d+)?[HMS])+)?$/.test(value),
	HttpDate: (value: B.HttpDate) =>
		/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d\d (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d\d:\d\d:\d\d GMT$/.test(
			value,
		),

	WellFormedString: (value: B.WellFormedString) => value.isWellFormed(),
	NfcString: (value: B.NfcString) => value.normalize("NFC") === value,
	NfdString: (value: B.NfdString) => value.normalize("NFD") === value,
	NfkcString: (value: B.NfkcString) => value.normalize("NFKC") === value,
	NfkdString: (value: B.NfkdString) => value.normalize("NFKD") === value,
	RegExpSource: (value: B.RegExpSource) => parses(() => new RegExp(value)),
	CssIdentifier: (value: B.CssIdentifier) => value.length > 0 && !/\s/.test(value),

	UUID: (value: B.UUID) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value),
	Uid: (value: B.Uid) => count(value),
	Gid: (value: B.Gid) => count(value),
	Pid: (value: B.Pid) => count(value) && value > 0,
	AsyncId: (value: B.AsyncId) => count(value),
	TimerId: (value: B.TimerId) => count(value) && value > 0,
	AnimationFrameId: (value: B.AnimationFrameId) => count(value) && value > 0,
	IdleCallbackId: (value: B.IdleCallbackId) => count(value) && value > 0,
	ThreadId: (value: B.ThreadId) => count(value),
	ClusterWorkerId: (value: B.ClusterWorkerId) => count(value) && value > 0,
	Http2StreamId: (value: B.Http2StreamId) => within(value, 2 ** 31 - 1),
	TestId: (value: B.TestId) => count(value),
	InteractionId: (value: B.InteractionId) => count(value) && value > 0,
	Pointer: (value: B.Pointer) => bigint(value),

	LanguageTag: (value: B.LanguageTag) => parses(() => assert.deepEqual(Intl.getCanonicalLocales(value), [value])),
	TimeZoneId: (value: B.TimeZoneId) => parses(() => new Intl.DateTimeFormat("en", { timeZone: value })),
	CurrencyCode: (value: B.CurrencyCode) => /^[A-Z]{3}$/.test(value),

	IPv4: (value: B.IPv4) => net.isIPv4(value),
	IPv6: (value: B.IPv6) => net.isIPv6(value),
	Port: (value: B.Port) => within(value, 65535),
	Cidr: (value: B.Cidr) => /^[^/]+\/\d{1,3}$/.test(value) && net.isIP(value.slice(0, value.indexOf("/"))) > 0,
	MacAddress: (value: B.MacAddress) => /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/.test(value),
	HeaderName: (value: B.HeaderName) => token.test(value),
	LowercaseHeaderName: (value: B.LowercaseHeaderName) => token.test(value) && value === value.toLowerCase(),
};
type Name = keyof typeof validators;
type Value<K extends Name> = Parameters<(typeof validators)[K]>[0];
// A validator takes the brand it is listed under: its parameter has the tag of that name. The names
// of those that don't are what this fails to assign `true` to. ValidEpochMilliseconds has no tag of
// its own: it is what an EpochMilliseconds that is a SafeInteger is.
type Mislabeled = { [K in Name]: Value<K> extends B.BrandTags<K> ? never : K }[Exclude<Name, "ValidEpochMilliseconds">];
true satisfies [Mislabeled] extends [never] ? true : Mislabeled;

// One validator per brand type, and no other.
const source = fs.readFileSync(path.join(import.meta.dirname, "../../packages-public/builtins/src/index.ts"), "utf8");
const brands = [...source.matchAll(/^export type (\w+) = Brand</gm)].map((match) => match[1]);
assert.deepEqual(Object.keys(validators).toSorted(), brands.toSorted(), "a validator for each brand");

const ran = new Set<Name>();
const check = <K extends Name>(name: K, value: Value<K>) => {
	ran.add(name);
	// TypeScript can't see that the validator at `name` takes the value of `name`.
	const valid = validators[name] as (value: Value<K>) => boolean;
	assert.ok(valid(value), `not a ${name}: ${String(value)}`);
};

// Paths and files
const file = import.meta.filename;
check("AbsolutePath", process.cwd());
check("AbsolutePath", os.tmpdir());
check("AbsolutePath", path.resolve("a"));
check("AbsolutePath", import.meta.dirname);
const descriptor = fs.openSync(file, "r");
check("FileDescriptor", descriptor);
fs.closeSync(descriptor);
const stats = fs.statSync(file);
check("FileMode", stats.mode);
check("FileMode", process.umask());

// Time and durations
check("EpochMilliseconds", stats.mtimeMs);
check("EpochMilliseconds", performance.timeOrigin);
check("EpochNanoseconds", fs.statSync(file, { bigint: true }).mtimeNs);
const loopStart = performance.nodeTiming.loopStart;
if (loopStart !== -1) check("PerformanceTimestamp", loopStart);
check("Nanoseconds", Temporal.Now.zonedDateTimeISO().offsetNanoseconds);
check("ValidEpochMilliseconds", Date.now());
check("PerformanceTimestamp", performance.now());
const offset = new Date().getTimezoneOffset();
if (!Number.isNaN(offset)) check("Minutes", offset);
check("Seconds", process.uptime());
check("Seconds", os.uptime());
check("Milliseconds", net.getDefaultAutoSelectFamilyAttemptTimeout());
for (const cpu of os.cpus()) check("Milliseconds", cpu.times.user);
check("Microseconds", process.cpuUsage().user);
check("Nanoseconds", process.hrtime(process.hrtime())[1]);
const delays = monitorEventLoopDelay();
check("Nanoseconds", delays.max);
check("BigIntNanoseconds", delays.minBigInt);

// Sizes
check("Bytes", http.maxHeaderSize);
check("Bytes", stats.size);
check("Bytes", Buffer.byteLength("é"));
check("Bytes", os.totalmem());
check("Bytes", process.memoryUsage().heapUsed);
check("Kilobytes", process.resourceUsage().maxRSS);

// Numbers
const fraction: number = 1.5;
if (Number.isFinite(fraction)) {
	check("Finite", fraction);
	check("Integer", Math.floor(fraction));
}
check("SafeInteger", ["a"].indexOf("a"));
check("SafeInteger", crypto.randomInt(10));
check(
	"SafeInteger",
	new Uint8Array(2).findIndex((item) => item > 1),
);
check("Integer", createHistogram().count);
check("Integer", performance.nodeTiming.uvMetricsInfo.loopCount);
check("Uint32", zlib.crc32("a"));
const payload = {
	version: 3,
	file: "a.js",
	sources: ["a.ts"],
	sourcesContent: [],
	sourceRoot: "",
	names: [],
	mappings: "AAAA",
};
const mapped = new SourceMap(payload).findEntry(0, 0);
if ("generatedLine" in mapped) check("ZeroBased", mapped.generatedLine);
for (const site of util.getCallSites()) check("OneBased", site.lineNumber);
check("NaN", NaN);
const unparsed = Date.parse("nope");
if (Number.isNaN(unparsed)) check("NaN", unparsed);

// Encodings
const hash = () => crypto.createHash("sha256").update("a");
check("Hex", hash().digest("hex"));
check("Hex", Buffer.from("a").toString("hex"));
check("Base64", hash().digest("base64"));
check("Base64", btoa("a"));
check("Base64Url", hash().digest("base64url"));
check("Json", JSON.stringify({ a: [1, "b"] }));
check("Json", JSON.rawJSON('"a"').rawJSON);
for (const certificate of tls.getCACertificates().slice(0, 3)) {
	check("Pem", certificate);
	check("ColonHexFingerprint", new crypto.X509Certificate(certificate).fingerprint256);
}

// URLs
const url = new URL("https://example.com:8080/a b?c=d#e");
check("AbsoluteUrl", url.toString());
check("AbsoluteUrl", url.toJSON());
check("AbsoluteUrl", url.href);
const { sourceUrl } = process.release;
if (sourceUrl !== undefined) check("AbsoluteUrl", sourceUrl);
if (url.origin !== "null") check("Origin", url.origin);
check("EncodedUri", encodeURI("https://example.com/a b/é"));
check("EncodedUriComponent", encodeURIComponent("a b/é?"));
check("FormUrlEncoded", new URLSearchParams({ a: "b c", d: "é" }).toString());

// Dates
check("IsoUtcString", new Date().toISOString());
const utc = new Date().toUTCString();
if (utc !== "Invalid Date") check("HttpDate", utc);
const instant = Temporal.Now.instant();
check("EpochNanoseconds", instant.epochNanoseconds);
check("IsoInstant", instant.toString());
check("IsoDate", Temporal.Now.plainDateISO().toString());
check("IsoTime", Temporal.Now.plainTimeISO().toString());
check("IsoDateTime", Temporal.Now.plainDateTimeISO().toString());
check("IsoZonedDateTime", Temporal.Now.zonedDateTimeISO().toString());
check("IsoYearMonth", Temporal.PlainYearMonth.from("2026-01").toString());
check("IsoMonthDay", Temporal.PlainMonthDay.from("01-15").toString());
const duration = Temporal.Duration.from({ hours: 36, minutes: 30 });
check("IsoDuration", duration.toString());
check("Hours", duration.total("hours"));
check("TimeZoneId", Temporal.Now.timeZoneId());

// Text
check("WellFormedString", "a\ud800".toWellFormed());
check("WellFormedString", new TextDecoder().decode(new Uint8Array([0xed, 0xa0, 0x80])));
check("NfcString", "e\u0301".normalize());
check("NfdString", "é".normalize("NFD"));
check("NfkcString", "ﬁ".normalize("NFKC"));
check("NfkdString", "ﬁ".normalize("NFKD"));
check("RegExpSource", RegExp.escape("a.b*(c)"));

// Identity
check("UUID", crypto.randomUUID());
const uid = process.getuid?.();
if (uid !== undefined) check("Uid", uid);
const gid = process.getgid?.();
if (gid !== undefined) check("Gid", gid);
check("Pid", process.pid);
check("Pid", process.ppid);
check("AsyncId", executionAsyncId());
check("AsyncId", new EventEmitterAsyncResource({ name: "brands" }).asyncId);
check("ThreadId", threadId);
const thread = new Worker("", { eval: true });
if (thread.threadId !== -1) check("ThreadId", thread.threadId);
await once(thread, "exit");
// A worker process that runs an empty script, and a test file with one test.
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "brands-"));
const emptyScript = path.join(scratch, "empty.mjs");
fs.writeFileSync(emptyScript, "");
cluster.setupPrimary({ exec: emptyScript, silent: true });
const clusterWorker = cluster.fork();
check("ClusterWorkerId", clusterWorker.id);
clusterWorker.kill();
await once(clusterWorker, "exit");
const testFile = path.join(scratch, "a.test.mjs");
fs.writeFileSync(path.join(scratch, "a.mjs"), "export const a = (x) => {\n\tif (x) return 1;\n\treturn 2;\n};\n");
fs.writeFileSync(testFile, 'import { test } from "node:test";\nimport { a } from "./a.mjs";\ntest("a", () => a(1));\n');
// The stream's own type yields any, so the events are given the type reporters take.
const testEvents: AsyncIterable<TestEvent> = run({ files: [testFile], isolation: "none", coverage: true });
for await (const event of testEvents) {
	if (event.type === "test:start") {
		check("TestId", event.data.testId);
		if (event.data.file !== undefined) check("AbsolutePath", event.data.file);
	}
	if (event.type === "test:pass" || event.type === "test:complete")
		check("Milliseconds", event.data.details.duration_ms);
	if (event.type === "test:summary") {
		if (event.data.file !== undefined) check("AbsolutePath", event.data.file);
		for (const n of Object.values(event.data.counts)) check("SafeInteger", n);
	}
	if (event.type === "test:coverage") {
		const { files, totals, workingDirectory } = event.data.summary;
		check("AbsolutePath", workingDirectory);
		check("SafeInteger", totals.totalLineCount);
		check("SafeInteger", totals.coveredBranchCount);
		for (const file of files.filter((f) => f.path.startsWith(scratch))) {
			check("AbsolutePath", file.path);
			check("SafeInteger", file.coveredFunctionCount);
			for (const { line, count } of [...file.functions, ...file.branches, ...file.lines]) {
				check("OneBased", line);
				check("SafeInteger", count);
			}
		}
	}
}
fs.rmSync(scratch, { recursive: true });
const h2Server = http2.createServer().listen(0, "127.0.0.1");
h2Server.on("stream", (stream: http2.ServerHttp2Stream) => {
	stream.respond();
	stream.end();
});
await once(h2Server, "listening");
const h2Address = h2Server.address();
if (h2Address !== null && typeof h2Address === "object") {
	const h2Session = http2.connect(`http://127.0.0.1:${h2Address.port}`);
	const h2Request = h2Session.request();
	await once(h2Request, "response");
	if (h2Request.id !== undefined) check("Http2StreamId", h2Request.id);
	const { nextStreamID } = h2Session.state;
	if (nextStreamID !== undefined) check("Http2StreamId", nextStreamID);
	h2Session.destroy();
}
h2Server.close();

// Locales
for (const tag of Intl.getCanonicalLocales(["EN-us", "zh-hant"])) check("LanguageTag", tag);
check("LanguageTag", navigator.language);
check("TimeZoneId", new Intl.DateTimeFormat("en", { timeZone: "Europe/Paris" }).resolvedOptions().timeZone);
for (const currency of Intl.supportedValuesOf("currency")) check("CurrencyCode", currency);

// Network
const [v4, v6]: [string, string] = ["127.0.0.1", "::1"];
if (net.isIPv4(v4)) check("IPv4", v4);
if (net.isIPv6(v6)) check("IPv6", v6);
check("Port", new net.SocketAddress({ address: v4, port: 8080 }).port);
for (const info of Object.values(os.networkInterfaces()).flat()) {
	if (!info) continue;
	check("MacAddress", info.mac);
	if (info.cidr !== null) check("Cidr", info.cidr);
}
const validateHeaderName: typeof http.validateHeaderName = http.validateHeaderName;
const header: string = "Content-Type";
validateHeaderName(header);
check("HeaderName", header);
const message = new http.OutgoingMessage();
message.setHeader(header, "text/plain");
for (const name of message.getHeaderNames()) check("LowercaseHeaderName", name);

// The brands no value here can have: the DOM's, which Node doesn't run, node:ffi's, which needs a
// flag, and a user's and a group's id on Windows, which has neither.
const absent = new Set<Name>([
	"DataUrl",
	"CssIdentifier",
	"TimerId",
	"AnimationFrameId",
	"IdleCallbackId",
	"InteractionId",
	"Pointer",
]);
if (!process.getuid) for (const name of ["Uid", "Gid"] as const) absent.add(name);
const unchecked = Object.keys(validators).filter((name) => !ran.has(name as Name) && !absent.has(name as Name));
assert.deepEqual(unchecked, [], "a value checked for each brand Node can give one of");
console.log(`${ran.size} brands hold on the values their APIs return`);
