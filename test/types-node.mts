// Property brands: the @types/node copy in packages/node writes them on the types themselves.
import fs from "node:fs";
import fsp from "node:fs/promises";
import crypto from "node:crypto";
import dgram from "node:dgram";
import http2 from "node:http2";
import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import dns from "node:dns";
import tls from "node:tls";
import util from "node:util";
import { performance, type PerformanceEntry, type PerformanceResourceTiming } from "node:perf_hooks";
import type { StatementResultingChanges } from "node:sqlite";
import type * as B from "@branded-types/builtins";

declare const stats: fs.Stats;
stats.size satisfies B.Bytes;
stats.blksize satisfies B.Bytes;
stats.mode satisfies B.FileMode;
stats.uid satisfies B.Uid;
stats.gid satisfies B.Gid;
stats.atimeMs satisfies B.EpochMilliseconds;
stats.mtimeMs satisfies B.EpochMilliseconds;
stats.ctimeMs satisfies B.EpochMilliseconds;
stats.birthtimeMs satisfies B.EpochMilliseconds;
// Stats built by hand, as memfs or a test fake does, need branded values.
// @ts-expect-error TS2322: a plain number is not Bytes
({ ...stats, size: 1 }) satisfies fs.Stats;
// BigIntStats shares StatsBase and stays unbranded.
declare const bigStats: fs.BigIntStats;
// @ts-expect-error
bigStats.size satisfies B.Bytes;

declare const statsFs: fs.StatsFs;
statsFs.bsize satisfies B.Bytes;
statsFs.frsize satisfies B.Bytes;
// @ts-expect-error
statsFs.blocks satisfies B.Bytes;

declare const address: net.AddressInfo;
address.address satisfies B.IPv4 | B.IPv6;
address.port satisfies B.Port;

import.meta.dirname satisfies B.AbsolutePath;
import.meta.filename satisfies B.AbsolutePath;
// @ts-expect-error
import.meta.url satisfies B.AbsolutePath;

performance.timeOrigin satisfies B.EpochMilliseconds;
globalThis.performance.timeOrigin satisfies B.EpochMilliseconds;
declare const entry: PerformanceEntry;
entry.duration satisfies B.Milliseconds;
// A mark's start time is whatever its caller passed.
// @ts-expect-error
entry.startTime satisfies B.PerformanceTimestamp;
performance.eventLoopUtilization().idle satisfies B.Milliseconds;

declare const soa: dns.SoaRecord;
soa.refresh satisfies B.Seconds;
soa.retry satisfies B.Seconds;
soa.expire satisfies B.Seconds;
soa.minttl satisfies B.Seconds;
// @ts-expect-error
soa.serial satisfies B.Seconds;

declare const certificate: tls.PeerCertificate;
certificate.fingerprint satisfies B.ColonHexFingerprint;
certificate.fingerprint256 satisfies B.ColonHexFingerprint;
certificate.fingerprint512 satisfies B.ColonHexFingerprint;

declare const changes: StatementResultingChanges;
changes.lastInsertRowid satisfies B.Integer | bigint;

util.getCallSites()[0]!.lineNumber satisfies B.OneBased;

process.pid satisfies B.Pid;
process.ppid satisfies B.Pid;
process.getuid?.() satisfies B.Uid | undefined;
process.geteuid?.() satisfies B.Uid | undefined;
process.getgid?.() satisfies B.Gid | undefined;
process.getegid?.() satisfies B.Gid | undefined;
process.getgroups?.() satisfies B.Gid[] | undefined;
// @ts-expect-error a pid isn't a port
process.pid satisfies B.Port;
spawn("node").pid satisfies B.Pid | undefined;
spawnSync("node").pid satisfies B.Pid | 0;
// @ts-expect-error a failed spawn's pid is 0
spawnSync("node").pid satisfies B.Pid;
declare const nodeResource: PerformanceResourceTiming;
nodeResource.connectEnd satisfies B.PerformanceTimestamp;
nodeResource.connectStart satisfies B.PerformanceTimestamp;
nodeResource.domainLookupEnd satisfies B.PerformanceTimestamp;
nodeResource.domainLookupStart satisfies B.PerformanceTimestamp;
nodeResource.fetchStart satisfies B.PerformanceTimestamp;
nodeResource.redirectEnd satisfies B.PerformanceTimestamp;
nodeResource.redirectStart satisfies B.PerformanceTimestamp;
nodeResource.requestStart satisfies B.PerformanceTimestamp;
nodeResource.responseStart satisfies B.PerformanceTimestamp;
nodeResource.secureConnectionStart satisfies B.PerformanceTimestamp;
nodeResource.responseEnd satisfies B.PerformanceTimestamp;
nodeResource.workerStart satisfies B.PerformanceTimestamp;
// @ts-expect-error a status code isn't a timestamp
nodeResource.responseStatus satisfies B.PerformanceTimestamp;
declare const x509: crypto.X509Certificate;
x509.fingerprint satisfies B.ColonHexFingerprint;
x509.fingerprint256 satisfies B.ColonHexFingerprint;
x509.fingerprint512 satisfies B.ColonHexFingerprint;
crypto.createSecretKey(Buffer.alloc(32)).symmetricKeySize satisfies B.Bytes | undefined;
declare const socket: net.Socket;
socket.bytesRead satisfies B.Bytes;
socket.remotePort satisfies B.Port | undefined;
socket.timeout satisfies B.Milliseconds | undefined;
// @ts-expect-error undefined until setTimeout()
socket.timeout satisfies B.Milliseconds;
socket.remoteAddress satisfies B.IPv4 | B.IPv6 | undefined;
socket.localAddress satisfies B.IPv4 | B.IPv6 | undefined;
socket.localPort satisfies B.Port | undefined;
new net.SocketAddress({ address: "127.0.0.1", port: 80 }).port satisfies B.Port;
declare const rinfo: dgram.RemoteInfo;
rinfo.size satisfies B.Bytes;
rinfo.port satisfies B.Port;
declare const srv: dns.SrvRecord;
srv.port satisfies B.Port;
declare const readStream: fs.ReadStream;
readStream.bytesRead satisfies B.Bytes;
declare const handle: fsp.FileHandle;
handle.fd satisfies B.FileDescriptor;
declare const session: http2.Http2Session;
session.localSettings.initialWindowSize satisfies B.Bytes | undefined;
session.remoteSettings.maxFrameSize satisfies B.Bytes | undefined;
session.state.effectiveLocalWindowSize satisfies B.Bytes | undefined;
session.state.effectiveRecvDataLength satisfies B.Bytes | undefined;
session.state.localWindowSize satisfies B.Bytes | undefined;
session.state.remoteWindowSize satisfies B.Bytes | undefined;
session.state.deflateDynamicTableSize satisfies B.Bytes | undefined;
session.state.inflateDynamicTableSize satisfies B.Bytes | undefined;
performance.nodeTiming.nodeStart satisfies B.PerformanceTimestamp;
performance.nodeTiming.v8Start satisfies B.PerformanceTimestamp;
performance.nodeTiming.environment satisfies B.PerformanceTimestamp;
performance.nodeTiming.bootstrapComplete satisfies B.PerformanceTimestamp;
performance.nodeTiming.idleTime satisfies B.Milliseconds;
new Blob(["a"]).size satisfies B.Bytes;
new URL("https://a").origin satisfies B.Origin | "null";
new Event("a").timeStamp satisfies B.PerformanceTimestamp;
// @ts-expect-error a reading of the performance clock, not of the wall clock
new Event("a").timeStamp satisfies B.EpochMilliseconds;
