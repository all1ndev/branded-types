// The worker lib copy, no DOM lib and no @types/node: a worker's project. It declares most of the
// DOM lib's types again, so it carries the brands of the dom and web tables wherever it has the API,
// and those of its own table.
import type * as B from "@branded-types/builtins";

declare const raw: string;
declare const blob: Blob;

// Shared with the DOM lib.
crypto.randomUUID() satisfies B.UUID;
performance.now() satisfies B.PerformanceTimestamp;
performance.timeOrigin satisfies B.EpochMilliseconds;
performance.mark("a").startTime satisfies B.PerformanceTimestamp;
performance.measure("a", "b").duration satisfies B.Milliseconds;
// @ts-expect-error a mark can carry a caller's start time
performance.getEntries()[0]?.startTime satisfies B.PerformanceTimestamp | undefined;
performance.getEntriesByType("resource")[0]?.transferSize satisfies B.Bytes | undefined;
declare const resource: PerformanceResourceTiming;
resource.name satisfies B.AbsoluteUrl;
resource.fetchStart satisfies B.PerformanceTimestamp;
resource.encodedBodySize satisfies B.Bytes;
self.setTimeout(() => {}, 1) satisfies B.TimerId;
self.setInterval(() => {}, 1) satisfies B.TimerId;
// @ts-expect-error a timer's id isn't a frame's
self.setTimeout(() => {}, 1) satisfies B.AnimationFrameId;
new URL(raw).toString() satisfies B.AbsoluteUrl;
new URL(raw).toJSON() satisfies B.AbsoluteUrl;
new URL(raw).href satisfies B.AbsoluteUrl;
new URL(raw).href = raw;
new URL(raw).origin satisfies B.Origin | "null";
new URLSearchParams({ a: raw }).toString() satisfies B.FormUrlEncoded;
btoa(raw) satisfies B.Base64;
atob(raw) satisfies B.WellFormedString;
blob.size satisfies B.Bytes;
(await blob.text()) satisfies B.WellFormedString;
(await new Response(blob).text()) satisfies B.WellFormedString;
new TextDecoder().decode() satisfies B.WellFormedString;
new TextEncoder().encodeInto(raw, new Uint8Array(8)).written satisfies B.Bytes;
new Event("a").timeStamp satisfies B.PerformanceTimestamp;
declare const headers: Headers;
for (const [name] of headers) name satisfies B.LowercaseHeaderName;
[...headers.keys()] satisfies B.LowercaseHeaderName[];
(await navigator.storage.estimate()).usage satisfies B.Bytes | undefined;
navigator.language satisfies B.LanguageTag;
navigator.languages satisfies readonly B.LanguageTag[];
import.meta.resolve(raw) satisfies B.AbsoluteUrl;
declare const xhr: XMLHttpRequest;
xhr.responseURL satisfies B.AbsoluteUrl | "";
declare const frame: VideoFrame;
frame.timestamp satisfies B.Microseconds;
frame.allocationSize() satisfies B.Bytes;
declare const registration: ServiceWorkerRegistration;
registration.scope satisfies B.AbsoluteUrl;
declare const limits: GPUSupportedLimits;
limits.maxBufferSize satisfies B.Bytes;
// The ES brands, from the same copies a page's project loads.
Date.now() satisfies B.ValidEpochMilliseconds;
JSON.stringify(raw) satisfies B.Json;
new Int8Array(8).indexOf(1) satisfies B.SafeInteger;

// The worker's own.
self.location.href satisfies B.AbsoluteUrl;
self.location.toString() satisfies B.AbsoluteUrl;
self.location.origin satisfies B.Origin | "null";
// @ts-expect-error an opaque origin, as a worker made from a data: URL has, is the string "null"
self.location.origin satisfies B.Origin;
// @ts-expect-error a URL's parts have no brand
self.location.pathname satisfies B.AbsoluteUrl;
// @ts-expect-error a script can replace it
self.origin satisfies B.Origin | "null";
declare const client: Client;
client.url satisfies B.AbsoluteUrl;
// @ts-expect-error an opaque string
client.id satisfies B.UUID;
const reader = new FileReaderSync();
reader.readAsDataURL(blob) satisfies B.DataUrl;
reader.readAsText(blob) satisfies B.WellFormedString;
reader.readAsText(blob, "utf-16le") satisfies B.WellFormedString;
reader.readAsBinaryString(blob) satisfies B.WellFormedString;
declare const handle: FileSystemSyncAccessHandle;
handle.getSize() satisfies B.Bytes;
handle.read(new Uint8Array(8)) satisfies B.Bytes;
handle.write(new Uint8Array(8), { at: 0 }) satisfies B.Bytes;
declare const messageEvent: ExtendableMessageEvent;
// @ts-expect-error a script can construct the event with any origin
messageEvent.origin satisfies B.Origin;

// What a page has and a worker doesn't isn't declared here.
// @ts-expect-error TS2584: no document in a worker
document;
