import path from "node:path";
import { join } from "path";
import os from "node:os";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { findPackageJSON, getCompileCacheDir } from "node:module";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { performance as perf } from "node:perf_hooks";
import net from "node:net";
import dns from "node:dns";
import dnsp from "node:dns/promises";
import { AsyncResource, executionAsyncId, triggerAsyncId } from "node:async_hooks";
import inspector from "node:inspector";
import type * as B from "@branded-types/builtins";
import * as pkg from "@branded-types/builtins";

declare const raw: string;
declare const abs: B.AbsolutePath;

// AbsolutePath producers
expectTypeOf(abs).toExtend<string>();
expectTypeOf(path.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.posix.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.win32.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(os.homedir()).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(os.tmpdir()).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fileURLToPath(import.meta.url)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fileURLToPath(import.meta.url, { windows: false })).toEqualTypeOf<B.AbsolutePath>();
// a Windows path isn't absolute on POSIX
expectTypeOf(fileURLToPath(import.meta.url, { windows: true })).not.toExtend<B.AbsolutePath>();
expectTypeOf(process.cwd()).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(findPackageJSON(raw)).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(getCompileCacheDir()).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(fs.realpathSync(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.realpathSync.native(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.realpathSync(raw, "buffer")).toExtend<Buffer>();
(async () => {
	expectTypeOf(await fsp.realpath(raw)).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf(await fs.promises.realpath(raw)).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf(await fsp.realpath(raw, "buffer")).toExtend<Buffer>();
	expectTypeOf(await fsp.mkdtemp(abs)).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf(await fsp.mkdir(abs, { recursive: true })).toEqualTypeOf<B.AbsolutePath | undefined>();
	// relative prefix gives a relative result
	expectTypeOf(await fsp.mkdtemp(raw)).not.toExtend<B.AbsolutePath>();
	expectTypeOf(await fsp.mkdir(raw, { recursive: true })).not.toExtend<B.AbsolutePath | undefined>();
})();

// AbsolutePath kept through overloads on branded input
expectTypeOf(join(abs, raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.join(abs, raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.normalize(abs)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.dirname(abs)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.toNamespacedPath(abs)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.mkdtempSync(abs)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.mkdirSync(abs, { recursive: true })).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(fs.mkdirSync(abs)).toEqualTypeOf<void>();

// Plain input still works and stays plain
expectTypeOf(path.join(raw, raw)).toEqualTypeOf<string>();
expectTypeOf(path.join(raw, raw)).not.toExtend<B.AbsolutePath>();
expectTypeOf(path.normalize(raw)).not.toExtend<B.AbsolutePath>();
expectTypeOf(path.dirname(raw)).not.toExtend<B.AbsolutePath>();
expectTypeOf(path.relative(abs, abs)).not.toExtend<B.AbsolutePath>();

// Passed as a value or reflected, the original signature applies.
expectTypeOf([raw].map(path.dirname)).toEqualTypeOf<string[]>();
expectTypeOf([raw].map(path.parse)).toEqualTypeOf<path.ParsedPath[]>();
expectTypeOf([raw]).toEqualTypeOf<Parameters<typeof path.join>>();
expectTypeOf(Buffer.from(raw)).toExtend<ReturnType<typeof fs.readFileSync>>();
expectTypeOf(undefined).toExtend<ReturnType<typeof fs.statSync>>();
expectTypeOf(Buffer.from(raw)).toExtend<ReturnType<typeof crypto.hash>>();
expectTypeOf(Buffer.from(raw)).toExtend<ReturnType<typeof execSync>>();
// Calls still resolve to the original overloads.
expectTypeOf(fs.readFileSync(raw)).toExtend<Buffer>();
expectTypeOf(fs.statSync(raw)).toExtend<fs.Stats>();
expectTypeOf(execSync(raw)).toExtend<Buffer>();
expectTypeOf(fs.mkdtempSync(raw)).not.toExtend<B.AbsolutePath>();

// Type guards
if (path.isAbsolute(raw)) {
	expectTypeOf(raw).toEqualTypeOf<B.AbsolutePath>();
} else {
	expectTypeOf(raw).not.toExtend<B.AbsolutePath>();
}
if (net.isIPv4(raw)) expectTypeOf(raw).toEqualTypeOf<B.IPv4>();
if (net.isIPv6(raw)) expectTypeOf(raw).toEqualTypeOf<B.IPv6>();

// FileDescriptor
const fd = fs.openSync(raw, "r");
expectTypeOf(fd).toEqualTypeOf<B.FileDescriptor>();
fs.closeSync(fd);
fs.close(fd);
fs.fsyncSync(fd);
fs.fdatasyncSync(fd);
fs.ftruncateSync(fd, 0);
expectTypeOf(fs.fstatSync(fd, { bigint: false }).size).toEqualTypeOf<B.Bytes>();
declare const statOptions: fs.StatOptions;
expectTypeOf(fs.fstatSync(fd, statOptions)).toEqualTypeOf<fs.Stats | fs.BigIntStats>();
// @ts-expect-error TS2345: takes a FileDescriptor
fs.closeSync(3);
// @ts-expect-error TS2345: takes a FileDescriptor
fs.readSync(3, Buffer.alloc(eight));
// @ts-expect-error TS2769: takes a FileDescriptor
fs.fstatSync(3);
declare const waitFor: B.Milliseconds;
declare const eight: B.Bytes;
expectTypeOf(timersPromises.setTimeout(waitFor, "done")).toEqualTypeOf<Promise<string>>();
expectTypeOf(timersPromises.setInterval(waitFor)).toEqualTypeOf<NodeJS.AsyncIterator<void>>();
// @ts-expect-error TS2345: the delay is Milliseconds
timersPromises.setTimeout(100);
// a plain number isn't a FileDescriptor
expectTypeOf(1 as number).not.toExtend<B.FileDescriptor>();

// Encodings
const buf = Buffer.from(raw);
expectTypeOf(buf.write(raw)).toEqualTypeOf<B.Bytes>();
expectTypeOf(buf.write(raw, 0, "utf8")).toEqualTypeOf<B.Bytes>();
expectTypeOf(buf.write(raw, 0, 1, "utf8")).toEqualTypeOf<B.Bytes>();
expectTypeOf(buf.copy(new Uint8Array(4))).toEqualTypeOf<B.Bytes>();
expectTypeOf(buf.toString("hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(buf.toString("base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(buf.toString("base64url")).toEqualTypeOf<B.Base64Url>();
declare const randomSize: B.Bytes;
expectTypeOf(crypto.randomBytes(randomSize).toString("hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(buf.toString("utf8")).not.toExtend<B.Hex>();
expectTypeOf(buf.toString("hex")).not.toExtend<B.Base64>();
expectTypeOf(crypto.createHash("sha256").update(raw).digest("hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(crypto.createHash("sha256").digest("base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(crypto.createHmac("sha256", "k").digest("base64url")).toEqualTypeOf<B.Base64Url>();
expectTypeOf(crypto.createHash("sha256").digest()).toExtend<Buffer>();
expectTypeOf(crypto.hash("sha256", raw)).toEqualTypeOf<B.Hex>();
expectTypeOf(crypto.hash("sha256", raw, "hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(crypto.hash("sha256", raw, "base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(crypto.hash("sha256", raw, "buffer")).toExtend<Buffer>();
expectTypeOf(btoa(raw)).toEqualTypeOf<B.Base64>();
expectTypeOf(atob(raw)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(atob(raw)).not.toExtend<B.Base64>();

// UUID
expectTypeOf(crypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(crypto.webcrypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(globalThis.crypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(crypto.randomUUID()).toExtend<crypto.UUID>();
// a matching template literal is not enough
expectTypeOf("a-b-c-d-e" as crypto.UUID).not.toExtend<B.UUID>();

// Time
expectTypeOf(performance.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(perf.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(process.uptime()).toEqualTypeOf<B.Seconds>();
expectTypeOf(os.uptime()).toEqualTypeOf<B.Seconds>();
const hrStart = process.hrtime();
expectTypeOf(process.hrtime(hrStart)).toEqualTypeOf<[B.Seconds, B.Nanoseconds]>();
// a reading from an arbitrary point, not a duration
expectTypeOf(process.hrtime()[0]).not.toExtend<B.Seconds>();
expectTypeOf(process.hrtime.bigint()).not.toExtend<B.BigIntNanoseconds>();
expectTypeOf(os.uptime()).not.toExtend<B.Milliseconds>();

// Bytes
expectTypeOf(os.totalmem()).toEqualTypeOf<B.Bytes>();
expectTypeOf(os.cpus()[0]?.times.idle).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(crypto.randomInt(10)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(crypto.randomInt(1, 10)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(os.freemem()).toEqualTypeOf<B.Bytes>();
expectTypeOf(process.memoryUsage().heapUsed).toEqualTypeOf<B.Bytes>();
expectTypeOf(process.memoryUsage.rss()).toEqualTypeOf<B.Bytes>();
expectTypeOf(process.availableMemory()).toEqualTypeOf<B.Bytes>();
expectTypeOf(process.constrainedMemory()).toEqualTypeOf<B.Bytes>();

// IP addresses
(async () => {
	expectTypeOf(await dnsp.resolve4(raw)).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await dnsp.resolve6(raw)).toEqualTypeOf<B.IPv6[]>();
	expectTypeOf(await dns.promises.resolve4(raw)).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await new dnsp.Resolver().resolve4(raw)).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await dnsp.resolve(raw)).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await dnsp.resolve(raw, "A")).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await dnsp.resolve(raw, "AAAA")).toEqualTypeOf<B.IPv6[]>();
	expectTypeOf(await dnsp.resolve(raw, "MX")).toEqualTypeOf<dns.MxRecord[]>();
	expectTypeOf(await dnsp.resolve4(raw, { ttl: true })).toExtend<dns.RecordWithTtl[]>();
	expectTypeOf((await dnsp.lookup(raw)).address).toEqualTypeOf<B.IPv4 | B.IPv6>();
	expectTypeOf((await dnsp.lookup(raw, 4)).address).toEqualTypeOf<B.IPv4 | B.IPv6>();
	expectTypeOf((await dnsp.lookup(raw, { all: true }))[0]!.address).toEqualTypeOf<B.IPv4 | B.IPv6>();
})();

// AsyncId
expectTypeOf(executionAsyncId()).toEqualTypeOf<B.AsyncId>();
expectTypeOf(triggerAsyncId()).toEqualTypeOf<B.AsyncId>();
expectTypeOf(new AsyncResource("x").asyncId()).toEqualTypeOf<B.AsyncId>();
expectTypeOf(inspector.url()).toEqualTypeOf<B.AbsoluteUrl | undefined>();
// undefined while the inspector is inactive
expectTypeOf(inspector.url()).not.toExtend<B.AbsoluteUrl>();
declare const boundSocket: net.BoundSocket;
expectTypeOf(boundSocket.fd()).toEqualTypeOf<B.FileDescriptor | -1>();
// -1 where a socket has no descriptor
expectTypeOf(boundSocket.fd()).not.toExtend<B.FileDescriptor>();
declare const v8CallSite: NodeJS.CallSite;
expectTypeOf(v8CallSite.getLineNumber()).toEqualTypeOf<B.OneBased | null>();
expectTypeOf(v8CallSite.getColumnNumber()).toEqualTypeOf<B.OneBased | null>();
expectTypeOf(v8CallSite.getEnclosingLineNumber()).toEqualTypeOf<B.OneBased | null>();
expectTypeOf(v8CallSite.getEnclosingColumnNumber()).toEqualTypeOf<B.OneBased | null>();
// null in a built-in function
expectTypeOf(v8CallSite.getLineNumber()).not.toExtend<B.OneBased>();
declare const searched: Buffer;
expectTypeOf(searched.indexOf(raw)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.indexOf(1, 2, 3)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.indexOf(raw, 1, "utf8")).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.indexOf(raw, "latin1")).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.lastIndexOf(searched)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.lastIndexOf(raw, 1, "utf8")).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(searched.lastIndexOf(raw, "hex")).toEqualTypeOf<B.SafeInteger>();
// A Buffer is still a Uint8Array, whose own indexOf() stays plain.
expectTypeOf(searched).toExtend<Uint8Array>();
expectTypeOf(new Uint8Array(searched).indexOf(1)).not.toExtend<B.SafeInteger>();
expectTypeOf(v8CallSite.getPromiseIndex()).toEqualTypeOf<B.SafeInteger | null>();
// a position in the script, which stays plain
expectTypeOf(v8CallSite.getPosition()).not.toExtend<B.SafeInteger>();
expectTypeOf(new AsyncResource("x").triggerAsyncId()).toEqualTypeOf<B.AsyncId>();

// Brands don't mix
expectTypeOf(os.totalmem()).not.toExtend<B.Milliseconds>();
expectTypeOf(executionAsyncId()).not.toExtend<B.FileDescriptor>();

// No forging
expectTypeOf(raw).not.toExtend<B.AbsolutePath>();
// @ts-expect-error TS2339: the brand symbol is not exported
pkg.brand;

// os.userInfo
const user = os.userInfo();
expectTypeOf(user.uid).toEqualTypeOf<B.Uid>();
expectTypeOf(user.gid).toEqualTypeOf<B.Gid>();
expectTypeOf(user.homedir).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(user.username).toEqualTypeOf<string>();
expectTypeOf(user.uid).not.toExtend<B.Gid>();
expectTypeOf(os.userInfo({ encoding: "buffer" }).homedir).toExtend<Buffer>();
expectTypeOf(os.userInfo({ encoding: "latin1" }).homedir).toEqualTypeOf<B.AbsolutePath>();
// hex-encoded, not a path
expectTypeOf(os.userInfo({ encoding: "hex" }).homedir).not.toExtend<B.AbsolutePath>();

// Stats
const st = fs.statSync(raw);
expectTypeOf(st.size).toEqualTypeOf<B.Bytes>();
expectTypeOf(st.mtimeMs).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(st.isFile()).toEqualTypeOf<boolean>();
expectTypeOf(fs.lstatSync(raw).ctimeMs).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(fs.statSync(raw, { throwIfNoEntry: false })?.size).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(fs.statSync(raw, { bigint: true }).size).toEqualTypeOf<bigint>();
expectTypeOf(st.mtimeMs).not.toExtend<B.PerformanceTimestamp>();
(async () => {
	expectTypeOf((await fsp.stat(raw)).size).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fsp.lstat(raw)).birthtimeMs).toEqualTypeOf<B.EpochMilliseconds>();
	expectTypeOf((await fsp.stat(raw, { bigint: true })).size).toEqualTypeOf<bigint>();
	const fh = await fsp.open(raw, "r");
	expectTypeOf(fh.fd).toEqualTypeOf<B.FileDescriptor>();
	expectTypeOf((await fh.stat()).size).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fh.read(Buffer.alloc(eight), 0, 8, 0)).bytesRead).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fh.read({ buffer: Buffer.alloc(eight) })).bytesRead).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fh.read()).buffer).toExtend<Buffer>();
	expectTypeOf((await fh.write(Buffer.from(raw))).bytesWritten).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fh.write(raw)).bytesWritten).toEqualTypeOf<B.Bytes>();
})();

// Byte counts
expectTypeOf(fs.readSync(fd, Buffer.alloc(eight), 0, 8, null)).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.readSync(fd, Buffer.alloc(eight))).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.writeSync(fd, Buffer.from(raw))).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.writeSync(fd, raw)).toEqualTypeOf<B.Bytes>();
expectTypeOf(Buffer.byteLength(raw)).toEqualTypeOf<B.Bytes>();
expectTypeOf(raw.length).not.toExtend<B.Bytes>();

// More paths
expectTypeOf(path.parse(abs).dir).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.parse(abs).root).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path.parse(abs).base).toEqualTypeOf<string>();
expectTypeOf(path.parse(raw).dir).not.toExtend<B.AbsolutePath>();
declare const req: NodeJS.Require;
expectTypeOf(req.resolve.paths(raw)).toEqualTypeOf<B.AbsolutePath[] | null>();

// Performance entries
expectTypeOf(perf.mark("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(perf.measure("a", "b").duration).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(perf.measure("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
// mark "b" can carry a caller's start time
expectTypeOf(perf.measure("a", { start: "b" }).startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(perf.measure("a", "b").startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(perf.measure("a", { start: perf.now() }).startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(perf.measure("a", { start: 0 }).duration).toEqualTypeOf<B.Milliseconds>();
// a plain start time is the caller's number
expectTypeOf(perf.measure("a", { start: 0 }).startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(perf.mark("a", { startTime: perf.now() }).startTime).toEqualTypeOf<B.PerformanceTimestamp>();
// @ts-expect-error TS2769: takes a PerformanceTimestamp
perf.mark("a", { startTime: 0 });
// a mark can carry a caller's start time
expectTypeOf(perf.getEntries()[0]?.startTime).not.toExtend<B.PerformanceTimestamp | undefined>();
expectTypeOf(perf.getEntriesByName(raw)[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(perf.getEntriesByType("mark")[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(perf.getEntriesByType("resource")[0]?.transferSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(perf.getEntriesByType("resource")[0]?.startTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
declare const entryList: PerformanceObserverEntryList;
expectTypeOf(entryList.getEntries()[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(entryList.getEntriesByType("resource")[0]?.decodedBodySize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(new PerformanceObserver(() => {}).takeRecords()[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(perf.measure("a").duration).not.toExtend<B.PerformanceTimestamp>();

// URL
expectTypeOf(new URL(raw).toString()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).toJSON()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).pathname).not.toExtend<B.AbsoluteUrl>();

// es2024 (the lib copies each run loads next to the @types/node copy)
expectTypeOf(Date.now()).toExtend<B.EpochMilliseconds>();
expectTypeOf(new Date().getTime()).toExtend<(B.EpochMilliseconds & B.SafeInteger) | B.NaN>();
expectTypeOf(Date.now()).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(JSON.stringify({})).toEqualTypeOf<B.Json>();
expectTypeOf(encodeURIComponent(raw)).toEqualTypeOf<B.EncodedUriComponent>();

// Network addresses
import dgram from "node:dgram";
import { monitorEventLoopDelay, PerformanceObserver, type PerformanceObserverEntryList } from "node:perf_hooks";
for (const info of Object.values(os.networkInterfaces()).flat()) {
	if (info?.family === "IPv4") expectTypeOf(info.address).toEqualTypeOf<B.IPv4>();
	if (info?.family === "IPv6") expectTypeOf(info.address).toEqualTypeOf<B.IPv6>();
}
const server = net.createServer();
const serverAddress = server.address();
if (serverAddress && typeof serverAddress !== "string")
	expectTypeOf(serverAddress.address).toEqualTypeOf<B.IPv4 | B.IPv6>();
const socketAddress = new net.Socket().address();
if ("address" in socketAddress) expectTypeOf(socketAddress.address).toEqualTypeOf<B.IPv4 | B.IPv6>();
expectTypeOf(dgram.createSocket("udp4").address().address).toEqualTypeOf<B.IPv4 | B.IPv6>();
declare const cert: crypto.X509Certificate;
expectTypeOf(cert.checkIP(raw)).toEqualTypeOf<B.IPv4 | B.IPv6 | undefined>();
(async () => {
	expectTypeOf((await dnsp.resolve4(raw, { ttl: true }))[0]!.address).toExtend<B.IPv4>();
	expectTypeOf((await dnsp.resolve6(raw, { ttl: true }))[0]!.ttl).toExtend<number>();
	const looked = await dnsp.lookup(raw, { all: Math.random() > 0.5 });
	expectTypeOf(Array.isArray(looked) ? looked[0]!.address : looked.address).toEqualTypeOf<B.IPv4 | B.IPv6>();
})();

// CPU, memory and event loop units
expectTypeOf(process.cpuUsage().user).toEqualTypeOf<B.Microseconds>();
expectTypeOf(process.cpuUsage(process.cpuUsage()).system).toEqualTypeOf<B.Microseconds>();
expectTypeOf(process.resourceUsage().userCPUTime).toEqualTypeOf<B.Microseconds>();
expectTypeOf(process.resourceUsage().maxRSS).toEqualTypeOf<B.Kilobytes>();
// kilobytes are not bytes
expectTypeOf(process.resourceUsage().maxRSS).not.toExtend<B.Bytes>();
const delays = monitorEventLoopDelay();
expectTypeOf(delays.mean).toEqualTypeOf<B.Nanoseconds>();
expectTypeOf(delays.percentile(99)).toEqualTypeOf<B.Nanoseconds>();
expectTypeOf(delays.minBigInt).toEqualTypeOf<B.BigIntNanoseconds>();
expectTypeOf(delays.enable()).toEqualTypeOf<boolean>();
// a number of nanoseconds is not a bigint one
expectTypeOf(delays.mean).not.toExtend<B.BigIntNanoseconds>();

// Path encodings: only text encodings keep a path a path
expectTypeOf(fs.realpathSync(raw, "latin1")).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.realpathSync(raw, { encoding: "utf8" })).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs.realpathSync(raw, null)).toEqualTypeOf<B.AbsolutePath>();
// a hex-encoded path is not a path
expectTypeOf(fs.realpathSync(raw, "hex")).not.toExtend<B.AbsolutePath>();
expectTypeOf(fs.realpathSync.native(raw, { encoding: "base64" })).not.toExtend<B.AbsolutePath>();
expectTypeOf(fs.mkdtempSync(abs, "utf16le")).not.toExtend<B.AbsolutePath>();
(async () => {
	expectTypeOf(await fsp.realpath(raw, "utf8")).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf(await fsp.realpath(raw, { encoding: "hex" })).not.toExtend<B.AbsolutePath>();
	expectTypeOf(await fsp.mkdtemp(abs, "base64")).not.toExtend<B.AbsolutePath>();
})();

// File contents
expectTypeOf(fs.readFileSync(raw, "hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(fs.readFileSync(raw, { encoding: "base64" })).toEqualTypeOf<B.Base64>();
expectTypeOf(fs.readFileSync(raw, { encoding: "base64url", flag: "r" })).toEqualTypeOf<B.Base64Url>();
expectTypeOf(fs.readFileSync(raw, "utf8")).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(fs.readFileSync(raw, "latin1")).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(fs.readFileSync(raw)).toExtend<Buffer>();
// utf16le can give lone surrogates
expectTypeOf(fs.readFileSync(raw, "utf16le")).not.toExtend<B.WellFormedString>();
(async () => {
	expectTypeOf(await fsp.readFile(raw, "hex")).toEqualTypeOf<B.Hex>();
	expectTypeOf(
		await fsp.readFile(raw, { encoding: "utf8", signal: AbortSignal.timeout(waitFor) }),
	).toEqualTypeOf<B.WellFormedString>();
	expectTypeOf(await fsp.readFile(raw)).toExtend<Buffer>();
	const fh = await fsp.open(raw);
	expectTypeOf(await fh.readFile("base64")).toEqualTypeOf<B.Base64>();
	expectTypeOf(await fh.readFile({ encoding: "utf-8" })).toEqualTypeOf<B.WellFormedString>();
	expectTypeOf(await fh.readFile()).toExtend<Buffer>();
	expectTypeOf((await fh.readv([buf])).bytesRead).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fh.writev([buf])).bytesWritten).toEqualTypeOf<B.Bytes>();
	expectTypeOf(await fh.readFile("ucs2")).not.toExtend<B.WellFormedString>();
})();

// Buffer
expectTypeOf(buf.toString()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(buf.toString("utf8", 0, 1)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(buf.toString("latin1")).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(buf.toString("utf16le")).not.toExtend<B.WellFormedString>();
expectTypeOf(buf.readUIntLE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUintLE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUIntBE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUintBE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readIntLE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readIntBE(0, 6)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUInt8()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUint8()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readInt8()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUInt16LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUInt16BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUint16LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUint16BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readInt16LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readInt16BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUInt32LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUInt32BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUint32LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readUint32BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readInt32LE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readInt32BE()).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(buf.readDoubleLE()).not.toExtend<B.Finite>();

// More Stats
expectTypeOf(st.uid).toEqualTypeOf<B.Uid>();
expectTypeOf(st.gid).toEqualTypeOf<B.Gid>();
expectTypeOf(st.blksize).toEqualTypeOf<B.Bytes>();
expectTypeOf(st.mode).toEqualTypeOf<B.FileMode>();
// blocks counts 512-byte blocks
expectTypeOf(st.blocks).not.toExtend<B.Bytes>();
expectTypeOf(fs.fstatSync(fd).size).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.fstatSync(fd, { bigint: true }).size).toEqualTypeOf<bigint>();
expectTypeOf(fs.statfsSync(raw).bsize).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.statfsSync(raw, { bigint: true }).bsize).toEqualTypeOf<bigint>();
// a block count
expectTypeOf(fs.statfsSync(raw).blocks).not.toExtend<B.Bytes>();
expectTypeOf(fs.readvSync(fd, [buf])).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs.writevSync(fd, [buf])).toEqualTypeOf<B.Bytes>();
(async () => {
	expectTypeOf((await fsp.statfs(raw)).bsize).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await fs.openAsBlob(raw)).size).toEqualTypeOf<B.Bytes>();
})();

// Blobs and text decoding
import { Blob as NodeBlob, resolveObjectURL } from "node:buffer";
import util from "node:util";
declare const bytes: Uint8Array;
declare const request: Request;
expectTypeOf(resolveObjectURL(raw)?.size).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(util.toUSVString(raw)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new util.MIMEType(raw).essence).toEqualTypeOf<B.MimeEssence>();
expectTypeOf(new util.MIMEType(raw).toString()).not.toExtend<B.MimeEssence>();
expectTypeOf(new util.MIMEType(raw).toString()).toEqualTypeOf<B.MimeType>();
expectTypeOf(new util.MIMEType(raw).type).not.toExtend<B.MimeType>();
expectTypeOf(path.extname(raw)).toEqualTypeOf<B.DottedExtension | "." | "">();
expectTypeOf(path.basename(raw)).not.toExtend<B.DottedExtension>();
expectTypeOf(new TextDecoder().decode(bytes)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new util.TextDecoder().decode()).toEqualTypeOf<B.WellFormedString>();
const encoded = new TextEncoder().encodeInto(raw, bytes);
expectTypeOf(encoded.written).toEqualTypeOf<B.Bytes>();
// read counts UTF-16 code units
expectTypeOf(encoded.read).not.toExtend<B.Bytes>();
(async () => {
	expectTypeOf(await new NodeBlob([raw]).text()).toEqualTypeOf<B.WellFormedString>();
	expectTypeOf(await new Blob([raw]).text()).toEqualTypeOf<B.WellFormedString>();
	expectTypeOf(await (await fetch(raw)).text()).toEqualTypeOf<B.WellFormedString>();
	// undici's own instances still satisfy the global types.
	expectTypeOf((await fetch(request)).clone()).toEqualTypeOf<Response>();
	expectTypeOf(new Response(raw)).toEqualTypeOf<Response>();
	expectTypeOf(Response.json({})).toEqualTypeOf<Response>();
	expectTypeOf(new Request(raw)).toEqualTypeOf<Request>();
	expectTypeOf(new Response(raw)).toEqualTypeOf<Awaited<ReturnType<typeof fetch>>>();
})();

// URLs
import url from "node:url";
expectTypeOf(import.meta.resolve(raw)).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new url.URL(raw).href).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).href).toEqualTypeOf<B.AbsoluteUrl>();
new url.URL(raw).href = raw;
// the legacy parser keeps what it was given
expectTypeOf(url.parse(raw).href).not.toExtend<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).pathname).not.toExtend<B.AbsoluteUrl>();
expectTypeOf(url.format(new URL(raw))).toEqualTypeOf<B.AbsoluteUrl>();
// options can change the output
expectTypeOf(url.format(new URL(raw), { unicode: true })).not.toExtend<B.AbsoluteUrl>();
expectTypeOf(new URLSearchParams({ a: raw }).toString()).toEqualTypeOf<B.FormUrlEncoded>();
expectTypeOf(new url.URLSearchParams({ a: raw }).toString()).toEqualTypeOf<B.FormUrlEncoded>();
expectTypeOf(new URLSearchParams({ a: raw }).toString()).not.toExtend<B.EncodedUriComponent>();

// os and process
expectTypeOf(os.availableParallelism()).toEqualTypeOf<B.SafeInteger>();
for (const info of Object.values(os.networkInterfaces()).flat()) {
	if (info?.family === "IPv4") expectTypeOf(info.netmask).toEqualTypeOf<B.IPv4>();
	if (info?.family === "IPv6") expectTypeOf(info.netmask).toEqualTypeOf<B.IPv6>();
	expectTypeOf(info?.mac).toEqualTypeOf<B.MacAddress | undefined>();
	expectTypeOf(info?.cidr).toEqualTypeOf<B.Cidr | null | undefined>();
}
expectTypeOf(process.threadCpuUsage().user).toEqualTypeOf<B.Microseconds>();
expectTypeOf(process.umask()).toEqualTypeOf<B.FileMode>();
expectTypeOf(process.umask(0o22)).toEqualTypeOf<B.FileMode>();
expectTypeOf(process.hrtime(hrStart)[1]).toEqualTypeOf<B.Nanoseconds>();
expectTypeOf(setTimeout(() => {}, waitFor)[Symbol.toPrimitive]()).toEqualTypeOf<B.AsyncId>();

// An `any` encoding says nothing about the result, so it stays unbranded.
declare const anyEncoding: any;
expectTypeOf(buf.toString(anyEncoding)).toEqualTypeOf<string>();
expectTypeOf(buf.toString(anyEncoding)).not.toExtend<B.Hex>();
// Nor is an `any` path an absolute one: it would fit a branded parameter, as it fits any other.
declare const anyPath: any;
expectTypeOf(path.dirname(anyPath)).toEqualTypeOf<string>();
expectTypeOf(path.dirname(anyPath)).not.toExtend<B.AbsolutePath>();
expectTypeOf(path.join(anyPath, raw)).not.toExtend<B.AbsolutePath>();
expectTypeOf(path.parse(anyPath).dir).not.toExtend<B.AbsolutePath>();
expectTypeOf(fs.mkdtempSync(anyPath)).not.toExtend<B.AbsolutePath>();
(async () => {
	expectTypeOf(await fsp.mkdtemp(anyPath)).not.toExtend<B.AbsolutePath>();
})();
expectTypeOf(fs.readFileSync(raw, anyEncoding)).not.toExtend<B.WellFormedString>();
expectTypeOf(crypto.createHash("sha256").digest(anyEncoding)).not.toExtend<B.Hex>();
expectTypeOf(crypto.hash("sha256", raw, anyEncoding)).not.toExtend<B.Hex>();
expectTypeOf(execSync(raw, anyEncoding)).not.toExtend<B.WellFormedString>();

// crypto encodings
declare const key: crypto.KeyObject;
expectTypeOf(crypto.createSign("sha256").sign(key, "hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(crypto.createSign("sha256").sign(key)).toExtend<Buffer>();
const ecdh = crypto.createECDH("prime256v1");
expectTypeOf(ecdh.generateKeys("base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(ecdh.getPublicKey("hex", "compressed")).toEqualTypeOf<B.Hex>();
expectTypeOf(ecdh.getPrivateKey("base64url")).toEqualTypeOf<B.Base64Url>();
expectTypeOf(ecdh.computeSecret(raw, "hex", "base64")).toEqualTypeOf<B.Base64>();
// "hex" is the input encoding here, which Node ignores for a buffer
expectTypeOf(ecdh.computeSecret(buf, "hex")).not.toExtend<B.Hex>();
expectTypeOf(ecdh.getPublicKey()).toExtend<Buffer>();
const dh = crypto.createDiffieHellman(512);
expectTypeOf(dh.getPrime("hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(dh.getGenerator("base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(dh.generateKeys("hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(dh.computeSecret(raw, "hex", "hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(dh.getPrime("binary")).not.toExtend<B.Hex>();
const cipher = crypto.createCipheriv("aes-128-cbc", buf, buf);
expectTypeOf(cipher.update(raw, "utf8", "hex")).toEqualTypeOf<B.Hex>();
expectTypeOf(cipher.update(buf, undefined, "base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(cipher.final("base64url")).toEqualTypeOf<B.Base64Url>();
expectTypeOf(cipher.update(raw)).toExtend<Buffer>();
expectTypeOf(cipher.final("latin1")).not.toExtend<B.Hex>();
expectTypeOf(crypto.createDecipheriv("aes-128-cbc", buf, buf).update(raw, "hex", "base64")).toEqualTypeOf<B.Base64>();
expectTypeOf(key.export({ type: "spki", format: "pem" })).toEqualTypeOf<B.Pem>();
expectTypeOf(key.export({ format: "jwk" }).x).toEqualTypeOf<B.Base64Url | undefined>();
expectTypeOf(key.export({ format: "jwk" }).kty).toEqualTypeOf<string | undefined>();
expectTypeOf(key.export({ type: "spki", format: "der" })).toExtend<Buffer>();
expectTypeOf(cert.toString()).toEqualTypeOf<B.Pem>();
expectTypeOf(cert.toJSON()).toEqualTypeOf<B.Pem>();
expectTypeOf(cert.toLegacyObject().fingerprint256).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(cert.toJSON()).not.toExtend<B.Json>();
expectTypeOf(crypto.getCipherInfo("aes-128-cbc")?.keyLength).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(crypto.getCipherInfo("aes-128-cbc")?.ivLength).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(crypto.secureHeapUsed().total).toEqualTypeOf<B.Bytes>();
// a ratio
expectTypeOf(crypto.secureHeapUsed().utilization).not.toExtend<B.Bytes>();

// tls
import tls from "node:tls";
declare const tlsSocket: tls.TLSSocket;
expectTypeOf(tls.getCACertificates()).toEqualTypeOf<B.Pem[]>();
const ownCert = tlsSocket.getCertificate();
if (ownCert && "fingerprint" in ownCert) expectTypeOf(ownCert.fingerprint256).toEqualTypeOf<B.ColonHexFingerprint>();

// v8, workers and vm
import v8 from "node:v8";
import vm from "node:vm";
import { Worker } from "node:worker_threads";
expectTypeOf(v8.getHeapStatistics().used_heap_size).toEqualTypeOf<B.Bytes>();
expectTypeOf(v8.getHeapStatistics().number_of_native_contexts).toEqualTypeOf<B.Integer>();
expectTypeOf(v8.getHeapStatistics().does_zap_garbage).toEqualTypeOf<0 | 1>();
// a count
expectTypeOf(v8.getHeapStatistics().number_of_native_contexts).not.toExtend<B.Bytes>();
expectTypeOf(v8.getHeapSpaceStatistics()[0]?.space_size).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(v8.getHeapSpaceStatistics()[0]?.space_name).toEqualTypeOf<string | undefined>();
expectTypeOf(v8.getHeapCodeStatistics().code_and_metadata_size).toEqualTypeOf<B.Bytes>();
expectTypeOf(v8.cachedDataVersionTag()).toEqualTypeOf<B.Uint32>();
expectTypeOf(v8.cachedDataVersionTag()).toExtend<B.SafeInteger>();
const gc = new v8.GCProfiler().stop();
expectTypeOf(gc.startTime).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(gc.statistics[0]?.beforeGC.heapStatistics.usedHeapSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(gc.statistics[0]?.afterGC.heapSpaceStatistics[0]?.spaceSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(gc.statistics[0]?.gcType).toEqualTypeOf<string | undefined>();
// Array methods keep the brands too.
expectTypeOf(gc.statistics.map((s) => s.afterGC.heapSpaceStatistics.at(0)?.spaceSize)).toEqualTypeOf<
	(B.Bytes | undefined)[]
>();
expectTypeOf(gc.statistics.find(() => true)?.beforeGC.heapStatistics.usedHeapSize).toEqualTypeOf<B.Bytes | undefined>();
declare const worker: Worker;
(async () => {
	expectTypeOf((await worker.cpuUsage()).user).toEqualTypeOf<B.Microseconds>();
	expectTypeOf((await worker.getHeapStatistics()).total_heap_size).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await vm.measureMemory()).total.jsMemoryEstimate).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await vm.measureMemory()).total.jsMemoryRange[1]).toEqualTypeOf<B.Bytes>();
	expectTypeOf((await vm.measureMemory()).total.jsMemoryRange.at(0)).toEqualTypeOf<B.Bytes | undefined>();
})();

// Integers
import zlib from "node:zlib";
import { DatabaseSync } from "node:sqlite";
import tty from "node:tty";
import readline from "node:readline";
import { mock } from "node:test";
expectTypeOf(zlib.crc32(raw)).toEqualTypeOf<B.Uint32>();
expectTypeOf(zlib.getMaxZipContentSize()).toEqualTypeOf<B.Bytes>();
const db = new DatabaseSync(":memory:");
expectTypeOf(db.location()).toEqualTypeOf<B.AbsolutePath | null>();
expectTypeOf(db.prepare(raw).run().changes).toEqualTypeOf<B.Integer | bigint>();
expectTypeOf(db.prepare(raw).run({ a: 1 }).lastInsertRowid).toEqualTypeOf<B.Integer | bigint>();
// may exceed 2 ** 53
expectTypeOf(db.prepare(raw).run().changes).not.toExtend<B.SafeInteger | bigint>();
declare const ttyStream: tty.WriteStream;
expectTypeOf(ttyStream.getWindowSize()).toEqualTypeOf<[B.Integer, B.Integer]>();
declare const rl: readline.Interface;
expectTypeOf(rl.getCursorPos().rows).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(rl.getCursorPos().cols).toExtend<B.Integer>();
// cursor positions count from 0
expectTypeOf(rl.getCursorPos().rows).not.toExtend<B.OneBased>();
expectTypeOf(mock.fn().mock.callCount()).toEqualTypeOf<B.Integer>();
expectTypeOf(mock.property({ a: 1 }, "a").mock.accessCount()).toEqualTypeOf<B.Integer>();

// net, dgram and ports
expectTypeOf(net.getDefaultAutoSelectFamilyAttemptTimeout()).toEqualTypeOf<B.Milliseconds>();
if (serverAddress && typeof serverAddress !== "string") expectTypeOf(serverAddress.port).toEqualTypeOf<B.Port>();
const udp = dgram.createSocket("udp4");
expectTypeOf(udp.address().port).toEqualTypeOf<B.Port>();
expectTypeOf(udp.address().port).toExtend<B.SafeInteger>();
expectTypeOf(udp.remoteAddress().address).toEqualTypeOf<B.IPv4 | B.IPv6>();
expectTypeOf(udp.getRecvBufferSize()).toEqualTypeOf<B.Bytes>();
expectTypeOf(udp.getSendBufferSize()).toEqualTypeOf<B.Bytes>();
expectTypeOf(udp.getSendQueueSize()).toEqualTypeOf<B.Bytes>();
expectTypeOf(udp.getSendQueueCount()).toEqualTypeOf<B.Integer>();
// a count
expectTypeOf(udp.getSendQueueCount()).not.toExtend<B.Bytes>();

// HTTP header names
import http from "node:http";
import http2 from "node:http2";
declare const res: http.ServerResponse;
declare const clientRequest: http.ClientRequest;
declare const h2res: http2.Http2ServerResponse;
expectTypeOf(res.getHeaderNames()).toEqualTypeOf<B.LowercaseHeaderName[]>();
expectTypeOf(res.getHeaderNames()).toExtend<B.HeaderName[]>();
expectTypeOf(res.getHeaderNames().includes("content-type")).toEqualTypeOf<boolean>();
expectTypeOf(clientRequest.getRawHeaderNames()).toEqualTypeOf<B.HeaderName[]>();
// raw names keep their case
expectTypeOf(clientRequest.getRawHeaderNames()).not.toExtend<B.LowercaseHeaderName[]>();
// http2 doesn't check that names are tokens
expectTypeOf(h2res.getHeaderNames()).not.toExtend<B.LowercaseHeaderName[]>();
{
	const name: string = raw;
	http.validateHeaderName(name);
	expectTypeOf(name).toEqualTypeOf<B.HeaderName>();
}
expectTypeOf(http2.getDefaultSettings().maxFrameSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(http2.getUnpackedSettings(bytes).headerTableSize).toEqualTypeOf<B.Bytes | undefined>();
// a count
expectTypeOf(http2.getDefaultSettings().maxConcurrentStreams).not.toExtend<B.Bytes | undefined>();

// DNS records
(async () => {
	expectTypeOf((await dnsp.resolve4(raw, { ttl: true }))[0]!.ttl).toEqualTypeOf<B.Seconds>();
	expectTypeOf((await dnsp.resolve6(raw, { ttl: true }))[0]!.ttl).toEqualTypeOf<B.Seconds>();
	expectTypeOf((await dnsp.resolveSoa(raw)).refresh).toEqualTypeOf<B.Seconds>();
	expectTypeOf((await dnsp.resolveSoa(raw)).serial).toEqualTypeOf<number>();
	// a serial number, not a duration
	expectTypeOf((await dnsp.resolveSoa(raw)).serial).not.toExtend<B.Seconds>();
	expectTypeOf((await dnsp.resolveSrv(raw))[0]!.port).toEqualTypeOf<B.Port>();
	expectTypeOf((await new dnsp.Resolver().resolveSoa(raw)).expire).toEqualTypeOf<B.Seconds>();
})();

// Child process output, key pairs, positions and more
import childProcess from "node:child_process";
import { enableCompileCache, SourceMap } from "node:module";
import querystring from "node:querystring";
import stream from "node:stream";
import * as timersPromises from "node:timers/promises";
import { expectTypeOf } from "expect-type";
expectTypeOf(childProcess.execSync(raw, { encoding: "utf8" })).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(childProcess.execSync(raw, { encoding: "base64" })).toEqualTypeOf<B.Base64>();
expectTypeOf(childProcess.execFileSync(raw, { encoding: "hex" })).toEqualTypeOf<B.Hex>();
expectTypeOf(childProcess.execFileSync(raw, [raw], { encoding: "latin1" })).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(childProcess.spawnSync(raw, { encoding: "utf8" }).stdout).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(childProcess.spawnSync(raw, [raw], { encoding: "base64url" }).stderr).toEqualTypeOf<B.Base64Url>();
expectTypeOf(childProcess.execSync(raw)).toExtend<Buffer>();
// utf16le can give lone surrogates
expectTypeOf(childProcess.execSync(raw, { encoding: "utf16le" })).not.toExtend<B.WellFormedString>();
expectTypeOf(stream.getDefaultHighWaterMark(false)).toEqualTypeOf<B.Bytes>();
expectTypeOf(stream.getDefaultHighWaterMark(true)).toEqualTypeOf<B.Integer>();
// object mode counts objects
expectTypeOf(stream.getDefaultHighWaterMark(true)).not.toExtend<B.Bytes>();
expectTypeOf(enableCompileCache().directory).toEqualTypeOf<B.AbsolutePath | undefined>();
declare const sourceMap: SourceMap;
{
	const entry = sourceMap.findEntry(0, 0);
	if ("generatedLine" in entry) {
		expectTypeOf(entry.generatedLine).toEqualTypeOf<B.ZeroBased>();
		expectTypeOf(entry.originalColumn).toEqualTypeOf<B.ZeroBased>();
		// source map offsets count from 0
		expectTypeOf(entry.originalLine).not.toExtend<B.OneBased>();
	}
	const origin = sourceMap.findOrigin(1, 1);
	if ("lineNumber" in origin) {
		expectTypeOf(origin.lineNumber).toEqualTypeOf<B.OneBased>();
		expectTypeOf(origin.columnNumber).toEqualTypeOf<B.OneBased>();
	}
}
expectTypeOf(util.getCallSites()[0]?.lineNumber).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(util.getCallSites({ sourceMap: true })[0]?.columnNumber).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(util.getCallSites()[0]?.lineNumber).not.toExtend<B.ZeroBased | undefined>();
expectTypeOf(querystring.escape(raw)).toEqualTypeOf<B.EncodedUriComponent>();
expectTypeOf(querystring.stringify({ a: raw })).not.toExtend<B.EncodedUriComponent>();

// Ports and process ids the caller passes in.
declare const port: B.Port;
declare const pid: B.Pid;
const listenOptions: net.ListenOptions = { port };
expectTypeOf(listenOptions.port).toEqualTypeOf<B.Port | undefined>();
declare const boundOptions: net.BoundSocketOptions;
expectTypeOf(boundOptions.port).toEqualTypeOf<B.Port | undefined>();
// @ts-expect-error TS2322: takes a Port
listenOptions.port = 8080;
// listen() also has upstream's handle: any overloads, which take anything
net.createServer().listen({ port: 8080 });
net.connect(port, "localhost");
net.createConnection(port);
new net.Socket().connect(port, "localhost");
new net.Socket().connect(port);
// @ts-expect-error TS2769: takes a Port
net.connect(8080);
// @ts-expect-error TS2769: takes a Port
new net.Socket().connect(8080);
process.kill(pid, "SIGTERM");
expectTypeOf(process.kill(process.pid)).toEqualTypeOf<true>();
// @ts-expect-error TS2345: takes a Pid
process.kill(1234);
expectTypeOf(os.getPriority(pid)).toEqualTypeOf<number>();
os.getPriority();
os.setPriority(pid, 0);
os.setPriority(0);
// @ts-expect-error TS2769: takes a Pid
os.setPriority(1234, 0);

// File descriptors, user ids and group ids the caller passes in.
import cluster from "node:cluster";
declare const ownerFd: B.FileDescriptor;
fs.fstat(ownerFd, (_err, stats) => expectTypeOf(stats).toEqualTypeOf<fs.Stats>());
const readInto = new Uint8Array(8);
fs.read(ownerFd, readInto, 0, 8, null, (_err, _bytesRead, buffer) => expectTypeOf(buffer).toEqualTypeOf(readInto));
fs.write(ownerFd, "text", (_err, _written, str) => expectTypeOf(str).toEqualTypeOf<string>());
fs.fsync(ownerFd, () => {});
fs.fdatasync(ownerFd, () => {});
fs.ftruncate(ownerFd, () => {});
fs.fchmod(ownerFd, 0o644, () => {});
fs.futimes(ownerFd, 0, 0, () => {});
fs.futimesSync(ownerFd, 0, 0);
fs.readv(ownerFd, [readInto], () => {});
fs.writev(ownerFd, [readInto], () => {});
// @ts-expect-error TS2345: takes a FileDescriptor
fs.ftruncate(3, () => {});
fs.fchmodSync(ownerFd, 0o644);
expectTypeOf(tty.isatty(ownerFd)).toEqualTypeOf<boolean>();
// @ts-expect-error TS2345: takes a FileDescriptor
fs.fstat(3, () => {});
// @ts-expect-error TS2769: takes a FileDescriptor
fs.write(3, "text", () => {});
// @ts-expect-error TS2345: takes a FileDescriptor
tty.isatty(1);
fs.fchownSync(ownerFd, user.uid, user.gid);
fs.chownSync(raw, user.uid, user.gid);
fs.lchownSync(raw, user.uid, user.gid);
fs.fchown(ownerFd, user.uid, user.gid, () => {});
await fsp.chown(raw, user.uid, user.gid);
// @ts-expect-error TS2345: takes a Uid
fs.chownSync(raw, 1000, user.gid);
// @ts-expect-error TS2345: takes a Gid, not a Uid
fs.chownSync(raw, user.uid, user.uid);
// @ts-expect-error TS2345: takes a Uid
await fsp.lchown(raw, 1000, 1000);
childProcess.spawn("id", { uid: user.uid, gid: user.gid });
// @ts-expect-error TS2769: takes a Uid
childProcess.spawn("id", { uid: 1000 });
cluster.setupPrimary({ uid: user.uid });
const socketOptions: net.SocketConstructorOpts = { fd: ownerFd };
expectTypeOf(socketOptions.fd).toEqualTypeOf<B.FileDescriptor | undefined>();
// @ts-expect-error TS2769: takes a FileDescriptor
dgram.createSocket("udp4").bind({ fd: 3 });

// Ports and durations the caller passes in.
import { postMessageToThread } from "node:worker_threads";
declare const delay: B.Milliseconds;
declare const lifetime: B.Seconds;
const tcpSocket = new net.Socket({ keepAliveInitialDelay: delay });
tcpSocket.setTimeout(delay);
tcpSocket.setKeepAlive(true, delay, delay);
tcpSocket.setKeepAlive({ enable: true, initialDelay: delay });
// @ts-expect-error TS2345: takes Milliseconds
tcpSocket.setTimeout(1000);
// @ts-expect-error TS2769: takes Milliseconds
tcpSocket.setKeepAlive(true, 1000);
net.createServer({ keepAliveInitialDelay: delay }).listen(port, "localhost");
net.connect({ port, localPort: port, timeout: delay, autoSelectFamilyAttemptTimeout: delay });
net.connect({ path: "/tmp/socket", timeout: delay });
// @ts-expect-error TS2769: takes a Port
net.connect({ port: 8080 });
expectTypeOf(new net.SocketAddress({ port }).port).toEqualTypeOf<B.Port>();
udp.bind(port, "0.0.0.0");
udp.bind({ port });
udp.connect(port, "localhost");
udp.connectSync(port);
udp.send("datagram", port, "localhost");
udp.send(Buffer.alloc(eight), 0, 8, port);
// @ts-expect-error TS2769: takes a Port
udp.bind(41234);
// @ts-expect-error TS2769: takes a Port
udp.send("datagram", 41234, "localhost");
// @ts-expect-error TS2345: takes a Port
udp.connectSync(41234);
tls.connect(port, "localhost", { timeout: delay });
tls.createServer({ handshakeTimeout: delay, sessionTimeout: lifetime });
tls.createSecureContext({ sessionTimeout: lifetime });
// @ts-expect-error TS2322: in seconds, not milliseconds
tls.createSecureContext({ sessionTimeout: delay });
// @ts-expect-error TS2769: takes a Port
tls.connect(443, "localhost");
dns.lookupService("127.0.0.1", port, () => {});
expectTypeOf(dnsp.lookupService("127.0.0.1", port)).toEqualTypeOf<Promise<{ hostname: string; service: string }>>();
// @ts-expect-error TS2345: takes a Port
await dnsp.lookupService("127.0.0.1", 22);
new dns.Resolver({ timeout: delay, maxTimeout: delay });
inspector.open(port);
// @ts-expect-error TS2345: takes a Port
inspector.open(9229);
new http.Agent({ timeout: delay, defaultPort: port });
http.request({ timeout: delay, localPort: port });
http.createServer({
	headersTimeout: delay,
	requestTimeout: delay,
	keepAliveTimeout: delay,
	connectionsCheckingInterval: delay,
});
// @ts-expect-error TS2322: takes Milliseconds
http.request({ timeout: 5000 });
clientRequest.setTimeout(delay);
clientRequest.setSocketKeepAlive(true, delay);
res.setTimeout(delay);
declare const incoming: http.IncomingMessage;
incoming.setTimeout(delay);
// @ts-expect-error TS2345: takes Milliseconds
clientRequest.setTimeout(5000);
http2.createServer({ unknownProtocolTimeout: delay });
childProcess.execFile("ls", { timeout: delay });
childProcess.spawn("ls", { timeout: delay });
// @ts-expect-error TS2769: takes Milliseconds
childProcess.spawn("ls", { timeout: 1000 });
fs.rmSync("/tmp/dir", { recursive: true, maxRetries: 3, retryDelay: delay });
fs.watchFile("/tmp/file", { interval: delay }, () => {});
readline.createInterface({ input: process.stdin, crlfDelay: delay, escapeCodeTimeout: delay });
new DatabaseSync(":memory:", { timeout: delay });
new vm.Script("1").runInThisContext({ timeout: delay });
// @ts-expect-error TS2322: takes Milliseconds
new vm.Script("1").runInThisContext({ timeout: 100 });
await timersPromises.scheduler.wait(delay);
// @ts-expect-error TS2345: takes Milliseconds
await timersPromises.scheduler.wait(100);
await postMessageToThread(threadId, "message", delay);
import type * as quic from "node:quic";
const endpointOptions: quic.EndpointOptions = { idleTimeout: lifetime };
expectTypeOf(endpointOptions.idleTimeout).toEqualTypeOf<B.Seconds | undefined>();
declare const sni: Omit<quic.SNIEntry, "port">;
const sniEntry: quic.SNIEntry = { ...sni, port };
expectTypeOf(sniEntry.port).toEqualTypeOf<B.Port | undefined>();
// @ts-expect-error TS2322: takes a Port
sniEntry.port = 443;

// Timer, thread and stream ids, and performance options, the caller passes in.
import { AsyncResource as Resource } from "node:async_hooks";
declare const streamId: B.Http2StreamId;
declare const h2session: http2.Http2Session;
h2session.goaway(0, streamId);
// @ts-expect-error TS2345: takes an Http2StreamId
h2session.goaway(0, 1);
declare const timers: import("node:test").MockTimers;
timers.tick(delay);
timers.setTime(Date.now());
// @ts-expect-error TS2345: takes Milliseconds
timers.tick(1000);
declare const threadId: B.ThreadId;
await postMessageToThread(threadId, "message");
// @ts-expect-error TS2345: takes a ThreadId
await postMessageToThread(1, "message");
new Resource("job", { triggerAsyncId: executionAsyncId() });
const workerOptions: import("node:cluster").WorkerOptions = {};
expectTypeOf(workerOptions.id).toEqualTypeOf<B.ClusterWorkerId | undefined>();
perf.measure("span", { start: perf.now(), duration: delay });
const markOptions: import("node:perf_hooks").PerformanceMarkOptions = { startTime: perf.now() };
expectTypeOf(markOptions.startTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
const measureOptions: import("node:perf_hooks").PerformanceMeasureOptions = { duration: delay };
expectTypeOf(measureOptions.duration).toEqualTypeOf<B.Milliseconds | undefined>();

// Sizes the caller passes in.
import zlibIter from "node:zlib/iter";
declare const size: B.Bytes;
dgram.createSocket({ type: "udp4", recvBufferSize: size, sendBufferSize: size });
udp.setRecvBufferSize(size);
udp.setSendBufferSize(size);
// @ts-expect-error TS2345: takes Bytes
udp.setRecvBufferSize(65536);
fs.createReadStream("/tmp/file", { highWaterMark: size });
declare const handle: fsp.FileHandle;
handle.createReadStream({ highWaterMark: size });
handle.createWriteStream({ highWaterMark: size });
const pullOptions: import("node:fs/promises").PullOptions = { chunkSize: size };
expectTypeOf(pullOptions.chunkSize).toEqualTypeOf<B.Bytes | undefined>();
const writerOptions: import("node:fs/promises").WriterOptions = { chunkSize: size };
expectTypeOf(writerOptions.chunkSize).toEqualTypeOf<B.Bytes | undefined>();
// @ts-expect-error TS2322: takes Bytes
fs.createReadStream("/tmp/file", { highWaterMark: 1024 });
http.request({ maxHeaderSize: size });
http.createServer({ maxHeaderSize: size, highWaterMark: size });
net.createServer({ highWaterMark: size });
h2session.settings({ initialWindowSize: size, maxFrameSize: size, headerTableSize: size, maxHeaderListSize: size });
expectTypeOf(h2session.localSettings.initialWindowSize).toEqualTypeOf<B.Bytes | undefined>();
h2session.setLocalWindowSize(size);
// @ts-expect-error TS2345: takes Bytes
h2session.setLocalWindowSize(65535);
http2.connect("https://localhost", { maxDeflateDynamicTableSize: size });
const udpBuffers: quic.EndpointOptions = { udpReceiveBufferSize: size, udpSendBufferSize: size };
expectTypeOf(udpBuffers.udpSendBufferSize).toEqualTypeOf<B.Bytes | undefined>();
tlsSocket.setMaxSendFragment(size);
zlib.createGzip({ chunkSize: size });
zlib.createBrotliCompress({ chunkSize: size });
zlib.createZstdCompress({ chunkSize: size, pledgedSrcSize: size });
zlib.setMaxZipContentSize(size);
// @ts-expect-error TS2345: takes Bytes
zlib.setMaxZipContentSize(1024);
const iterOptions: zlibIter.ZlibOptions = { chunkSize: size };
expectTypeOf(iterOptions.chunkSize).toEqualTypeOf<B.Bytes | undefined>();
const zipContent: zlib.ZipEntryContentOptions = { maxSize: size };
expectTypeOf(zipContent.maxSize).toEqualTypeOf<B.Bytes | undefined>();
declare const byob: import("node:stream/web").ReadableStreamBYOBRequest;
byob.respond(size);
// @ts-expect-error TS2345: takes Bytes
byob.respond(8);

// Timer delays.
expectTypeOf(setTimeout((_a: string) => {}, waitFor, "a")).toEqualTypeOf<NodeJS.Timeout>();
await new Promise<void>((resolve) => setTimeout(resolve, waitFor));
clearInterval(setInterval(() => {}, waitFor));
// The plain delays are in node-dom, where these globals have the DOM's overloads too.

// Allocation sizes.
expectTypeOf(Buffer.alloc(size, 0)).toEqualTypeOf<Buffer<ArrayBuffer>>();
expectTypeOf(Buffer.allocUnsafe(size)).toEqualTypeOf<Buffer<ArrayBuffer>>();
expectTypeOf(Buffer.allocUnsafeSlow(size)).toEqualTypeOf<Buffer<ArrayBuffer>>();
crypto.randomBytes(size, (_error, _bytes) => {});
// @ts-expect-error TS2345: takes Bytes
Buffer.alloc(8);

// The ids the runtime passes async hooks.
import { createHook } from "node:async_hooks";
createHook({
	init(asyncId, _type, triggerId) {
		expectTypeOf(asyncId).toEqualTypeOf<B.AsyncId>();
		expectTypeOf(triggerId).toEqualTypeOf<B.AsyncId>();
	},
	before: (asyncId) => expectTypeOf(asyncId).toEqualTypeOf<B.AsyncId>(),
	after: (asyncId) => expectTypeOf(asyncId).toEqualTypeOf<B.AsyncId>(),
	promiseResolve: (asyncId) => expectTypeOf(asyncId).toEqualTypeOf<B.AsyncId>(),
	destroy: (asyncId) => expectTypeOf(asyncId).toEqualTypeOf<B.AsyncId>(),
});
// A hook typed with a plain number still fits, as it does upstream.
createHook({ destroy: (_asyncId: number) => {} });
net.connect({
	port,
	onread: {
		buffer: new Uint8Array(16),
		callback: (bytesWritten) => {
			expectTypeOf(bytesWritten).toEqualTypeOf<B.Bytes>();
			return true;
		},
	},
});

// Constructors.
declare const ttyFd: B.FileDescriptor;
expectTypeOf(new tty.ReadStream(ttyFd, { readable: true })).toEqualTypeOf<tty.ReadStream>();
expectTypeOf(new tty.WriteStream(ttyFd)).toEqualTypeOf<tty.WriteStream>();
// @ts-expect-error TS2345: takes a FileDescriptor
new tty.WriteStream(1);
declare const httpServer: http.Server;
httpServer.setTimeout(waitFor, (_socket) => {});
httpServer.setTimeout((_socket) => {});
// @ts-expect-error TS2769: takes Milliseconds
httpServer.setTimeout(1000);

// `unknown` where upstream says `any`, as in the DOM lib copy. undici types Response#json() so itself.
expectTypeOf(localStorage["theme"]).toEqualTypeOf<unknown>();
expectTypeOf(localStorage.getItem("theme")).toEqualTypeOf<string | null>();
declare const fetched: Response;
expectTypeOf(fetched.json()).toEqualTypeOf<Promise<unknown>>();
import { MessageChannel, receiveMessageOnPort, workerData } from "node:worker_threads";
import { once, on, EventEmitter } from "node:events";
import type repl from "node:repl";
import type { WASI } from "node:wasi";
import type { PerformanceMark, PerformanceMeasure, PerformanceNodeEntry } from "node:perf_hooks";
declare const serialized: Buffer;
expectTypeOf(v8.deserialize(serialized)).toEqualTypeOf<unknown>();
expectTypeOf(new v8.Deserializer(serialized).readValue()).toEqualTypeOf<unknown>();
const sandbox = vm.createContext();
expectTypeOf(vm.runInContext("1", sandbox)).toEqualTypeOf<unknown>();
expectTypeOf(vm.runInNewContext("1")).toEqualTypeOf<unknown>();
expectTypeOf(vm.runInThisContext("1")).toEqualTypeOf<unknown>();
const script = new vm.Script("1");
expectTypeOf(script.runInContext(sandbox)).toEqualTypeOf<unknown>();
expectTypeOf(script.runInNewContext()).toEqualTypeOf<unknown>();
expectTypeOf(script.runInThisContext()).toEqualTypeOf<unknown>();
expectTypeOf(receiveMessageOnPort(new MessageChannel().port1)).toEqualTypeOf<{ message: unknown } | undefined>();
expectTypeOf(workerData).toEqualTypeOf<unknown>();
expectTypeOf(AbortSignal.abort().reason).toEqualTypeOf<unknown>();
const emitter = new EventEmitter();
expectTypeOf(once(emitter, "ready")).toEqualTypeOf<Promise<unknown[]>>();
expectTypeOf(on(emitter, "data")).toEqualTypeOf<NodeJS.AsyncIterator<unknown[]>>();
declare const readable: stream.Readable;
expectTypeOf(readable.iterator()).toEqualTypeOf<NodeJS.AsyncIterator<unknown>>();
expectTypeOf(readable.toArray()).toEqualTypeOf<Promise<unknown[]>>();
expectTypeOf(readable.find((chunk) => chunk !== null)).toEqualTypeOf<Promise<unknown>>();
declare const nodeMark: PerformanceMark;
expectTypeOf(nodeMark.detail).toEqualTypeOf<unknown>();
declare const nodeMeasure: PerformanceMeasure;
expectTypeOf(nodeMeasure.detail).toEqualTypeOf<unknown>();
declare const nodeEntry: PerformanceNodeEntry;
expectTypeOf(nodeEntry.detail).toEqualTypeOf<unknown>();
expectTypeOf(perf.toJSON()).toEqualTypeOf<unknown>();
declare const replServer: repl.REPLServer;
expectTypeOf(replServer.last).toEqualTypeOf<unknown>();
expectTypeOf(replServer.lastError).toEqualTypeOf<unknown>();
declare const secure: tls.SecureContext;
expectTypeOf(secure.context).toEqualTypeOf<unknown>();
declare const wasi: WASI;
expectTypeOf(wasi.wasiImport).toEqualTypeOf<NodeJS.Dict<unknown>>();
expectTypeOf(Error.prepareStackTrace(new Error(), [])).toEqualTypeOf<unknown>();
import { createRequire } from "node:module";
// The copies are for ES module code: require() gives unknown, and an import is typed.
expectTypeOf(createRequire(import.meta.url)("./package.json")).toEqualTypeOf<unknown>();
expectTypeOf(require("node:path")).toEqualTypeOf<unknown>();
expectTypeOf(module.require("node:path")).toEqualTypeOf<unknown>();
expectTypeOf(module.exports).toEqualTypeOf<unknown>();
module.exports = {};
// A view of an ArrayBuffer takes its offset and length in bytes, as another view gives them.
declare const bytesView: Uint8Array;
expectTypeOf(Buffer.from(bytesView.buffer, bytesView.byteOffset, bytesView.byteLength)).toEqualTypeOf<
	Buffer<ArrayBufferLike>
>();
expectTypeOf(Buffer.from(bytesView.buffer)).toEqualTypeOf<Buffer<ArrayBufferLike>>();
expectTypeOf(Buffer.from("text")).toEqualTypeOf<Buffer<ArrayBuffer>>();
// @ts-expect-error TS2769: takes Bytes
Buffer.from(bytesView.buffer, 4);

// Sizes, intervals and timestamps the docs give a unit for.
import type * as streamIter from "node:stream/iter";
import { ByteLengthQueuingStrategy as NodeByteStrategy } from "node:stream/web";
import { URL as NodeURL } from "node:url";
expectTypeOf(NodeURL.createObjectURL(new NodeBlob([]))).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(crypto.pseudoRandomBytes(randomSize)).toEqualTypeOf<NonSharedBuffer>();
// @ts-expect-error TS2345: takes Bytes
crypto.pseudoRandomBytes(16);
declare const iterWriter: streamIter.Writer;
expectTypeOf(iterWriter.end()).toEqualTypeOf<Promise<B.Bytes>>();
expectTypeOf(iterWriter.endSync()).toEqualTypeOf<B.Bytes | -1>();
declare const toReadableOptions: streamIter.ToReadableOptions;
expectTypeOf(toReadableOptions.highWaterMark).toEqualTypeOf<B.Bytes | undefined>();
declare const toReadableSyncOptions: streamIter.ToReadableSyncOptions;
expectTypeOf(toReadableSyncOptions.highWaterMark).toEqualTypeOf<B.Bytes | undefined>();
declare const streamOptions: quic.CreateStreamOptions;
expectTypeOf(streamOptions.highWaterMark).toEqualTypeOf<B.Bytes | undefined>();
declare const quicStream: quic.QuicStream;
expectTypeOf(quicStream.highWaterMark).toEqualTypeOf<B.Bytes>();
// the caller's number, Infinity included
expectTypeOf(new NodeByteStrategy({ highWaterMark: Infinity }).highWaterMark).not.toExtend<B.Bytes>();
const cpuProfileOptions: v8.CPUProfileOptions = { sampleInterval: waitFor };
expectTypeOf(cpuProfileOptions.sampleInterval).toEqualTypeOf<B.Milliseconds | undefined>();
// @ts-expect-error TS2322: takes Milliseconds
cpuProfileOptions.sampleInterval = 1;
const heapProfileOptions: v8.HeapProfileOptions = { sampleInterval: eight };
expectTypeOf(heapProfileOptions.sampleInterval).toEqualTypeOf<B.Bytes | undefined>();
declare const consoleCalled: inspector.Runtime.ConsoleAPICalledEventDataType;
expectTypeOf(consoleCalled.timestamp).toEqualTypeOf<B.EpochMilliseconds>();
declare const exceptionThrown: inspector.Runtime.ExceptionThrownEventDataType;
expectTypeOf(exceptionThrown.timestamp).toEqualTypeOf<B.EpochMilliseconds>();
declare const heapNode: inspector.HeapProfiler.SamplingHeapProfileNode;
expectTypeOf(heapNode.selfSize).toEqualTypeOf<B.Bytes>();
declare const samplingInterval: inspector.Profiler.SetSamplingIntervalParameterType;
expectTypeOf(samplingInterval.interval).toEqualTypeOf<B.Microseconds>();
declare const lastSeen: inspector.HeapProfiler.LastSeenObjectIdEventDataType;
// the protocol gives no clock
expectTypeOf(lastSeen.timestamp).not.toExtend<B.EpochMilliseconds>();
