// Property brands: the @types/node copy in packages-generated/node writes them on the types themselves.
import fs from "node:fs";
import fsp from "node:fs/promises";
import crypto from "node:crypto";
import dgram from "node:dgram";
import http, { maxHeaderSize } from "node:http";
import http2 from "node:http2";
import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import dns from "node:dns";
import tls from "node:tls";
import util from "node:util";
import {
	createHistogram,
	monitorEventLoopDelay,
	performance,
	type PerformanceEntry,
	type PerformanceResourceTiming,
} from "node:perf_hooks";
import type cluster from "node:cluster";
import { EventEmitterAsyncResource } from "node:events";
import type { QuicSession } from "node:quic";
import type { Broadcast, Share, SyncShare } from "node:stream/iter";
import type { EventData, SuiteContext, TestContext } from "node:test";
import type { RealFSProvider } from "node:vfs";
import { threadId, type Worker } from "node:worker_threads";
import type { ZipEntry } from "node:zlib";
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
// BigIntStats brands its nanosecond timestamps: no other brand is a bigint, so the rest stays plain.
declare const bigStats: fs.BigIntStats;
bigStats.atimeNs satisfies B.EpochNanoseconds;
bigStats.mtimeNs satisfies B.EpochNanoseconds;
bigStats.ctimeNs satisfies B.EpochNanoseconds;
bigStats.birthtimeNs satisfies B.EpochNanoseconds;
fs.statSync(".", { bigint: true }).mtimeNs satisfies B.EpochNanoseconds;
// @ts-expect-error
bigStats.size satisfies B.Bytes;
// @ts-expect-error an instant, not a duration
bigStats.mtimeNs satisfies B.BigIntNanoseconds;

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
nodeResource.transferSize satisfies B.Bytes;
nodeResource.encodedBodySize satisfies B.Bytes;
nodeResource.decodedBodySize satisfies B.Bytes;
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
declare const utf8Stream: fs.Utf8Stream;
utf8Stream.fd satisfies B.FileDescriptor | -1;
// @ts-expect-error -1 until an asynchronous stream has opened its file
utf8Stream.fd satisfies B.FileDescriptor;
declare const session: http2.Http2Session;
session.localSettings.initialWindowSize satisfies B.Bytes | undefined;
session.remoteSettings.maxFrameSize satisfies B.Bytes | undefined;
session.state.effectiveLocalWindowSize satisfies B.Bytes | undefined;
session.state.effectiveRecvDataLength satisfies B.Bytes | undefined;
session.state.localWindowSize satisfies B.Bytes | undefined;
session.state.remoteWindowSize satisfies B.Bytes | undefined;
session.state.deflateDynamicTableSize satisfies B.Bytes | undefined;
session.state.inflateDynamicTableSize satisfies B.Bytes | undefined;
session.state.nextStreamID satisfies B.Http2StreamId | undefined;
session.state.lastProcStreamID satisfies B.Http2StreamId | undefined;
// @ts-expect-error a count of frames
session.state.outboundQueueSize satisfies B.Http2StreamId | undefined;
declare const http2Stream: http2.Http2Stream;
http2Stream.id satisfies B.Http2StreamId | undefined;
// @ts-expect-error undefined until the stream has its identifier
http2Stream.id satisfies B.Http2StreamId;
performance.nodeTiming.nodeStart satisfies B.PerformanceTimestamp;
performance.nodeTiming.v8Start satisfies B.PerformanceTimestamp;
performance.nodeTiming.environment satisfies B.PerformanceTimestamp;
performance.nodeTiming.bootstrapComplete satisfies B.PerformanceTimestamp;
performance.nodeTiming.idleTime satisfies B.Milliseconds;
performance.nodeTiming.loopStart satisfies B.PerformanceTimestamp | -1;
performance.nodeTiming.loopExit satisfies B.PerformanceTimestamp | -1;
// @ts-expect-error -1 until the event loop has started
performance.nodeTiming.loopStart satisfies B.PerformanceTimestamp;
performance.nodeTiming.uvMetricsInfo.loopCount satisfies B.Integer;
performance.nodeTiming.uvMetricsInfo.events satisfies B.Integer;
performance.nodeTiming.uvMetricsInfo.eventsWaiting satisfies B.Integer;
createHistogram().count satisfies B.Integer;
monitorEventLoopDelay().count satisfies B.Integer;
// @ts-expect-error a bigint has no Integer brand
createHistogram().countBigInt satisfies B.Integer;
new Blob(["a"]).size satisfies B.Bytes;
new URL("https://a").origin satisfies B.Origin | "null";
new Event("a").timeStamp satisfies B.PerformanceTimestamp;
// @ts-expect-error a reading of the performance clock, not of the wall clock
new Event("a").timeStamp satisfies B.EpochMilliseconds;

declare const dropped: net.DropArgument;
dropped.localAddress satisfies B.IPv4 | B.IPv6 | undefined;
dropped.remoteAddress satisfies B.IPv4 | B.IPv6 | undefined;
dropped.localPort satisfies B.Port | undefined;
dropped.remotePort satisfies B.Port | undefined;
// @ts-expect-error "IPv4" or "IPv6", not an address
dropped.remoteFamily satisfies B.IPv4 | B.IPv6 | undefined;

declare const zipEntry: ZipEntry;
zipEntry.size satisfies B.Bytes;
zipEntry.compressedSize satisfies B.Bytes;
zipEntry.mode satisfies B.FileMode;
// @ts-expect-error a checksum
zipEntry.crc32 satisfies B.Bytes;
declare const quicSession: QuicSession;
quicSession.maxDatagramSize satisfies B.Bytes;
declare const realProvider: RealFSProvider;
realProvider.rootPath satisfies B.AbsolutePath;
declare const broadcast: Broadcast;
declare const share: Share;
declare const syncShare: SyncShare;
broadcast.consumerCount satisfies B.Integer;
share.consumerCount satisfies B.Integer;
syncShare.consumerCount satisfies B.Integer;

const emitterResource = new EventEmitterAsyncResource({ name: "a" });
emitterResource.asyncId satisfies B.AsyncId;
emitterResource.triggerAsyncId satisfies B.AsyncId;
process.release.sourceUrl satisfies B.AbsoluteUrl | undefined;
process.release.headersUrl satisfies B.AbsoluteUrl | undefined;
process.release.libUrl satisfies B.AbsoluteUrl | undefined;
// @ts-expect-error
process.release.name satisfies B.AbsoluteUrl;

declare const testContext: TestContext;
declare const suiteContext: SuiteContext;
testContext.filePath satisfies B.AbsolutePath | undefined;
suiteContext.filePath satisfies B.AbsolutePath | undefined;
// @ts-expect-error the caller's string
testContext.name satisfies B.AbsolutePath;
declare const testStart: EventData.TestStart;
testStart.line satisfies B.OneBased | undefined;
testStart.column satisfies B.OneBased | undefined;
// @ts-expect-error
testStart.nesting satisfies B.OneBased;
testStart.testId satisfies B.TestId;
testStart.parentId satisfies B.TestId | undefined;
// @ts-expect-error undefined for a top-level test
testStart.parentId satisfies B.TestId;
declare const testEvents:
	| EventData.TestComplete
	| EventData.TestDequeue
	| EventData.TestEnqueue
	| EventData.TestFail
	| EventData.TestLog
	| EventData.TestPass;
testEvents.testId satisfies B.TestId;
testEvents.parentId satisfies B.TestId | undefined;
// @ts-expect-error the pool's slot for the test file, not a test's id
testContext.workerId satisfies B.TestId | undefined;
declare const testPlan: EventData.TestPlan;
testPlan.count satisfies B.Integer;
testPlan.line satisfies B.OneBased | undefined;
declare const testSummary: EventData.TestSummary;
testSummary.duration_ms satisfies B.Milliseconds;
testSummary.file satisfies B.AbsolutePath | undefined;
// @ts-expect-error undefined for a whole run's summary
testSummary.file satisfies B.AbsolutePath;
testSummary.counts.tests satisfies B.SafeInteger;
testSummary.counts.topLevel satisfies B.SafeInteger;
testStart.file satisfies B.AbsolutePath | undefined;
testStart.entryFile satisfies B.AbsolutePath | undefined;
declare const testOutput: EventData.TestStdout | EventData.TestStderr;
// @ts-expect-error the file as the runner was given it, which can be relative
testOutput.file satisfies B.AbsolutePath;
declare const testDone: EventData.TestComplete | EventData.TestFail | EventData.TestPass;
testDone.details.duration_ms satisfies B.Milliseconds;
declare const testPass: EventData.TestPass;
testPass.details.passed_on_attempt satisfies number | undefined;
// @ts-expect-error a count of attempts
testPass.details.passed_on_attempt satisfies B.SafeInteger | undefined;
declare const testFail: EventData.TestFail;
testFail.details.error satisfies EventData.Error;
declare const testCoverage: EventData.TestCoverage;
const { files: coveredFiles, totals: coverageTotals } = testCoverage.summary;
testCoverage.summary.workingDirectory satisfies B.AbsolutePath;
coverageTotals.totalLineCount satisfies B.SafeInteger;
coverageTotals.coveredFunctionCount satisfies B.SafeInteger;
// @ts-expect-error a percentage
coverageTotals.coveredLinePercent satisfies B.SafeInteger;
coveredFiles[0]?.path satisfies B.AbsolutePath | undefined;
coveredFiles[0]?.coveredBranchCount satisfies B.SafeInteger | undefined;
coveredFiles[0]?.lines[0]?.line satisfies B.OneBased | undefined;
coveredFiles[0]?.branches[0]?.count satisfies B.SafeInteger | undefined;
coveredFiles[0]?.functions[0]?.line satisfies B.OneBased | undefined;
// @ts-expect-error the caller's threshold, a percentage
testCoverage.summary.thresholds.line satisfies B.OneBased;

maxHeaderSize satisfies B.Bytes;
http.maxHeaderSize satisfies B.Bytes;

navigator.language satisfies B.LanguageTag;
navigator.languages satisfies readonly B.LanguageTag[];
// @ts-expect-error
navigator.platform satisfies B.LanguageTag;

threadId satisfies B.ThreadId;
declare const thread: Worker;
thread.threadId satisfies B.ThreadId | -1;
// @ts-expect-error -1 once the thread has exited
thread.threadId satisfies B.ThreadId;
// @ts-expect-error a thread's id isn't a process's
threadId satisfies B.Pid;
declare const clusterWorker: cluster.Worker;
clusterWorker.id satisfies B.ClusterWorkerId;
// @ts-expect-error
clusterWorker.id satisfies B.ThreadId;
clusterWorker.process.pid satisfies B.Pid | undefined;
