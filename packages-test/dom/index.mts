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
// href is writable: reading it gives the brand, and assigning to it takes any string.
location.href satisfies B.AbsoluteUrl;
new URL(raw).href satisfies B.AbsoluteUrl;
location.href = raw;
new URL(raw).href = raw;
location.href += "#a";
// @ts-expect-error TS2322: a number is no more assignable than before
location.href = 1;
// @ts-expect-error writable, and not what the browser serialized: the rest of a URL stays plain
new URL(raw).pathname satisfies B.AbsoluteUrl;
// @ts-expect-error "" for an <a> without an href, and the attribute as written when it doesn't parse
document.createElement("a").href satisfies B.AbsoluteUrl;
// A URL built by hand needs a branded href, as it needs a branded origin.
// @ts-expect-error TS2322: a plain string is not an AbsoluteUrl
({ ...new URL(raw), href: raw }) satisfies URL;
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
resource.transferSize satisfies B.Bytes;
resource.encodedBodySize satisfies B.Bytes;
resource.decodedBodySize satisfies B.Bytes;
// @ts-expect-error a status code isn't a timestamp
resource.responseStatus satisfies B.PerformanceTimestamp;
declare const eventTiming: PerformanceEventTiming;
eventTiming.processingStart satisfies B.PerformanceTimestamp;
eventTiming.processingEnd satisfies B.PerformanceTimestamp;
eventTiming.interactionId satisfies B.InteractionId | 0;
// @ts-expect-error 0 for an event that is no part of an interaction
eventTiming.interactionId satisfies B.InteractionId;
declare const pointerEvent: PointerEvent;
// @ts-expect-error a script can construct the event with any id
pointerEvent.pointerId satisfies B.InteractionId;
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
channel.maxPacketLifeTime satisfies B.Milliseconds | null;
// @ts-expect-error a count of retransmissions
channel.maxRetransmits satisfies B.Milliseconds | null;
declare const candidate: RTCIceCandidate;
candidate.port satisfies B.Port | null;
candidate.relatedPort satisfies B.Port | null;
candidate.sdpMLineIndex satisfies B.SafeInteger | null;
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
// A presentation timestamp can be the caller's number too, and is microseconds either way.
frame.timestamp satisfies B.Microseconds;
audioData.timestamp satisfies B.Microseconds;
audioChunk.timestamp satisfies B.Microseconds;
videoChunk.timestamp satisfies B.Microseconds;
// @ts-expect-error microseconds, not seconds
frame.timestamp satisfies B.Seconds;
media.currentSrc satisfies B.AbsoluteUrl | "";
// @ts-expect-error empty before a source is chosen
media.currentSrc satisfies B.AbsoluteUrl;
// @ts-expect-error writable, so it stays plain
media.src satisfies B.AbsoluteUrl;
declare const motion: DeviceMotionEvent;
motion.interval satisfies B.Milliseconds;
declare const destination: NavigationDestination;
destination.url satisfies B.AbsoluteUrl;
destination.index satisfies B.SafeInteger;
declare const historyEntry: NavigationHistoryEntry;
historyEntry.url satisfies B.AbsoluteUrl | null;
historyEntry.index satisfies B.SafeInteger;
// @ts-expect-error -1 for an entry that has left the history
historyEntry.index satisfies B.ZeroBased;
// @ts-expect-error null when a referrer policy hides another document's URL
historyEntry.url satisfies B.AbsoluteUrl;

// The deprecated navigation timings, which count from the Unix epoch.
const timing = performance.timing;
timing.connectEnd satisfies B.EpochMilliseconds;
timing.connectStart satisfies B.EpochMilliseconds;
timing.domComplete satisfies B.EpochMilliseconds;
timing.domContentLoadedEventEnd satisfies B.EpochMilliseconds;
timing.domContentLoadedEventStart satisfies B.EpochMilliseconds;
timing.domInteractive satisfies B.EpochMilliseconds;
timing.domLoading satisfies B.EpochMilliseconds;
timing.domainLookupEnd satisfies B.EpochMilliseconds;
timing.domainLookupStart satisfies B.EpochMilliseconds;
timing.fetchStart satisfies B.EpochMilliseconds;
timing.loadEventEnd satisfies B.EpochMilliseconds;
timing.loadEventStart satisfies B.EpochMilliseconds;
timing.navigationStart satisfies B.EpochMilliseconds;
timing.redirectEnd satisfies B.EpochMilliseconds;
timing.redirectStart satisfies B.EpochMilliseconds;
timing.requestStart satisfies B.EpochMilliseconds;
timing.responseEnd satisfies B.EpochMilliseconds;
timing.responseStart satisfies B.EpochMilliseconds;
timing.secureConnectionStart satisfies B.EpochMilliseconds;
timing.unloadEventEnd satisfies B.EpochMilliseconds;
timing.unloadEventStart satisfies B.EpochMilliseconds;
// @ts-expect-error since the Unix epoch, not the time origin
timing.fetchStart satisfies B.PerformanceTimestamp;
performance.navigation.redirectCount satisfies B.SafeInteger;
declare const navigationTiming: PerformanceNavigationTiming;
navigationTiming.redirectCount satisfies B.SafeInteger;
// The navigation's milestones, typed through the DOMHighResTimeStamp alias upstream.
navigationTiming.domComplete satisfies B.PerformanceTimestamp;
navigationTiming.domContentLoadedEventEnd satisfies B.PerformanceTimestamp;
navigationTiming.domContentLoadedEventStart satisfies B.PerformanceTimestamp;
navigationTiming.domInteractive satisfies B.PerformanceTimestamp;
navigationTiming.loadEventEnd satisfies B.PerformanceTimestamp;
navigationTiming.loadEventStart satisfies B.PerformanceTimestamp;
navigationTiming.unloadEventEnd satisfies B.PerformanceTimestamp;
navigationTiming.unloadEventStart satisfies B.PerformanceTimestamp;
// @ts-expect-error since the time origin, not the Unix epoch
navigationTiming.domComplete satisfies B.EpochMilliseconds;
performance.interactionCount satisfies B.SafeInteger;
declare const largestPaint: LargestContentfulPaint;
largestPaint.url satisfies B.AbsoluteUrl | "";
largestPaint.loadTime satisfies B.PerformanceTimestamp;
largestPaint.renderTime satisfies B.PerformanceTimestamp;
largestPaint.paintTime satisfies B.PerformanceTimestamp;
largestPaint.presentationTime satisfies B.PerformanceTimestamp | null;
declare const paint: PerformancePaintTiming;
paint.paintTime satisfies B.PerformanceTimestamp;
// @ts-expect-error null where the browser doesn't expose the time
paint.presentationTime satisfies B.PerformanceTimestamp;
declare const position: GeolocationPosition;
position.timestamp satisfies B.EpochMilliseconds;
// @ts-expect-error since the Unix epoch
position.timestamp satisfies B.PerformanceTimestamp;
declare const intersection: IntersectionObserverEntry;
// @ts-expect-error a script can construct the entry with any time
intersection.time satisfies B.PerformanceTimestamp;
declare const recorded: BlobEvent;
// @ts-expect-error a script can construct the event, and browsers differ on what the time counts from
recorded.timecode satisfies B.PerformanceTimestamp;
// @ts-expect-error empty when the largest paint is text
largestPaint.url satisfies B.AbsoluteUrl;
// @ts-expect-error an area in pixels
largestPaint.size satisfies B.Bytes;

declare const xhr: XMLHttpRequest;
xhr.responseURL satisfies B.AbsoluteUrl | "";
// @ts-expect-error empty until a response arrives
xhr.responseURL satisfies B.AbsoluteUrl;
declare const sheet: CSSStyleSheet;
sheet.href satisfies B.AbsoluteUrl | null;
declare const importRule: CSSImportRule;
// @ts-expect-error as the rule spells it, which can be relative
importRule.href satisfies B.AbsoluteUrl;
declare const image: HTMLImageElement;
// @ts-expect-error a source that doesn't parse is kept as written
image.currentSrc satisfies B.AbsoluteUrl | "";
navigator.language satisfies B.LanguageTag;
navigator.languages satisfies readonly B.LanguageTag[];
// @ts-expect-error the caller's string
new Notification(raw).lang satisfies B.LanguageTag;

declare const datagrams: WebTransportDatagramDuplexStream;
datagrams.maxDatagramSize satisfies B.Bytes;
// @ts-expect-error writable, and a count of datagrams
datagrams.incomingHighWaterMark satisfies B.Bytes;
declare const sctp: RTCSctpTransport;
// @ts-expect-error Infinity when the peer takes a message of any size
sctp.maxMessageSize satisfies B.Bytes;
declare const byteController: ReadableByteStreamController;
// @ts-expect-error negative past the high water mark, which can be a fraction
byteController.desiredSize satisfies B.Bytes | null;
declare const limits: GPUSupportedLimits;
limits.maxBufferSize satisfies B.Bytes;
limits.maxUniformBufferBindingSize satisfies B.Bytes;
limits.maxStorageBufferBindingSize satisfies B.Bytes;
limits.maxComputeWorkgroupStorageSize satisfies B.Bytes;
limits.maxColorAttachmentBytesPerSample satisfies B.Bytes;
limits.maxVertexBufferArrayStride satisfies B.Bytes;
limits.minUniformBufferOffsetAlignment satisfies B.Bytes;
limits.minStorageBufferOffsetAlignment satisfies B.Bytes;
// @ts-expect-error a count of bind groups
limits.maxBindGroups satisfies B.Bytes;

declare const animationEvent: AnimationEvent;
animationEvent.elapsedTime satisfies B.Seconds;
declare const transitionEvent: TransitionEvent;
transitionEvent.elapsedTime satisfies B.Seconds;
declare const audioProcessing: AudioProcessingEvent;
audioProcessing.playbackTime satisfies B.Seconds;
declare const utterance: SpeechSynthesisEvent;
utterance.charIndex satisfies B.SafeInteger;
// @ts-expect-error seconds by the specification, and milliseconds in browsers that predate it
utterance.elapsedTime satisfies B.Seconds;

// Counts and indexes that Web IDL makes integers.
declare const analyser: AnalyserNode;
analyser.frequencyBinCount satisfies B.SafeInteger;
// @ts-expect-error writable, so it stays plain
analyser.fftSize satisfies B.SafeInteger;
audioContext.destination.maxChannelCount satisfies B.SafeInteger;
declare const imageTrack: ImageTrack;
imageTrack.frameCount satisfies B.SafeInteger;
// @ts-expect-error Infinity for an image that loops forever
imageTrack.repetitionCount satisfies B.SafeInteger;
declare const imageTracks: ImageTrackList;
imageTracks.selectedIndex satisfies B.SafeInteger;
document.childElementCount satisfies B.SafeInteger;
document.body.childElementCount satisfies B.SafeInteger;
getSelection()?.rangeCount satisfies B.SafeInteger | undefined;
navigator.getGamepads()[0]?.index satisfies B.SafeInteger | undefined;
navigator.getGamepads()[0]?.timestamp satisfies B.PerformanceTimestamp | undefined;
declare const gpuBuffer: GPUBuffer;
gpuBuffer.size satisfies B.Bytes;
declare const querySet: GPUQuerySet;
querySet.count satisfies B.SafeInteger;
declare const texture: GPUTexture;
texture.mipLevelCount satisfies B.SafeInteger;
texture.sampleCount satisfies B.SafeInteger;
// @ts-expect-error pixels, which have no brand
texture.width satisfies B.SafeInteger;
declare const gl: WebGL2RenderingContext;
declare const program: WebGLProgram;
gl.getUniformBlockIndex(program, raw) satisfies B.SafeInteger;
// @ts-expect-error a location is an object
gl.getUniformLocation(program, raw) satisfies B.SafeInteger;
declare const activeInfo: WebGLActiveInfo;
// @ts-expect-error a count of elements of the variable's type
activeInfo.size satisfies B.Bytes;
declare const option: HTMLOptionElement;
option.index satisfies B.SafeInteger;
declare const cell: HTMLTableCellElement;
cell.cellIndex satisfies B.SafeInteger;
declare const row: HTMLTableRowElement;
row.rowIndex satisfies B.SafeInteger;
row.sectionRowIndex satisfies B.SafeInteger;
declare const recognition: SpeechRecognitionEvent;
recognition.resultIndex satisfies B.SafeInteger;
declare const select: HTMLSelectElement;
// @ts-expect-error writable, so it stays plain
select.selectedIndex satisfies B.SafeInteger;
