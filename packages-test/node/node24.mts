// APIs added in Node 24.
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { Blob as NodeBlob } from "node:buffer";
import dgram from "node:dgram";
import type net from "node:net";
import { eventLoopUtilization, performance } from "node:perf_hooks";
import type { SQLTagStore } from "node:sqlite";
import type { ReadableStream } from "node:stream/web";
import v8 from "node:v8";
import type { Worker } from "node:worker_threads";
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;
declare const abs: B.AbsolutePath;

expectTypeOf(crypto.randomUUIDv7()).toEqualTypeOf<B.UUID>();
expectTypeOf(fs.mkdtempDisposableSync(abs).path).toEqualTypeOf<B.AbsolutePath>();
(async () => {
	expectTypeOf((await fsp.mkdtempDisposable(abs)).path).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf((await fsp.mkdtempDisposable(raw)).path).not.toExtend<B.AbsolutePath>();
})();

expectTypeOf(new NodeBlob([raw]).textStream()).toEqualTypeOf<ReadableStream<B.WellFormedString>>();
declare const bound: net.BoundSocket;
expectTypeOf(bound.address().port).toEqualTypeOf<B.Port>();
expectTypeOf(dgram.createSocket("udp4").bindSync().address).toEqualTypeOf<B.IPv4 | B.IPv6>();
expectTypeOf(eventLoopUtilization().idle).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(performance.eventLoopUtilization().active).toEqualTypeOf<B.Milliseconds>();
// a ratio
expectTypeOf(performance.eventLoopUtilization().utilization).not.toExtend<B.Milliseconds>();
expectTypeOf(v8.startCpuProfile().stop()).toEqualTypeOf<B.Json>();
declare const store: SQLTagStore;
expectTypeOf(store.run`SELECT 1`.changes).toEqualTypeOf<B.Integer | bigint>();
declare const worker: Worker;
(async () => {
	expectTypeOf(await (await worker.startCpuProfile()).stop()).toEqualTypeOf<B.Json>();
	expectTypeOf(await (await worker.startHeapProfile()).stop()).toEqualTypeOf<B.Json>();
})();
