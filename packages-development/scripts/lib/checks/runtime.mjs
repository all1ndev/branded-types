// Checks at runtime the facts the brands claim. Types alone can't prove these.
import assert from "node:assert/strict";
import { executionAsyncId } from "node:async_hooks";
import { execFileSync, spawnSync } from "node:child_process";
import crypto, { randomInt } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import http2 from "node:http2";
import { EventEmitterAsyncResource, once } from "node:events";
import { createRequire, enableCompileCache, findPackageJSON, SourceMap } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { monitorEventLoopDelay, performance } from "node:perf_hooks";
import querystring from "node:querystring";
import { DatabaseSync } from "node:sqlite";
import { run } from "node:test";
import tls from "node:tls";
import url, { fileURLToPath } from "node:url";
import util from "node:util";
import v8 from "node:v8";
import { threadId, Worker } from "node:worker_threads";
import zlib from "node:zlib";

// AbsolutePath: overloads that keep the brand, under both POSIX and Windows rules.
const samples = {
	posix: ["/", "/a", "/a/b/..", "/a/../..", "/a/b/c.txt"],
	win32: ["C:\\", "C:\\a", "C:\\a\\..\\..", "\\\\server\\share\\a", "\\a", "C:/a/b.txt"],
};
for (const [flavor, inputs] of Object.entries(samples)) {
	const p = path[flavor];
	for (const input of inputs) {
		assert.ok(p.isAbsolute(input), `${flavor} sample ${input}`);
		for (const output of [
			p.join(input, "..", "x"),
			p.join(input, "../../.."),
			p.normalize(input),
			p.dirname(input),
			p.toNamespacedPath(input),
			p.parse(input).dir,
			p.parse(input).root,
		]) {
			assert.ok(p.isAbsolute(output), `${flavor}: ${input} -> ${output}`);
		}
	}
	assert.ok(p.isAbsolute(p.resolve("relative")), `${flavor} resolve`);
}

// AbsolutePath: producers.
const require = createRequire(import.meta.url);
const tmp = fs.realpathSync(os.tmpdir());
for (const value of [
	process.cwd(),
	os.homedir(),
	os.tmpdir(),
	os.userInfo().homedir,
	fileURLToPath(import.meta.url),
	fs.realpathSync("."),
	fs.realpathSync.native("."),
	await fs.promises.realpath("."),
	findPackageJSON(import.meta.url),
	...(require.resolve.paths("some-package") ?? []),
]) {
	assert.ok(path.isAbsolute(value), String(value));
}
assert.equal(require.resolve.paths("node:fs"), null);
const dir = fs.mkdtempSync(path.join(tmp, "branded-"));
assert.ok(path.isAbsolute(dir));
assert.ok(path.isAbsolute(fs.mkdirSync(path.join(dir, "a", "b"), { recursive: true })));
fs.rmSync(dir, { recursive: true });

// es2024
assert.match(new Date(0).toISOString(), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
assert.throws(() => new Date(NaN).toISOString(), RangeError);
assert.equal(new Date(NaN).toUTCString(), "Invalid Date");
assert.equal(new Date(NaN).toJSON(), null);
assert.ok(
	Number.isNaN(Date.parse("nope")) && Number.isNaN(new Date(NaN).setUTCHours(1)),
	"an invalid time value is NaN",
);
assert.ok(Number.isNaN(new Date(NaN).getTimezoneOffset()), "an invalid date's offset is NaN");
assert.ok(Number.isNaN(Date.UTC(275761, 0)), "Date.UTC is NaN past ±8.64e15");
for (const time of [Date.UTC(275760, 8, 13), Date.UTC(-271821, 3, 20), new Date(1.5).getTime()]) {
	assert.ok(Number.isSafeInteger(time), "a valid time value is a safe integer");
}
assert.ok(Number.isSafeInteger(Date.now()));
assert.equal("e\u0301".normalize(), "e\u0301".normalize("NFC"));
assert.ok("a\ud800".toWellFormed().isWellFormed());
const now = new Date();
const localAsUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
assert.equal(
	now.getTimezoneOffset(),
	(Math.floor(now.getTime() / 60_000) * 60_000 - localAsUtc) / 60_000,
	"getTimezoneOffset is minutes",
);
assert.equal(new Date(0).setUTCHours(1), 3_600_000, "Date setters return epoch milliseconds");
assert.match(new Date(0).toUTCString(), /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/);
assert.ok(Number.isSafeInteger(Math.clz32(NaN)) && Number.isSafeInteger(Math.imul(NaN, 1.5)));
assert.deepEqual(Intl.getCanonicalLocales("EN-latn-us"), ["en-Latn-US"]);
assert.equal(new Intl.Locale("EN-us").toString(), "en-US");
for (const timeZone of [...Intl.supportedValuesOf("timeZone"), new Intl.DateTimeFormat().resolvedOptions().timeZone]) {
	new Intl.DateTimeFormat("en", { timeZone });
}
// Decoders never produce lone surrogates: bytes of an encoded U+D800, and a lone UTF-16 surrogate.
const surrogate = new Uint8Array([0xed, 0xa0, 0x80]);
assert.ok(new TextDecoder().decode(surrogate).isWellFormed());
assert.ok(new TextDecoder("utf-16le").decode(new Uint8Array([0x00, 0xd8])).isWellFormed());
assert.ok((await new Blob([surrogate]).text()).isWellFormed());
assert.ok((await new Response(surrogate).text()).isWellFormed());
assert.equal(new TextEncoder().encodeInto("é", new Uint8Array(4)).written, 2, "encodeInto().written is bytes");
// es2025 and esnext.
assert.ok(new RegExp(RegExp.escape("a.b")).test("a.b"));
const bytes = new Uint8Array([251, 255]);
assert.equal(bytes.toBase64(), Buffer.from(bytes).toString("base64"));
assert.equal(bytes.toBase64({ alphabet: "base64url", omitPadding: true }), Buffer.from(bytes).toString("base64url"));
assert.equal(bytes.toHex(), Buffer.from(bytes).toString("hex"));

// URL serializes to an absolute URL.
assert.ok(URL.canParse(new URL("../a?b#c", "https://example.com/x/y").toString()));

// Units.
assert.ok(Math.abs(fs.statSync(".").mtimeMs - Date.now()) < 1e12, "mtimeMs is epoch milliseconds");
const rssKilobytes = process.resourceUsage().maxRSS;
const rss = process.memoryUsage.rss();
assert.ok(rssKilobytes * 1024 >= rss / 4 && rssKilobytes * 1024 <= rss * 64, "maxRSS is kilobytes");
assert.equal(Buffer.alloc(4).write("é"), 2, "Buffer#write returns bytes");
assert.equal(Buffer.from("é").copy(new Uint8Array(4)), 2, "Buffer#copy returns bytes");
assert.ok(Number.isSafeInteger(randomInt(2 ** 47)));
const { idle } = os.cpus()[0].times;
assert.ok(idle > os.uptime() * 10 && idle <= os.uptime() * 1000 * 2, "cpus() times are milliseconds");
const cpu = process.cpuUsage();
const maxCpuMicroseconds = process.uptime() * 1e6 * os.availableParallelism();
assert.ok(cpu.user > 1000 && cpu.user < maxCpuMicroseconds, "cpuUsage is microseconds");
const delays = monitorEventLoopDelay({ resolution: 10 });
delays.enable();
await new Promise((resolve) => setTimeout(resolve, 100));
delays.disable();
assert.ok(delays.min > 1e6 && delays.min < 1e9, `event loop delays are nanoseconds: ${delays.min}`);

// Encodings that keep a path a path, and text without lone surrogates.
for (const encoding of ["utf8", "latin1", "ascii"]) assert.ok(path.isAbsolute(fs.realpathSync(".", encoding)));
const loneSurrogate = Buffer.from([0xed, 0xa0, 0x80, 0xff]);
for (const encoding of [undefined, "utf8", "latin1", "binary", "ascii"]) {
	assert.ok(loneSurrogate.toString(encoding).isWellFormed(), `Buffer#toString(${encoding})`);
}
assert.ok(!Buffer.from([0x00, 0xd8]).toString("utf16le").isWellFormed(), "utf16le can give lone surrogates");
assert.ok(util.toUSVString("a\ud800").isWellFormed());
assert.ok(atob("7aCA/w==").isWellFormed(), "atob gives code units up to 0xFF");
assert.match(fs.readFileSync(import.meta.filename, "hex"), /^[0-9a-f]+$/);

// crypto output formats.
const ecdh = crypto.createECDH("prime256v1");
assert.match(ecdh.generateKeys("hex"), /^[0-9a-f]+$/);
// UUID: lowercase hex in 8-4-4-4-12 groups. randomUUIDv7() is from Node 26.1.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
assert.match(crypto.randomUUID(), uuid);
assert.match(globalThis.crypto.randomUUID(), uuid);
if (crypto.randomUUIDv7) assert.match(crypto.randomUUIDv7(), uuid);
const cipher = crypto.createCipheriv("aes-128-cbc", Buffer.alloc(16), Buffer.alloc(16));
for (const chunk of [cipher.update("a".repeat(37), "utf8", "base64"), cipher.final("base64")]) {
	assert.equal(Buffer.from(chunk, "base64").toString("base64"), chunk, "cipher chunks are whole base64");
}
const [caCertificate] = tls.getCACertificates();
const x509 = new crypto.X509Certificate(caCertificate);
assert.match(caCertificate, /^-----BEGIN CERTIFICATE-----\n/);
assert.equal(x509.toJSON(), x509.toString());
assert.match(x509.toString(), /^-----BEGIN CERTIFICATE-----\n/);
assert.match(x509.toLegacyObject().fingerprint256, /^[0-9A-F]{2}(:[0-9A-F]{2})+$/);
const { publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
assert.match(publicKey.export({ type: "spki", format: "pem" }), /^-----BEGIN PUBLIC KEY-----\n/);
assert.match(publicKey.export({ format: "jwk" }).x, /^[A-Za-z0-9_-]+$/);
assert.equal(crypto.getCipherInfo("aes-256-cbc").keyLength, 32, "getCipherInfo lengths are bytes");
assert.ok(Number.isInteger(zlib.crc32("a")) && zlib.crc32("\xff".repeat(9)) < 2 ** 32);
assert.ok(v8.cachedDataVersionTag() >= 0 && v8.cachedDataVersionTag() < 2 ** 32);

// Network formats.
for (const info of Object.values(os.networkInterfaces()).flat()) {
	assert.equal(net.isIP(info.netmask), info.family === "IPv4" ? 4 : 6, info.netmask);
	assert.match(info.mac, /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/);
	if (info.cidr !== null) assert.match(info.cidr, /^[0-9a-f.:]+\/\d+$/);
}
assert.equal(new URLSearchParams({ a: "b c" }).toString(), "a=b+c");
assert.ok(URL.canParse(import.meta.resolve("node:fs")) && URL.canParse(import.meta.resolve("./x.mjs")));
const unicodeUrl = new URL("https://例え.jp/a b");
assert.equal(url.format(unicodeUrl), unicodeUrl.href);
const response = new http.ServerResponse(new http.IncomingMessage(null));
response.setHeader("X-Mixed-Case", "1");
assert.deepEqual(response.getHeaderNames(), ["x-mixed-case"]);
assert.throws(() => http.validateHeaderName("bad name"));
assert.equal(http2.getDefaultSettings().maxFrameSize, 16384, "http2 settings are octets");

// More units.
assert.ok(process.hrtime()[1] < 1e9);
const threadCpu = process.threadCpuUsage();
assert.ok(threadCpu.user > 1000 && threadCpu.user < maxCpuMicroseconds, "threadCpuUsage is microseconds");
const usedHeap = v8.getHeapStatistics().used_heap_size;
assert.ok(usedHeap > 1e6 && usedHeap < os.totalmem(), "heap statistics are bytes");
assert.ok(fs.statSync(".").blksize >= 512, "blksize is bytes");
assert.equal(process.umask(), process.umask(), "umask() returns the mask");
const gcProfiler = new v8.GCProfiler();
gcProfiler.start();
const gcResult = gcProfiler.stop();
assert.ok(Math.abs(gcResult.startTime - Date.now()) < 60_000, "GCProfiler times are epoch milliseconds");
JSON.parse(v8.startCpuProfile().stop());
const elu = performance.eventLoopUtilization();
// Counted from the loop's start, not the process's, so a slow startup doesn't fail it. At least 100
// by now, after the timer above.
const sinceLoopStart = performance.now() - performance.nodeTiming.loopStart;
assert.ok(
	Math.abs(elu.idle + elu.active - sinceLoopStart) < sinceLoopStart / 2,
	"eventLoopUtilization is milliseconds",
);
{
	const tmpDb = path.join(tmp, `branded-${process.pid}.db`);
	const db = new DatabaseSync(tmpDb);
	assert.ok(path.isAbsolute(db.location()));
	assert.equal(new DatabaseSync(":memory:").location(), null);
	db.close();
	fs.rmSync(tmpDb);
}

// Child process output is decoded from one buffer per stream, so base64 has no padding mid-string.
const childBase64 = execFileSync(process.execPath, ["-e", "process.stdout.write(Buffer.alloc(1e5, 7))"], {
	encoding: "base64",
});
assert.equal(Buffer.from(childBase64, "base64").toString("base64"), childBase64);
const childText = spawnSync(process.execPath, ["-e", "process.stdout.write(Buffer.from([0xed, 0xa0, 0x80]))"], {
	encoding: "utf8",
}).stdout;
assert.ok(childText.isWellFormed());
let allCodeUnits = "";
for (let i = 0; i < 0x800; i++) allCodeUnits += String.fromCharCode(i);
assert.equal(querystring.escape(allCodeUnits + "😀"), encodeURIComponent(allCodeUnits + "😀"));
const cacheDir = path.join(tmp, `branded-cache-${process.pid}`);
const compileCache = enableCompileCache(path.relative(process.cwd(), cacheDir));
if (compileCache.directory !== undefined) assert.ok(path.isAbsolute(compileCache.directory));
fs.rmSync(cacheDir, { recursive: true, force: true });

// Positions: source map offsets count from 0, stack trace positions from 1.
const sourceMap = new SourceMap({ version: 3, sources: ["a.ts"], names: [], mappings: "AAAA" });
assert.equal(sourceMap.findEntry(0, 0).generatedLine, 0);
assert.deepEqual([sourceMap.findOrigin(1, 1).lineNumber, sourceMap.findOrigin(1, 1).columnNumber], [1, 1]);
{
	const [callSite] = util.getCallSites();
	const callLine = fs.readFileSync(import.meta.filename, "utf8").split("\n")[callSite.lineNumber - 1];
	assert.equal(callSite.columnNumber, callLine.indexOf("getCallSites()") + 1, "getCallSites positions count from 1");
}

// Intl, Headers and Temporal formats.
assert.equal(new Intl.NumberFormat("EN-us", { style: "currency", currency: "usd" }).resolvedOptions().currency, "USD");
assert.equal(new Intl.Collator("EN-us").resolvedOptions().locale, "en-US");
assert.deepEqual(Intl.NumberFormat.supportedLocalesOf("EN-us"), ["en-US"]);
for (const code of Intl.supportedValuesOf("currency")) assert.match(code, /^[A-Z]{3}$/);
assert.deepEqual([...new Headers({ "X-Mixed": "1" }).keys()], ["x-mixed"]);
{
	assert.equal(
		Temporal.Instant.from("+275760-09-13T00:00:00Z").epochMilliseconds,
		8.64e15,
		"Instant's range is Date's",
	);
	assert.throws(() => Temporal.Instant.from("+275760-09-13T00:00:00.000000001Z"), RangeError);
	assert.match(Temporal.Now.instant().toString(), /Z$/);
	assert.match(Temporal.Now.plainTimeISO().toString(), /^\d{2}:\d{2}:\d{2}/);
	assert.equal(Temporal.Duration.from({ hours: 1 }).toString(), "PT1H");
	assert.equal(Temporal.Duration.from({ minutes: 90 }).total("hours"), 1.5);
	Temporal.Instant.from(new Date().toISOString());
	assert.equal(Temporal.PlainYearMonth.from("2026-01").toString(), "2026-01");
	assert.equal(Temporal.PlainMonthDay.from("01-15").toString(), "01-15");
	const instant = Temporal.Now.instant();
	assert.equal(instant.epochNanoseconds / 1_000_000n, BigInt(instant.epochMilliseconds), "epoch nanoseconds");
	assert.equal(
		Temporal.ZonedDateTime.from("2026-03-29T12:00[Europe/Paris]").hoursInDay,
		23,
		"a DST day lasts 23 hours",
	);
}

// Origin: scheme://host[:port], never a path; an opaque origin is the string "null" instead.
assert.equal(new URL("https://example.com:443/a?b").origin, "https://example.com");
assert.equal(new URL("http://localhost:8080/a").origin, "http://localhost:8080");
assert.equal(new URL("data:text/plain,a").origin, "null");
assert.equal(new url.URL("https://example.com/a").origin, "https://example.com");

// An event's timeStamp is a reading of performance.now()'s clock, taken when it is created.
const beforeEvent = performance.now();
const eventTime = new Event("a").timeStamp;
assert.ok(beforeEvent <= eventTime && eventTime <= performance.now(), `Event#timeStamp: ${eventTime}`);

// Pid, sockets and byte counts.
assert.ok(Number.isSafeInteger(process.pid) && Number.isSafeInteger(process.ppid), "pids are integers");
const child = spawnSync(process.execPath, ["-e", "console.log(process.pid)"], { encoding: "utf8" });
assert.ok(Number.isSafeInteger(Number(child.stdout)), "a child's pid is an integer");
assert.equal(new Blob(["héllo"]).size, 6, "Blob#size counts UTF-8 bytes");
assert.equal(new ArrayBuffer(8, { maxByteLength: 16 }).maxByteLength, 16);
assert.equal(crypto.createSecretKey(Buffer.alloc(32)).symmetricKeySize, 32, "symmetricKeySize is in bytes");
assert.equal(
	new net.SocketAddress({ address: "::0001", family: "ipv6", port: 80 }).address,
	"::1",
	"SocketAddress canonicalizes",
);
for (const [index, match] of [..."aa".matchAll(/a/g)].entries()) assert.equal(match.index, index);

// The same claims on random inputs, since the samples above are only the cases someone thought of.
// Seeded, so a failure repeats, and its message has the input.
let seed = 0x9e3779b9;
const random = (bound) => {
	seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
	return Math.floor((seed / 2 ** 32) * bound);
};
const pieces = [
	"/",
	"\\",
	".",
	"..",
	":",
	"C:",
	"c",
	"a",
	"?",
	"*",
	" ",
	"",
	"//",
	"\\\\",
	"\\\\?\\",
	"UNC",
	"\0",
	"é",
];
const randomPath = () => Array.from({ length: random(7) }, () => pieces[random(pieces.length)]).join("");
for (const flavor of ["posix", "win32"]) {
	const p = path[flavor];
	for (let i = 0; i < 20_000; i++) {
		const input = randomPath();
		if (!p.isAbsolute(input)) continue;
		const rest = [randomPath(), randomPath()];
		for (const [name, output] of Object.entries({
			"join": p.join(input, ...rest),
			"normalize": p.normalize(input),
			"dirname": p.dirname(input),
			"toNamespacedPath": p.toNamespacedPath(input),
			"parse().dir": p.parse(input).dir,
			"parse().root": p.parse(input).root,
			"resolve": p.resolve(...rest),
		})) {
			assert.ok(p.isAbsolute(output), `${flavor}.${name}: ${JSON.stringify([input, ...rest])} -> ${output}`);
		}
	}
}
for (let i = 0; i < 2_000; i++) {
	const bytes = Buffer.from(Array.from({ length: random(12) }, () => random(256)));
	const from = `bytes ${bytes.toString("hex")}`;
	for (const encoding of ["utf-8", "utf-16le", "latin1"]) {
		assert.ok(new TextDecoder(encoding).decode(bytes).isWellFormed(), `TextDecoder(${encoding}): ${from}`);
	}
	for (const encoding of ["utf8", "latin1", "ascii"]) {
		assert.ok(bytes.toString(encoding).isWellFormed(), `Buffer#toString(${encoding}): ${from}`);
	}
	assert.match(bytes.toString("hex"), /^([0-9a-f]{2})*$/);
	assert.match(bytes.toString("base64"), /^[A-Za-z0-9+/]*={0,2}$/);
	assert.match(bytes.toString("base64url"), /^[A-Za-z0-9_-]*$/);
	// A time value is NaN or an integer within ±8.64e15, whatever the Date was made from.
	const time = (random(2) ? 1 : -1) * random(2 ** 31) * 10 ** random(9) + random(2) / 2;
	const value = new Date(time).getTime();
	assert.ok(Number.isNaN(value) || (Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15), `Date(${time})`);
	if (!Number.isNaN(value)) assert.match(new Date(time).toISOString(), /^([+-]\d{6}|\d{4})-\d\d-\d\dT[\d:.]{12}Z$/);
}

// Properties of objects Node creates.
{
	const big = fs.statSync(".", { bigint: true });
	const plain = fs.statSync(".");
	assert.ok(Math.abs(Number(big.mtimeNs / 1_000_000n) - plain.mtimeMs) < 1, "mtimeNs is nanoseconds since the epoch");
	assert.equal(performance.nodeTiming.loopExit, -1, "loopExit is -1 while the loop runs");
	assert.ok(performance.nodeTiming.loopStart > 0, "loopStart is a timestamp once the loop runs");
	assert.ok(Number.isInteger(performance.nodeTiming.uvMetricsInfo.loopCount));
	const resource = new EventEmitterAsyncResource({ name: "runtime" });
	assert.equal(resource.asyncId, resource.asyncResource.asyncId(), "an emitter resource has its resource's async id");
	assert.equal(resource.triggerAsyncId, resource.asyncResource.triggerAsyncId());
	for (const release of [process.release.sourceUrl, process.release.headersUrl, process.release.libUrl])
		if (release !== undefined) assert.equal(new URL(release).href, release, "a release URL is a URL's href");
	assert.equal(JSON.rawJSON("1.50").rawJSON, "1.50");
	assert.throws(() => JSON.rawJSON("{}"), SyntaxError, "rawJSON() takes only the JSON of a primitive");
	assert.equal(Temporal.ZonedDateTime.from("2026-01-01T00:00+05:30[Asia/Kolkata]").offsetNanoseconds, 19_800e9);
	assert.equal(
		new Float64Array([0.5, NaN]).findLastIndex((item) => item > 1),
		-1,
	);
	assert.deepEqual(Intl.getCanonicalLocales(navigator.language), [navigator.language]);

	// A V8 call site counts lines and columns from 1, in a WebAssembly frame too (a module whose one
	// function traps), and has neither in a built-in function such as forEach().
	const trap = new Uint8Array([
		0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 7, 5, 1, 1, 102, 0, 0, 10, 5, 1, 3, 0, 0, 11,
	]);
	const { f: trapping } = new WebAssembly.Instance(new WebAssembly.Module(trap)).exports;
	const prepare = Error.prepareStackTrace;
	Error.prepareStackTrace = (_, sites) =>
		sites.flatMap((site) => [
			site.getLineNumber(),
			site.getColumnNumber(),
			site.getEnclosingLineNumber(),
			site.getEnclosingColumnNumber(),
		]);
	let positions = [];
	try {
		[0].forEach(() => trapping());
	} catch (error) {
		positions = error.stack;
	}
	Error.prepareStackTrace = prepare;
	assert.ok(
		positions.includes(null) && positions.some((position) => position !== null),
		"frames with and without a position",
	);
	for (const position of positions)
		assert.ok(
			position === null || (Number.isSafeInteger(position) && position >= 1),
			`call site position ${position}`,
		);
	assert.equal(Buffer.from("abc").lastIndexOf("zz"), -1);
	assert.equal(Buffer.from("abcabc").lastIndexOf("c", -2, "latin1"), 2);

	// What prints to stderr when used, each in a child process whose stderr is read rather than
	// shown: the inspector's "Debugger listening", and the zip API's ExperimentalWarning.
	/** @param {string} script */
	const quietly = (script) =>
		JSON.parse(
			execFileSync(process.execPath, ["--input-type=module", "-e", script], {
				encoding: "utf8",
				stdio: ["ignore", "pipe", "pipe"],
			}),
		);
	const [inactive, inspected] = quietly(`
		import inspector from "node:inspector";
		const inactive = inspector.url() ?? null;
		inspector.open(0, "127.0.0.1");
		console.log(JSON.stringify([inactive, inspector.url()]));
		inspector.close();
	`);
	assert.equal(inactive, null, "the inspector has no URL while it is inactive");
	assert.equal(new URL(inspected).href, inspected, "the inspector's URL is a URL's href");
	const [size, compressedSize, mode, maxContentSize] = quietly(`
		import zlib from "node:zlib";
		const made = zlib.ZipEntry.createSync("a.txt", Buffer.from("hello ".repeat(20)), { mode: 0o644 });
		const archive = Buffer.concat([...zlib.createZipArchiveSync([made])]);
		const [entry] = new zlib.ZipBuffer(archive).values();
		console.log(JSON.stringify([entry.size, entry.compressedSize, entry.mode, zlib.getMaxZipContentSize()]));
	`);
	assert.equal(size, 120, "a zip entry's size is its content's bytes");
	assert.ok(Number.isSafeInteger(compressedSize) && compressedSize > 0 && compressedSize < size);
	assert.equal(mode, 0o644, "a zip entry's mode is its permission bits");
	assert.ok(Number.isSafeInteger(maxContentSize) && maxContentSize > 0);
	// A socket bound before it has a server: its descriptor, or -1 where sockets have none (Windows).
	const bound = new net.BoundSocket({ port: 0, host: "127.0.0.1" });
	assert.ok(Number.isSafeInteger(bound.fd()) && bound.fd() >= -1);
	assert.ok(net.isIP(bound.address().address));
	bound.close();

	// A URL's href reads back the serialized URL, whatever was assigned to it or to its parts.
	const written = new URL("https://a/b");
	written.href = "HTTP://EXAMPLE.com:80/a b?c d#e f";
	assert.equal(written.href, "http://example.com/a%20b?c%20d#e%20f");
	assert.throws(() => {
		written.href = "not a URL";
	}, TypeError);
	written.host = "ex ample";
	written.pathname = "/\u00e9";
	written.hash = "";
	assert.equal(written.href, "http://example.com/%C3%A9?c%20d");
	assert.equal(new URL(written.href).href, written.href);

	// A thread has its id while it runs.
	assert.equal(threadId, 0, "the main thread's id is 0");
	const thread = new Worker("", { eval: true });
	assert.ok(thread.threadId > 0);
	await once(thread, "exit");
	assert.equal(thread.threadId, -1, "a thread that has exited has no id");

	// A stream that opens its file asynchronously has no descriptor until then.
	const log = path.join(tmp, `branded-${process.pid}.log`);
	const utf8 = new fs.Utf8Stream({ dest: log, sync: false });
	assert.equal(utf8.fd, -1);
	await once(utf8, "ready");
	assert.ok(Number.isSafeInteger(utf8.fd) && utf8.fd >= 0);
	utf8.end();
	await once(utf8, "close");
	fs.rmSync(log);

	// What a server tells 'drop' listeners about the connection it refused.
	const server = net.createServer().listen(0, "127.0.0.1");
	await once(server, "listening");
	server.maxConnections = 0;
	const client = net.connect(server.address().port, "127.0.0.1").on("error", () => {});
	const [dropped] = await once(server, "drop");
	assert.ok(net.isIP(dropped.localAddress) && net.isIP(dropped.remoteAddress), "drop has IP addresses");
	assert.equal(dropped.localPort, server.address().port);
	assert.ok(Number.isInteger(dropped.remotePort) && dropped.remotePort <= 65535);
	client.destroy();
	server.close();

	// The test runner: a context's file path, and where its events say a test is.
	const testFile = path.join(tmp, `branded-${process.pid}.test.mjs`);
	fs.writeFileSync(
		testFile,
		'import { test } from "node:test";\n  test("a", (t) => {\n\tglobalThis.brandedFilePath = t.filePath;\n});\n',
	);
	const events = await run({ files: [testFile], isolation: "none" }).toArray();
	fs.rmSync(testFile);
	assert.equal(globalThis.brandedFilePath, testFile, "a test's filePath is its file's absolute path");
	const start = events.find((event) => event.type === "test:start")?.data;
	assert.deepEqual([start?.line, start?.column], [2, 3], "a test's line and column count from 1");
	const plan = events.find((event) => event.type === "test:plan")?.data;
	assert.equal(plan?.count, 1);
	const summary = events.find((event) => event.type === "test:summary")?.data;
	assert.ok(
		summary && summary.duration_ms >= 0 && summary.duration_ms < 60_000,
		"a summary's duration is milliseconds",
	);
}

const timeout = setTimeout(() => {
	assert.equal(+timeout, executionAsyncId(), "a Timeout converts to its async id");
	console.log("runtime checks passed");
}, 1);
