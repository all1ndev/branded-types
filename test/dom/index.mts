// The DOM lib copy, no @types/node.
import type * as B from "@branded-types/builtins";

declare const raw: string;

crypto.randomUUID() satisfies B.UUID;
performance.now() satisfies B.PerformanceTimestamp;
performance.mark("a").startTime satisfies B.PerformanceTimestamp;
performance.measure("a", "b").duration satisfies B.Milliseconds;
performance.measure("a").startTime satisfies B.PerformanceTimestamp;
// @ts-expect-error mark "b" can carry a caller's start time
performance.measure("a", { start: "b" }).startTime satisfies B.PerformanceTimestamp;
performance.measure("a", { start: performance.now() }).startTime satisfies B.PerformanceTimestamp;
performance.measure("a", { start: 0 }).duration satisfies B.Milliseconds;
// @ts-expect-error a plain start time is the caller's number
performance.measure("a", { start: 0 }).startTime satisfies B.PerformanceTimestamp;
performance.mark("a", { startTime: performance.now() }).startTime satisfies B.PerformanceTimestamp;
// @ts-expect-error
performance.mark("a", { startTime: 0 }).startTime satisfies B.PerformanceTimestamp;
new URLSearchParams({ a: raw }).toString() satisfies B.FormUrlEncoded;
// @ts-expect-error
new URLSearchParams({ a: raw }).toString() satisfies B.EncodedUriComponent;
btoa(raw) satisfies B.Base64;
atob(raw) satisfies B.WellFormedString;
new URL(raw).toString() satisfies B.AbsoluteUrl;
new URL(raw).toJSON() satisfies B.AbsoluteUrl;
Date.now() satisfies B.EpochMilliseconds;
JSON.stringify({}) satisfies B.Json;
// @ts-expect-error
performance.now() satisfies B.EpochMilliseconds;

declare const bytes: Uint8Array;
declare const blob: Blob;
// @ts-expect-error a mark can carry a caller's start time
performance.getEntries()[0]?.startTime satisfies B.PerformanceTimestamp | undefined;
performance.getEntriesByName(raw)[0]?.duration satisfies B.Milliseconds | undefined;
performance.getEntriesByType("resource")[0]?.startTime satisfies B.PerformanceTimestamp | undefined;
declare const entryList: PerformanceObserverEntryList;
entryList.getEntries()[0]?.duration satisfies B.Milliseconds | undefined;
declare const observer: PerformanceObserver;
observer.takeRecords()[0]?.duration satisfies B.Milliseconds | undefined;
declare const deadline: IdleDeadline;
deadline.timeRemaining() satisfies B.Milliseconds;
declare const video: HTMLVideoElement;
video.buffered.start(0) satisfies B.Seconds;
video.buffered.end(0) satisfies B.Seconds;
// @ts-expect-error
video.buffered.end(0) satisfies B.Milliseconds;
declare const svg: SVGSVGElement;
declare const animation: SVGAnimationElement;
svg.getCurrentTime() satisfies B.Seconds;
animation.getCurrentTime() satisfies B.Seconds;
animation.getStartTime() satisfies B.Seconds;
animation.getSimpleDuration() satisfies B.Seconds;
declare const frame: VideoFrame;
declare const audio: AudioData;
frame.allocationSize() satisfies B.Bytes;
audio.allocationSize({ planeIndex: 0 }) satisfies B.Bytes;
const estimate = await navigator.storage.estimate();
estimate.usage satisfies B.Bytes | undefined;
estimate.quota satisfies B.Bytes | undefined;
const encoded = new TextEncoder().encodeInto(raw, bytes);
encoded.written satisfies B.Bytes;
// @ts-expect-error read counts UTF-16 code units
encoded.read satisfies B.Bytes;
new TextDecoder().decode(bytes) satisfies B.WellFormedString;
new TextDecoder().decode() satisfies B.WellFormedString;
(await blob.text()) satisfies B.WellFormedString;
(await new Response(blob).text()) satisfies B.WellFormedString;
(await new Request(raw).text()) satisfies B.WellFormedString;
location.toString() satisfies B.AbsoluteUrl;
import.meta.resolve(raw) satisfies B.AbsoluteUrl;
// @ts-expect-error
location.href satisfies B.AbsoluteUrl;
CSS.escape(raw) satisfies B.CssIdentifier;

declare const canvas: HTMLCanvasElement;
canvas.toDataURL() satisfies B.DataUrl;
canvas.toDataURL("image/webp", 0.8) satisfies B.AbsoluteUrl;
// @ts-expect-error
new URL(raw).toString() satisfies B.DataUrl;
performance.getEntriesByType("resource")[0]?.transferSize satisfies B.Bytes | undefined;
entryList.getEntriesByType("resource")[0]?.decodedBodySize satisfies B.Bytes | undefined;
performance.getEntriesByType("resource")[0]?.startTime satisfies B.PerformanceTimestamp | undefined;
// @ts-expect-error a status code
performance.getEntriesByType("resource")[0]?.responseStatus satisfies B.Bytes | undefined;
declare const audioContext: AudioContext;
audioContext.getOutputTimestamp().contextTime satisfies B.Seconds | undefined;
audioContext.getOutputTimestamp().performanceTime satisfies B.PerformanceTimestamp | undefined;
window.setTimeout(() => {}, 1) satisfies B.TimerId;
self.setInterval(() => {}, 1) satisfies B.TimerId;
requestAnimationFrame(() => {}) satisfies B.AnimationFrameId;
window.requestAnimationFrame(() => {}) satisfies B.AnimationFrameId;
requestIdleCallback(() => {}) satisfies B.IdleCallbackId;
window.requestIdleCallback(() => {}) satisfies B.IdleCallbackId;
// @ts-expect-error
requestAnimationFrame(() => {}) satisfies B.TimerId;
declare const headers: Headers;
for (const [name] of headers) name satisfies B.LowercaseHeaderName;
[...headers.keys()] satisfies B.HeaderName[];
[...headers.entries()][0]?.[0] satisfies B.LowercaseHeaderName | undefined;
// @ts-expect-error
[...headers.values()] satisfies B.HeaderName[];
// @ts-expect-error
CSS.escape(raw) satisfies B.RegExpSource;

performance.timeOrigin satisfies B.EpochMilliseconds;
declare const anyEntry: PerformanceEntry;
anyEntry.duration satisfies B.Milliseconds;
// @ts-expect-error a mark's name is the caller's string
anyEntry.name satisfies B.AbsoluteUrl;
declare const resource: PerformanceResourceTiming;
resource.name satisfies B.AbsoluteUrl;
resource.connectEnd satisfies B.PerformanceTimestamp;
resource.connectStart satisfies B.PerformanceTimestamp;
resource.domainLookupEnd satisfies B.PerformanceTimestamp;
resource.domainLookupStart satisfies B.PerformanceTimestamp;
resource.fetchStart satisfies B.PerformanceTimestamp;
resource.redirectEnd satisfies B.PerformanceTimestamp;
resource.redirectStart satisfies B.PerformanceTimestamp;
resource.requestStart satisfies B.PerformanceTimestamp;
resource.responseStart satisfies B.PerformanceTimestamp;
resource.secureConnectionStart satisfies B.PerformanceTimestamp;
resource.finalResponseHeadersStart satisfies B.PerformanceTimestamp;
resource.firstInterimResponseStart satisfies B.PerformanceTimestamp;
resource.responseEnd satisfies B.PerformanceTimestamp;
resource.workerStart satisfies B.PerformanceTimestamp;
// @ts-expect-error a status code isn't a timestamp
resource.responseStatus satisfies B.PerformanceTimestamp;
declare const eventTiming: PerformanceEventTiming;
eventTiming.processingStart satisfies B.PerformanceTimestamp;
eventTiming.processingEnd satisfies B.PerformanceTimestamp;
declare const playbackQuality: VideoPlaybackQuality;
playbackQuality.creationTime satisfies B.PerformanceTimestamp;
declare const serverTiming: PerformanceServerTiming;
serverTiming.duration satisfies B.Milliseconds;
declare const event: Event;
event.timeStamp satisfies B.PerformanceTimestamp;
new Blob([raw]).size satisfies B.Bytes;
new File([raw], "a.txt").size satisfies B.Bytes;
// @ts-expect-error the caller passes lastModified
new File([raw], "a.txt").lastModified satisfies B.EpochMilliseconds;
declare const channel: RTCDataChannel;
channel.bufferedAmount satisfies B.Bytes;
declare const candidate: RTCIceCandidate;
candidate.port satisfies B.Port | null;
candidate.relatedPort satisfies B.Port | null;
// @ts-expect-error a port can be missing
candidate.port satisfies B.Port;
declare const iceError: RTCPeerConnectionIceErrorEvent;
iceError.port satisfies B.Port | null;
declare const rtcCertificate: RTCCertificate;
rtcCertificate.expires satisfies B.EpochMilliseconds;
declare const subscription: PushSubscription;
subscription.endpoint satisfies B.AbsoluteUrl;
subscription.expirationTime satisfies B.EpochMilliseconds | null;
declare const credential: PublicKeyCredential;
credential.id satisfies B.Base64Url;
declare const otherCredential: Credential;
// @ts-expect-error only a PublicKeyCredential's id is base64url
otherCredential.id satisfies B.Base64Url;
document.URL satisfies B.AbsoluteUrl;
document.documentURI satisfies B.AbsoluteUrl;
declare const serviceWorker: ServiceWorker;
serviceWorker.scriptURL satisfies B.AbsoluteUrl;
declare const registration: ServiceWorkerRegistration;
registration.scope satisfies B.AbsoluteUrl;
document.body.baseURI satisfies B.AbsoluteUrl;
document.referrer satisfies B.AbsoluteUrl | "";
// @ts-expect-error empty without a referrer
document.referrer satisfies B.AbsoluteUrl;
const origin = new URL(raw).origin;
origin satisfies B.Origin | "null";
// @ts-expect-error an opaque origin is the string "null"
origin satisfies B.Origin;
if (origin !== "null") origin satisfies B.Origin;
location.origin satisfies B.Origin | "null";
// @ts-expect-error an origin isn't a URL
location.origin satisfies B.AbsoluteUrl | "null";
declare const anchor: HTMLAnchorElement;
// @ts-expect-error "" when the href is missing or invalid
anchor.origin satisfies B.Origin | "null";
audioContext.currentTime satisfies B.Seconds;
audioContext.baseLatency satisfies B.Seconds;
audioContext.outputLatency satisfies B.Seconds;
declare const media: HTMLVideoElement;
media.duration satisfies B.Seconds | B.NaN;
// @ts-expect-error NaN before the metadata loads
media.duration satisfies B.Seconds;
const duration = media.duration;
if (!Number.isNaN(duration)) duration satisfies B.Seconds;
// @ts-expect-error writable, so it stays plain
media.currentTime satisfies B.Seconds;
declare const audioData: AudioData;
audioData.duration satisfies B.Microseconds;
frame.duration satisfies B.Microseconds | null;
declare const audioChunk: EncodedAudioChunk;
declare const videoChunk: EncodedVideoChunk;
audioChunk.duration satisfies B.Microseconds | null;
videoChunk.duration satisfies B.Microseconds | null;
// @ts-expect-error microseconds, not seconds
videoChunk.duration satisfies B.Seconds | null;
// @ts-expect-error a caller's timestamp stays plain
frame.timestamp satisfies B.Microseconds;
media.currentSrc satisfies B.AbsoluteUrl | "";
// @ts-expect-error empty before a source is chosen
media.currentSrc satisfies B.AbsoluteUrl;
// @ts-expect-error writable, so it stays plain
media.src satisfies B.AbsoluteUrl;
declare const motion: DeviceMotionEvent;
motion.interval satisfies B.Milliseconds;
declare const destination: NavigationDestination;
destination.url satisfies B.AbsoluteUrl;
declare const historyEntry: NavigationHistoryEntry;
historyEntry.url satisfies B.AbsoluteUrl | null;
// @ts-expect-error null when a referrer policy hides another document's URL
historyEntry.url satisfies B.AbsoluteUrl;
