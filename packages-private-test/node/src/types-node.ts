// Property brands: the @types/node copy in packages-public-generated/node writes them on the types themselves.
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
	type ConnectionTimingInfo,
	type FetchTimingInfo,
	type PerformanceEntry,
	type PerformanceResourceTiming,
} from "node:perf_hooks";
import type cluster from "node:cluster";
import { EventEmitterAsyncResource } from "node:events";
import type { QuicSession } from "node:quic";
import type { Broadcast, Share, SyncShare } from "node:stream/iter";
import type { EventData, SuiteContext, TestContext, TestShard } from "node:test";
import type { RealFSProvider } from "node:vfs";
import { threadId, type Worker } from "node:worker_threads";
import type { ZipEntry, ZipEntryCreateOptions } from "node:zlib";
import type { Console, Debugger, Network, Profiler, Runtime } from "node:inspector";
import type { ResolveFnOutput, ResolveHookContext } from "node:module";
import type { UnderlyingByteSource, UnderlyingSource } from "node:stream/web";
import type { StatementResultingChanges } from "node:sqlite";
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const stats: fs.Stats;
expectTypeOf(stats.size).toEqualTypeOf<B.Bytes>();
expectTypeOf(stats.blksize).toEqualTypeOf<B.Bytes>();
expectTypeOf(stats.mode).toEqualTypeOf<B.FileMode>();
expectTypeOf(stats.uid).toEqualTypeOf<B.Uid>();
expectTypeOf(stats.gid).toEqualTypeOf<B.Gid>();
expectTypeOf(stats.atimeMs).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(stats.mtimeMs).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(stats.ctimeMs).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(stats.birthtimeMs).toEqualTypeOf<B.EpochMilliseconds>();
// Stats built by hand, as memfs or a test fake does, need branded values.
// a plain number is not Bytes
expectTypeOf({ ...stats, size: 1 }).not.toExtend<fs.Stats>();
// BigIntStats brands its nanosecond timestamps: no other brand is a bigint, so the rest stays plain.
declare const bigStats: fs.BigIntStats;
expectTypeOf(bigStats.atimeNs).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(bigStats.mtimeNs).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(bigStats.ctimeNs).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(bigStats.birthtimeNs).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(fs.statSync(".", { bigint: true }).mtimeNs).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(bigStats.size).not.toExtend<B.Bytes>();
// an instant, not a duration
expectTypeOf(bigStats.mtimeNs).not.toExtend<B.BigIntNanoseconds>();

declare const statsFs: fs.StatsFs;
expectTypeOf(statsFs.bsize).toEqualTypeOf<B.Bytes>();
expectTypeOf(statsFs.frsize).toEqualTypeOf<B.Bytes>();
expectTypeOf(statsFs.blocks).not.toExtend<B.Bytes>();

declare const address: net.AddressInfo;
expectTypeOf(address.address).toEqualTypeOf<B.IPv4 | B.IPv6>();
expectTypeOf(address.port).toEqualTypeOf<B.Port>();

expectTypeOf(import.meta.dirname).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(import.meta.filename).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(import.meta.url).not.toExtend<B.AbsolutePath>();

expectTypeOf(performance.timeOrigin).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(globalThis.performance.timeOrigin).toEqualTypeOf<B.EpochMilliseconds>();
declare const entry: PerformanceEntry;
expectTypeOf(entry.duration).toEqualTypeOf<B.Milliseconds>();
// A mark's start time is whatever its caller passed.
expectTypeOf(entry.startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(performance.eventLoopUtilization().idle).toEqualTypeOf<B.Milliseconds>();

declare const soa: dns.SoaRecord;
expectTypeOf(soa.refresh).toEqualTypeOf<B.Seconds>();
expectTypeOf(soa.retry).toEqualTypeOf<B.Seconds>();
expectTypeOf(soa.expire).toEqualTypeOf<B.Seconds>();
expectTypeOf(soa.minttl).toEqualTypeOf<B.Seconds>();
expectTypeOf(soa.serial).not.toExtend<B.Seconds>();

declare const certificate: tls.PeerCertificate;
expectTypeOf(certificate.fingerprint).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(certificate.fingerprint256).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(certificate.fingerprint512).toEqualTypeOf<B.ColonHexFingerprint>();

declare const changes: StatementResultingChanges;
expectTypeOf(changes.lastInsertRowid).toEqualTypeOf<B.Integer | bigint>();

expectTypeOf(util.getCallSites()[0]!.lineNumber).toEqualTypeOf<B.OneBased>();

expectTypeOf(process.pid).toEqualTypeOf<B.Pid>();
expectTypeOf(process.ppid).toEqualTypeOf<B.Pid>();
expectTypeOf(process.getuid?.()).toEqualTypeOf<B.Uid | undefined>();
expectTypeOf(process.geteuid?.()).toEqualTypeOf<B.Uid | undefined>();
expectTypeOf(process.getgid?.()).toEqualTypeOf<B.Gid | undefined>();
expectTypeOf(process.getegid?.()).toEqualTypeOf<B.Gid | undefined>();
expectTypeOf(process.getgroups?.()).toEqualTypeOf<B.Gid[] | undefined>();
expectTypeOf(process.debugPort).toEqualTypeOf<B.Port>();
expectTypeOf(process.execPath).toEqualTypeOf<B.AbsolutePath>();
// @ts-expect-error TS2322: takes a Port
process.debugPort = 9229;
// a pid isn't a port
expectTypeOf(process.pid).not.toExtend<B.Port>();
expectTypeOf(spawn("node").pid).toEqualTypeOf<B.Pid | undefined>();
expectTypeOf(spawnSync("node").pid).toEqualTypeOf<B.Pid | 0>();
// a failed spawn's pid is 0
expectTypeOf(spawnSync("node").pid).not.toExtend<B.Pid>();
declare const nodeResource: PerformanceResourceTiming;
expectTypeOf(nodeResource.connectEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.connectStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.domainLookupEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.domainLookupStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.fetchStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.redirectEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.redirectStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.requestStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.responseStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.secureConnectionStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.responseEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.workerStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(nodeResource.transferSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(nodeResource.encodedBodySize).toEqualTypeOf<B.Bytes>();
expectTypeOf(nodeResource.decodedBodySize).toEqualTypeOf<B.Bytes>();
// a status code isn't a timestamp
expectTypeOf(nodeResource.responseStatus).not.toExtend<B.PerformanceTimestamp>();
declare const x509: crypto.X509Certificate;
expectTypeOf(x509.fingerprint).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(x509.fingerprint256).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(x509.fingerprint512).toEqualTypeOf<B.ColonHexFingerprint>();
expectTypeOf(crypto.createSecretKey(new Uint8Array(32)).symmetricKeySize).toEqualTypeOf<B.Bytes | undefined>();
declare const socket: net.Socket;
expectTypeOf(socket.bytesRead).toEqualTypeOf<B.Bytes>();
expectTypeOf(socket.remotePort).toEqualTypeOf<B.Port | undefined>();
expectTypeOf(socket.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
// undefined until setTimeout()
expectTypeOf(socket.timeout).not.toExtend<B.Milliseconds>();
expectTypeOf(socket.remoteAddress).toEqualTypeOf<B.IPv4 | B.IPv6 | undefined>();
expectTypeOf(socket.localAddress).toEqualTypeOf<B.IPv4 | B.IPv6 | undefined>();
expectTypeOf(socket.localPort).toEqualTypeOf<B.Port | undefined>();
expectTypeOf(new net.SocketAddress({ address: "127.0.0.1" }).port).toEqualTypeOf<B.Port>();
declare const rinfo: dgram.RemoteInfo;
expectTypeOf(rinfo.size).toEqualTypeOf<B.Bytes>();
expectTypeOf(rinfo.port).toEqualTypeOf<B.Port>();
declare const srv: dns.SrvRecord;
expectTypeOf(srv.port).toEqualTypeOf<B.Port>();
declare const readStream: fs.ReadStream;
expectTypeOf(readStream.bytesRead).toEqualTypeOf<B.Bytes>();
declare const handle: fsp.FileHandle;
expectTypeOf(handle.fd).toEqualTypeOf<B.FileDescriptor>();
declare const utf8Stream: fs.Utf8Stream;
expectTypeOf(utf8Stream.fd).toEqualTypeOf<B.FileDescriptor | -1>();
// -1 until an asynchronous stream has opened its file
expectTypeOf(utf8Stream.fd).not.toExtend<B.FileDescriptor>();
declare const session: http2.Http2Session;
expectTypeOf(session.localSettings.initialWindowSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.remoteSettings.maxFrameSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.effectiveLocalWindowSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.effectiveRecvDataLength).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.localWindowSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.remoteWindowSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.deflateDynamicTableSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.inflateDynamicTableSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(session.state.nextStreamID).toEqualTypeOf<B.Http2StreamId | undefined>();
expectTypeOf(session.state.lastProcStreamID).toEqualTypeOf<B.Http2StreamId | undefined>();
// a count of frames
expectTypeOf(session.state.outboundQueueSize).not.toExtend<B.Http2StreamId | undefined>();
declare const http2Stream: http2.Http2Stream;
expectTypeOf(http2Stream.id).toEqualTypeOf<B.Http2StreamId | undefined>();
// undefined until the stream has its identifier
expectTypeOf(http2Stream.id).not.toExtend<B.Http2StreamId>();
expectTypeOf(performance.nodeTiming.nodeStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.nodeTiming.v8Start).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.nodeTiming.environment).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.nodeTiming.bootstrapComplete).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.nodeTiming.idleTime).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(performance.nodeTiming.loopStart).toEqualTypeOf<B.PerformanceTimestamp | -1>();
expectTypeOf(performance.nodeTiming.loopExit).toEqualTypeOf<B.PerformanceTimestamp | -1>();
// -1 until the event loop has started
expectTypeOf(performance.nodeTiming.loopStart).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(performance.nodeTiming.uvMetricsInfo.loopCount).toEqualTypeOf<B.Integer>();
expectTypeOf(performance.nodeTiming.uvMetricsInfo.events).toEqualTypeOf<B.Integer>();
expectTypeOf(performance.nodeTiming.uvMetricsInfo.eventsWaiting).toEqualTypeOf<B.Integer>();
expectTypeOf(createHistogram().count).toEqualTypeOf<B.Integer>();
expectTypeOf(monitorEventLoopDelay().count).toEqualTypeOf<B.Integer>();
// a bigint has no Integer brand
expectTypeOf(createHistogram().countBigInt).not.toExtend<B.Integer>();
expectTypeOf(new Blob(["a"]).size).toEqualTypeOf<B.Bytes>();
expectTypeOf(new URL("https://a").origin).toEqualTypeOf<B.Origin | "null">();
expectTypeOf(new Event("a").timeStamp).toEqualTypeOf<B.PerformanceTimestamp>();
// a reading of the performance clock, not of the wall clock
expectTypeOf(new Event("a").timeStamp).not.toExtend<B.EpochMilliseconds>();

declare const dropped: net.DropArgument;
expectTypeOf(dropped.localAddress).toEqualTypeOf<B.IPv4 | B.IPv6 | undefined>();
expectTypeOf(dropped.remoteAddress).toEqualTypeOf<B.IPv4 | B.IPv6 | undefined>();
expectTypeOf(dropped.localPort).toEqualTypeOf<B.Port | undefined>();
expectTypeOf(dropped.remotePort).toEqualTypeOf<B.Port | undefined>();
// "IPv4" or "IPv6", not an address
expectTypeOf(dropped.remoteFamily).not.toExtend<B.IPv4 | B.IPv6 | undefined>();

declare const zipEntry: ZipEntry;
expectTypeOf(zipEntry.size).toEqualTypeOf<B.Bytes>();
expectTypeOf(zipEntry.compressedSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(zipEntry.mode).toEqualTypeOf<B.FileMode>();
// a checksum
expectTypeOf(zipEntry.crc32).not.toExtend<B.Bytes>();
declare const quicSession: QuicSession;
expectTypeOf(quicSession.maxDatagramSize).toEqualTypeOf<B.Bytes>();
declare const realProvider: RealFSProvider;
expectTypeOf(realProvider.rootPath).toEqualTypeOf<B.AbsolutePath>();
declare const broadcast: Broadcast;
declare const share: Share;
declare const syncShare: SyncShare;
expectTypeOf(broadcast.consumerCount).toEqualTypeOf<B.Integer>();
expectTypeOf(share.consumerCount).toEqualTypeOf<B.Integer>();
expectTypeOf(syncShare.consumerCount).toEqualTypeOf<B.Integer>();

const emitterResource = new EventEmitterAsyncResource({ name: "a" });
expectTypeOf(emitterResource.asyncId).toEqualTypeOf<B.AsyncId>();
expectTypeOf(emitterResource.triggerAsyncId).toEqualTypeOf<B.AsyncId>();
expectTypeOf(process.release.sourceUrl).toEqualTypeOf<B.AbsoluteUrl | undefined>();
expectTypeOf(process.release.headersUrl).toEqualTypeOf<B.AbsoluteUrl | undefined>();
expectTypeOf(process.release.libUrl).toEqualTypeOf<B.AbsoluteUrl | undefined>();
expectTypeOf(process.release.name).not.toExtend<B.AbsoluteUrl>();

declare const testContext: TestContext;
declare const suiteContext: SuiteContext;
expectTypeOf(testContext.filePath).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(suiteContext.filePath).toEqualTypeOf<B.AbsolutePath | undefined>();
// the caller's string
expectTypeOf(testContext.name).not.toExtend<B.AbsolutePath>();
declare const testStart: EventData.TestStart;
expectTypeOf(testStart.line).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(testStart.column).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(testStart.nesting).not.toExtend<B.OneBased>();
expectTypeOf(testStart.testId).toEqualTypeOf<B.TestId>();
expectTypeOf(testStart.parentId).toEqualTypeOf<B.TestId | undefined>();
// undefined for a top-level test
expectTypeOf(testStart.parentId).not.toExtend<B.TestId>();
declare const testEvents:
	| EventData.TestComplete
	| EventData.TestDequeue
	| EventData.TestEnqueue
	| EventData.TestFail
	| EventData.TestLog
	| EventData.TestPass;
expectTypeOf(testEvents.testId).toEqualTypeOf<B.TestId>();
expectTypeOf(testEvents.parentId).toEqualTypeOf<B.TestId | undefined>();
// the pool's slot for the test file, not a test's id
expectTypeOf(testContext.workerId).not.toExtend<B.TestId | undefined>();
declare const testPlan: EventData.TestPlan;
expectTypeOf(testPlan.count).toEqualTypeOf<B.Integer>();
expectTypeOf(testPlan.line).toEqualTypeOf<B.OneBased | undefined>();
declare const testSummary: EventData.TestSummary;
expectTypeOf(testSummary.duration_ms).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(testSummary.file).toEqualTypeOf<B.AbsolutePath | undefined>();
// undefined for a whole run's summary
expectTypeOf(testSummary.file).not.toExtend<B.AbsolutePath>();
expectTypeOf(testSummary.counts.tests).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(testSummary.counts.topLevel).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(testStart.file).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(testStart.entryFile).toEqualTypeOf<B.AbsolutePath | undefined>();
declare const testOutput: EventData.TestStdout | EventData.TestStderr;
// the file as the runner was given it, which can be relative
expectTypeOf(testOutput.file).not.toExtend<B.AbsolutePath>();
declare const testDone: EventData.TestComplete | EventData.TestFail | EventData.TestPass;
expectTypeOf(testDone.details.duration_ms).toEqualTypeOf<B.Milliseconds>();
declare const testPass: EventData.TestPass;
expectTypeOf(testPass.details.passed_on_attempt).toEqualTypeOf<number | undefined>();
// a count of attempts
expectTypeOf(testPass.details.passed_on_attempt).not.toExtend<B.SafeInteger | undefined>();
declare const testFail: EventData.TestFail;
expectTypeOf(testFail.details.error).toEqualTypeOf<EventData.Error>();
declare const testCoverage: EventData.TestCoverage;
const { files: coveredFiles, totals: coverageTotals } = testCoverage.summary;
expectTypeOf(testCoverage.summary.workingDirectory).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(coverageTotals.totalLineCount).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(coverageTotals.coveredFunctionCount).toEqualTypeOf<B.SafeInteger>();
// a percentage
expectTypeOf(coverageTotals.coveredLinePercent).not.toExtend<B.SafeInteger>();
expectTypeOf(coveredFiles[0]?.path).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(coveredFiles[0]?.coveredBranchCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(coveredFiles[0]?.lines[0]?.line).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(coveredFiles[0]?.branches[0]?.count).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(coveredFiles[0]?.functions[0]?.line).toEqualTypeOf<B.OneBased | undefined>();
// the caller's threshold, a percentage
expectTypeOf(testCoverage.summary.thresholds.line).not.toExtend<B.OneBased>();

expectTypeOf(maxHeaderSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(http.maxHeaderSize).toEqualTypeOf<B.Bytes>();

expectTypeOf(navigator.language).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(navigator.languages).toEqualTypeOf<readonly B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(navigator.platform).not.toExtend<B.UnicodeCanonicalizedLocaleIdentifier>();

expectTypeOf(threadId).toEqualTypeOf<B.ThreadId>();
declare const thread: Worker;
expectTypeOf(thread.threadId).toEqualTypeOf<B.ThreadId | -1>();
// -1 once the thread has exited
expectTypeOf(thread.threadId).not.toExtend<B.ThreadId>();
// a thread's id isn't a process's
expectTypeOf(threadId).not.toExtend<B.Pid>();
declare const clusterWorker: cluster.Worker;
expectTypeOf(clusterWorker.id).toEqualTypeOf<B.ClusterWorkerId>();
expectTypeOf(clusterWorker.id).not.toExtend<B.ThreadId>();
expectTypeOf(clusterWorker.process.pid).toEqualTypeOf<B.Pid | undefined>();

declare const server: http.Server;
expectTypeOf(server.timeout).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(server.headersTimeout).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(server.keepAliveTimeout).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(server.requestTimeout).toEqualTypeOf<B.Milliseconds>();
// @ts-expect-error TS2322: takes Milliseconds
server.keepAliveTimeout = 5000;
expectTypeOf(Buffer.poolSize).toEqualTypeOf<B.Bytes>();

declare const resolveContext: ResolveHookContext;
expectTypeOf(resolveContext.parentURL).toEqualTypeOf<B.AbsoluteUrl | undefined>();
declare const resolved: ResolveFnOutput;
expectTypeOf(resolved.url).toEqualTypeOf<B.AbsoluteUrl>();

declare const byteSource: UnderlyingByteSource;
expectTypeOf(byteSource.autoAllocateChunkSize).toEqualTypeOf<B.Bytes | undefined>();
declare const source: UnderlyingSource;
expectTypeOf(source.autoAllocateChunkSize).toEqualTypeOf<B.Bytes | undefined>();

declare const zipOptions: ZipEntryCreateOptions;
expectTypeOf(zipOptions.mode).toEqualTypeOf<B.FileMode | undefined>();

declare const shard: TestShard;
expectTypeOf(shard.index).toEqualTypeOf<B.OneBased>();
// the shard count isn't an index
expectTypeOf(shard.total).not.toExtend<B.OneBased>();

// The inspector protocol counts script lines and columns from 0, a console message's and a profile tick's from 1.
declare const callFrame: Runtime.CallFrame;
expectTypeOf(callFrame.lineNumber).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(callFrame.columnNumber).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(callFrame.lineNumber).not.toExtend<B.OneBased>();
declare const exceptionDetails: Runtime.ExceptionDetails;
expectTypeOf(exceptionDetails.lineNumber).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(exceptionDetails.columnNumber).toEqualTypeOf<B.ZeroBased>();
declare const location: Debugger.Location;
expectTypeOf(location.lineNumber).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(location.columnNumber).toEqualTypeOf<B.ZeroBased | undefined>();
declare const breakLocation: Debugger.BreakLocation;
expectTypeOf(breakLocation.lineNumber).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(breakLocation.columnNumber).toEqualTypeOf<B.ZeroBased | undefined>();
declare const initiator: Network.Initiator;
expectTypeOf(initiator.lineNumber).toEqualTypeOf<B.ZeroBased | undefined>();
expectTypeOf(initiator.columnNumber).toEqualTypeOf<B.ZeroBased | undefined>();
declare const scriptParsed: Debugger.ScriptParsedEventDataType;
expectTypeOf(scriptParsed.startLine).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(scriptParsed.startColumn).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(scriptParsed.endLine).toEqualTypeOf<B.ZeroBased>();
// the last line's length
expectTypeOf(scriptParsed.endColumn).toEqualTypeOf<number>();
declare const scriptFailed: Debugger.ScriptFailedToParseEventDataType;
expectTypeOf(scriptFailed.startLine).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(scriptFailed.endLine).toEqualTypeOf<B.ZeroBased>();
declare const consoleMessage: Console.ConsoleMessage;
expectTypeOf(consoleMessage.line).toEqualTypeOf<B.OneBased | undefined>();
expectTypeOf(consoleMessage.column).toEqualTypeOf<B.OneBased | undefined>();
declare const tick: Profiler.PositionTickInfo;
expectTypeOf(tick.line).toEqualTypeOf<B.OneBased>();
expectTypeOf(tick.line).not.toExtend<B.ZeroBased>();

// What performance.markResourceTiming() copies into the PerformanceResourceTiming it returns.
declare const fetchTiming: FetchTimingInfo;
expectTypeOf(fetchTiming.startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.redirectStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.redirectEndTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.postRedirectStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.finalServiceWorkerStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.finalNetworkRequestStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.finalNetworkResponseStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.endTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(fetchTiming.encodedBodySize).toEqualTypeOf<B.Bytes>();
expectTypeOf(fetchTiming.decodedBodySize).toEqualTypeOf<B.Bytes>();
declare const connectionTiming: ConnectionTimingInfo;
expectTypeOf(connectionTiming.domainLookupStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(connectionTiming.domainLookupEndTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(connectionTiming.connectionStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(connectionTiming.connectionEndTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(connectionTiming.secureConnectionStartTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(connectionTiming.ALPNNegotiatedProtocol).toEqualTypeOf<string>();
performance.markResourceTiming(
	// @ts-expect-error TS2322: takes PerformanceTimestamps
	{ ...fetchTiming, startTime: 1 },
	"https://example.test/",
	"fetch",
	globalThis,
	"",
	{},
	200,
);
