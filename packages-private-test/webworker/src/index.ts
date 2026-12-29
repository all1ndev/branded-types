// The worker lib copy, no DOM lib and no @types/node: a worker's project. It declares most of the
// DOM lib's types again, so it carries the brands of the dom and web tables wherever it has the API,
// and those of its own table.
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;
declare const blob: Blob;
declare const decoder: ImageDecoder;
expectTypeOf(decoder.type).toEqualTypeOf<B.MimeType>();
// @ts-expect-error TS2345: the type is a MimeType
void ImageDecoder.isTypeSupported(raw);
expectTypeOf<ImageEncodeOptions["type"]>().toEqualTypeOf<B.MimeType | undefined>();

// Shared with the DOM lib.
expectTypeOf(crypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(performance.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.timeOrigin).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(performance.mark("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.measure("a", "b").duration).toEqualTypeOf<B.Milliseconds>();
// a mark can carry a caller's start time
expectTypeOf(performance.getEntries()[0]?.startTime).not.toExtend<B.PerformanceTimestamp | undefined>();
expectTypeOf(performance.getEntriesByType("resource")[0]?.transferSize).toEqualTypeOf<B.Bytes | undefined>();
declare const resource: PerformanceResourceTiming;
expectTypeOf(resource.name).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(resource.fetchStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.encodedBodySize).toEqualTypeOf<B.Bytes>();
declare const delay: B.Milliseconds;
const timer = self.setTimeout(() => {}, delay);
expectTypeOf(timer).toEqualTypeOf<B.TimerId>();
expectTypeOf(self.setInterval(() => {}, delay)).toEqualTypeOf<B.TimerId>();
self.clearTimeout(timer);
// @ts-expect-error TS2769: the delay is Milliseconds
self.setTimeout(() => {}, 1);
// a timer's id isn't a frame's
expectTypeOf(self.setTimeout(() => {}, delay)).not.toExtend<B.AnimationFrameId>();
expectTypeOf(new URL(raw).toString()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).toJSON()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).href).toEqualTypeOf<B.AbsoluteUrl>();
new URL(raw).href = raw;
expectTypeOf(new URL(raw).origin).toEqualTypeOf<B.Origin | "null">();
expectTypeOf(new URLSearchParams({ a: raw }).toString()).toEqualTypeOf<B.FormUrlEncoded>();
expectTypeOf(btoa(raw)).toEqualTypeOf<B.Base64>();
expectTypeOf(atob(raw)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(blob.size).toEqualTypeOf<B.Bytes>();
expectTypeOf(await blob.text()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(await new Response(blob).text()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new TextDecoder().decode()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new TextEncoder().encodeInto(raw, new Uint8Array(8)).written).toEqualTypeOf<B.Bytes>();
expectTypeOf(new Event("a").timeStamp).toEqualTypeOf<B.PerformanceTimestamp>();
declare const headers: Headers;
for (const [name] of headers) expectTypeOf(name).toEqualTypeOf<B.LowercaseHeaderName>();
expectTypeOf([...headers.keys()]).toEqualTypeOf<B.LowercaseHeaderName[]>();
expectTypeOf((await navigator.storage.estimate()).usage).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(navigator.language).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(navigator.languages).toEqualTypeOf<readonly B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(import.meta.resolve(raw)).toEqualTypeOf<B.AbsoluteUrl>();
declare const xhr: XMLHttpRequest;
expectTypeOf(xhr.responseURL).toEqualTypeOf<B.AbsoluteUrl | "">();
declare const frame: VideoFrame;
expectTypeOf(frame.timestamp).toEqualTypeOf<B.Microseconds>();
expectTypeOf(frame.allocationSize()).toEqualTypeOf<B.Bytes>();
declare const registration: ServiceWorkerRegistration;
expectTypeOf(registration.scope).toEqualTypeOf<B.AbsoluteUrl>();
declare const limits: GPUSupportedLimits;
expectTypeOf(limits.maxBufferSize).toEqualTypeOf<B.Bytes>();
// The ES brands, from the same copies a page's project loads.
expectTypeOf(Date.now()).toEqualTypeOf<B.ValidEpochMilliseconds>();
expectTypeOf(JSON.stringify(raw)).toEqualTypeOf<B.Json>();
expectTypeOf(new Int8Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();

// The worker's own.
expectTypeOf(self.location.href).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(self.location.toString()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(self.location.origin).toEqualTypeOf<B.Origin | "null">();
// an opaque origin, as a worker made from a data: URL has, is the string "null"
expectTypeOf(self.location.origin).not.toExtend<B.Origin>();
// a URL's parts have no brand
expectTypeOf(self.location.pathname).not.toExtend<B.AbsoluteUrl>();
// a script can replace it
expectTypeOf(self.origin).not.toExtend<B.Origin | "null">();
declare const client: Client;
expectTypeOf(client.url).toEqualTypeOf<B.AbsoluteUrl>();
// an opaque string
expectTypeOf(client.id).not.toExtend<B.UUID>();
const reader = new FileReaderSync();
expectTypeOf(reader.readAsDataURL(blob)).toEqualTypeOf<B.DataUrl>();
expectTypeOf(reader.readAsText(blob)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(reader.readAsText(blob, "utf-16le")).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(reader.readAsBinaryString(blob)).toEqualTypeOf<B.WellFormedString>();
declare const handle: FileSystemSyncAccessHandle;
expectTypeOf(handle.getSize()).toEqualTypeOf<B.Bytes>();
expectTypeOf(handle.read(new Uint8Array(8))).toEqualTypeOf<B.Bytes>();
expectTypeOf(handle.write(new Uint8Array(8), { at: 0 })).toEqualTypeOf<B.Bytes>();
declare const messageEvent: ExtendableMessageEvent;
// a script can construct the event with any origin
expectTypeOf(messageEvent.origin).not.toExtend<B.Origin>();

// The DOM's writable properties and dictionaries that a worker has too.
declare const workerFrame: RTCEncodedFrameMetadata;
expectTypeOf(workerFrame.rtpTimestamp).toEqualTypeOf<B.Uint32 | undefined>();
declare const workerVideoFrame: RTCEncodedVideoFrameMetadata;
expectTypeOf(workerVideoFrame.spatialIndex).toEqualTypeOf<B.ZeroBased | undefined>();
declare const workerConnection: WebTransportConnectionStats;
expectTypeOf(workerConnection.smoothedRtt).toEqualTypeOf<B.Milliseconds | undefined>();
declare const workerReceive: WebTransportReceiveStreamStats;
expectTypeOf(workerReceive.bytesRead).toEqualTypeOf<B.Bytes | undefined>();
declare const workerSend: WebTransportSendStreamStats;
expectTypeOf(workerSend.bytesWritten).toEqualTypeOf<B.Bytes | undefined>();
declare const workerBinding: GPUBufferBinding;
expectTypeOf(workerBinding.size).toEqualTypeOf<B.Bytes | undefined>();
declare const workerBindingLayout: GPUBufferBindingLayout;
expectTypeOf(workerBindingLayout.minBindingSize).toEqualTypeOf<B.Bytes | undefined>();
declare const workerCopyLayout: GPUTexelCopyBufferLayout;
expectTypeOf(workerCopyLayout.bytesPerRow).toEqualTypeOf<B.Bytes | undefined>();
declare const workerMultisample: GPUMultisampleState;
expectTypeOf(workerMultisample.count).toEqualTypeOf<B.Uint32 | undefined>();
declare const workerPassLayout: GPURenderPassLayout;
expectTypeOf(workerPassLayout.sampleCount).toEqualTypeOf<B.Uint32 | undefined>();
declare const workerComputeWrites: GPUComputePassTimestampWrites;
expectTypeOf(workerComputeWrites.endOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
declare const workerRenderWrites: GPURenderPassTimestampWrites;
expectTypeOf(workerRenderWrites.beginningOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
declare const workerByteSource: UnderlyingByteSource;
expectTypeOf(workerByteSource.autoAllocateChunkSize).toEqualTypeOf<B.Bytes | undefined>();
declare const workerSubscription: PushSubscriptionJSON;
expectTypeOf(workerSubscription.expirationTime).toEqualTypeOf<B.EpochMilliseconds | null | undefined>();
declare const workerReport: Report;
expectTypeOf(workerReport.url).toEqualTypeOf<B.AbsoluteUrl | undefined>();
declare const workerRequest: XMLHttpRequest;
expectTypeOf(workerRequest.timeout).toEqualTypeOf<B.Milliseconds>();

// What a page has and a worker doesn't isn't declared here.
// @ts-expect-error TS2584: no document in a worker
document;

// Times the caller passes in, as the DOM lib brands them.
declare const workerMicros: B.Microseconds;
const workerChunk: EncodedVideoChunkInit = { type: "key", timestamp: workerMicros, data: new Uint8Array(8) };
expectTypeOf(workerChunk.duration).toEqualTypeOf<B.Microseconds | undefined>();
const workerFrameInit: VideoFrameInit = { timestamp: workerMicros };
expectTypeOf(workerFrameInit.timestamp).toEqualTypeOf<B.Microseconds | undefined>();
const workerMark: PerformanceMarkOptions = { startTime: performance.now() };
expectTypeOf(workerMark.startTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
// @ts-expect-error TS2322: in Microseconds
new EncodedAudioChunk({ type: "key", timestamp: 0, data: new Uint8Array(8) });
declare const workerBytes: B.Bytes;
declare const accessHandle: FileSystemSyncAccessHandle;
accessHandle.truncate(workerBytes);
// @ts-expect-error TS2345: takes Bytes
accessHandle.truncate(0);
declare const workerByob: ReadableStreamBYOBRequest;
workerByob.respond(workerBytes);

declare const workerDelay: B.Milliseconds;
expectTypeOf(setTimeout(() => {}, workerDelay)).toEqualTypeOf<number>();
setInterval(() => {}, workerDelay);
// @ts-expect-error TS2345: takes Milliseconds
setTimeout(() => {}, 1000);
expectTypeOf(AbortSignal.timeout(workerDelay)).toEqualTypeOf<AbortSignal>();

declare const response: Response;
expectTypeOf(response.json()).toEqualTypeOf<Promise<unknown>>();
declare const fetchEvent: FetchEvent;
expectTypeOf(fetchEvent.preloadResponse).toEqualTypeOf<Promise<unknown>>();
declare const transformer: RTCRtpScriptTransformer;
expectTypeOf(transformer.options).toEqualTypeOf<unknown>();
declare const message: ExtendableMessageEvent;
expectTypeOf(message.data).toEqualTypeOf<unknown>();
declare const push: PushMessageData;
expectTypeOf(push.json()).toEqualTypeOf<unknown>();

// What the DOM test asserts of its event handlers, for the worker scopes'.
type AnyResults<T> = {
	[K in keyof T & `on${string}`]-?: NonNullable<T[K]> extends (...args: never) => infer R
		? 0 extends 1 & R
			? K
			: never
		: never;
}[keyof T & `on${string}`];
expectTypeOf<AnyResults<WorkerGlobalScope>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<DedicatedWorkerGlobalScope>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SharedWorkerGlobalScope>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ServiceWorkerGlobalScope>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<typeof globalThis>>().toEqualTypeOf<never>();

declare const workerBlob: Blob;
expectTypeOf(URL.createObjectURL(workerBlob)).toEqualTypeOf<B.AbsoluteUrl>();
declare const workerGl: WebGL2RenderingContext;
declare const workerSync: WebGLSync;
declare const workerTimeout: B.Nanoseconds;
expectTypeOf(workerGl.clientWaitSync(workerSync, 0, workerTimeout)).toEqualTypeOf<GLenum>();
// @ts-expect-error TS2345: takes Nanoseconds
workerGl.clientWaitSync(workerSync, 0, 1_000_000);
declare const workerQuerySet: GPUQuerySetDescriptor;
expectTypeOf(workerQuerySet.count).toEqualTypeOf<B.Uint32>();
declare const workerTexture: GPUTextureDescriptor;
expectTypeOf(workerTexture.mipLevelCount).toEqualTypeOf<B.Uint32 | undefined>();
expectTypeOf(workerTexture.sampleCount).toEqualTypeOf<B.Uint32 | undefined>();
declare const workerQuerySetObject: GPUQuerySet;
expectTypeOf(workerQuerySetObject.count).toEqualTypeOf<B.Uint32>();
declare const workerTextureObject: GPUTexture;
expectTypeOf(workerTextureObject.mipLevelCount).toEqualTypeOf<B.Uint32>();
expectTypeOf(workerTextureObject.sampleCount).toEqualTypeOf<B.Uint32>();
declare const workerProgram: WebGLProgram;
expectTypeOf(workerGl.getUniformBlockIndex(workerProgram, raw)).toEqualTypeOf<B.Uint32>();
declare const workerView: GPUTextureViewDescriptor;
expectTypeOf(workerView.mipLevelCount).toEqualTypeOf<B.Uint32 | undefined>();
expectTypeOf(workerView.arrayLayerCount).toEqualTypeOf<B.Uint32 | undefined>();
declare const workerBuffer: GPUBufferDescriptor;
expectTypeOf(workerBuffer.size).toEqualTypeOf<B.Bytes>();
declare const workerLayout: GPUPipelineLayoutDescriptor;
expectTypeOf(workerLayout.immediateSize).toEqualTypeOf<B.Bytes | undefined>();
