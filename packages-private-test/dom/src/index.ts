// The DOM lib copy, no @types/node.
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;

expectTypeOf(crypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(performance.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.mark("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.measure("a", "b").duration).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(performance.measure("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
// mark "b" can carry a caller's start time
expectTypeOf(performance.measure("a", { start: "b" }).startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(performance.measure("a", { start: performance.now() }).startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.measure("a", { start: 0 }).duration).toEqualTypeOf<B.Milliseconds>();
// a plain start time is the caller's number
expectTypeOf(performance.measure("a", { start: 0 }).startTime).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(performance.mark("a", { startTime: performance.now() }).startTime).toEqualTypeOf<B.PerformanceTimestamp>();
// @ts-expect-error TS2769: takes a PerformanceTimestamp
performance.mark("a", { startTime: 0 });
expectTypeOf(new URLSearchParams({ a: raw }).toString()).toEqualTypeOf<B.FormUrlEncoded>();
expectTypeOf(new URLSearchParams({ a: raw }).toString()).not.toExtend<B.EncodedUriComponent>();
expectTypeOf(btoa(raw)).toEqualTypeOf<B.Base64>();
expectTypeOf(atob(raw)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new URL(raw).toString()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).toJSON()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(Date.now()).toExtend<B.EpochMilliseconds>();
expectTypeOf(JSON.stringify({})).toEqualTypeOf<B.Json>();
expectTypeOf(performance.now()).not.toExtend<B.EpochMilliseconds>();

declare const bytes: Uint8Array;
declare const blob: Blob;
// a mark can carry a caller's start time
expectTypeOf(performance.getEntries()[0]?.startTime).not.toExtend<B.PerformanceTimestamp | undefined>();
expectTypeOf(performance.getEntriesByName(raw)[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(performance.getEntriesByType("resource")[0]?.startTime).toEqualTypeOf<
	B.PerformanceTimestamp | undefined
>();
declare const entryList: PerformanceObserverEntryList;
expectTypeOf(entryList.getEntries()[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
declare const observer: PerformanceObserver;
expectTypeOf(observer.takeRecords()[0]?.duration).toEqualTypeOf<B.Milliseconds | undefined>();
declare const deadline: IdleDeadline;
expectTypeOf(deadline.timeRemaining()).toEqualTypeOf<B.Milliseconds>();
declare const video: HTMLVideoElement;
expectTypeOf(video.buffered.start(0)).toEqualTypeOf<B.Seconds>();
expectTypeOf(video.buffered.end(0)).toEqualTypeOf<B.Seconds>();
expectTypeOf(video.buffered.end(0)).not.toExtend<B.Milliseconds>();
declare const svg: SVGSVGElement;
declare const animation: SVGAnimationElement;
expectTypeOf(svg.getCurrentTime()).toEqualTypeOf<B.Seconds>();
expectTypeOf(animation.getCurrentTime()).toEqualTypeOf<B.Seconds>();
expectTypeOf(animation.getStartTime()).toEqualTypeOf<B.Seconds>();
expectTypeOf(animation.getSimpleDuration()).toEqualTypeOf<B.Seconds>();
declare const frame: VideoFrame;
declare const audio: AudioData;
expectTypeOf(frame.allocationSize()).toEqualTypeOf<B.Bytes>();
expectTypeOf(audio.allocationSize({ planeIndex: 0 })).toEqualTypeOf<B.Bytes>();
const estimate = await navigator.storage.estimate();
expectTypeOf(estimate.usage).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(estimate.quota).toEqualTypeOf<B.Bytes | undefined>();
const encoded = new TextEncoder().encodeInto(raw, bytes);
expectTypeOf(encoded.written).toEqualTypeOf<B.Bytes>();
// read counts UTF-16 code units
expectTypeOf(encoded.read).not.toExtend<B.Bytes>();
expectTypeOf(new TextDecoder().decode(bytes)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(new TextDecoder().decode()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(await blob.text()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(await new Response(blob).text()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(await new Request(raw).text()).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(location.toString()).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(import.meta.resolve(raw)).toEqualTypeOf<B.AbsoluteUrl>();
// href is writable: reading it gives the brand, and assigning to it takes any string.
expectTypeOf(location.href).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(new URL(raw).href).toEqualTypeOf<B.AbsoluteUrl>();
location.href = raw;
new URL(raw).href = raw;
location.href += "#a";
// @ts-expect-error TS2322: a number is no more assignable than before
location.href = 1;
// writable, and not what the browser serialized: the rest of a URL stays plain
expectTypeOf(new URL(raw).pathname).not.toExtend<B.AbsoluteUrl>();
// "" for an <a> without an href, and the attribute as written when it doesn't parse
expectTypeOf(document.createElement("a").href).not.toExtend<B.AbsoluteUrl>();
// A URL built by hand needs a branded href, as it needs a branded origin.
// a plain string is not an AbsoluteUrl
expectTypeOf({ ...new URL(raw), href: raw }).not.toExtend<URL>();
expectTypeOf(CSS.escape(raw)).toEqualTypeOf<B.CssIdentifier>();

declare const canvas: HTMLCanvasElement;
expectTypeOf(canvas.toDataURL()).toEqualTypeOf<B.DataUrl>();
declare const webp: B.MimeType;
expectTypeOf(canvas.toDataURL(webp, 0.8)).toExtend<B.AbsoluteUrl>();
// @ts-expect-error TS2345: the type is a MimeType
canvas.toDataURL("image/webp");
canvas.toBlob(() => {}, webp);
// @ts-expect-error TS2345: the type is a MimeType
canvas.toBlob(() => {}, "image/webp");
expectTypeOf(document.contentType).toEqualTypeOf<B.MimeEssence>();
expectTypeOf(document.contentType).toExtend<B.MimeType>();
expectTypeOf(MediaSource.isTypeSupported(webp)).toEqualTypeOf<boolean>();
// @ts-expect-error TS2345: the type is a MimeType
MediaSource.isTypeSupported(raw);
// @ts-expect-error TS2345: the type is a MimeType
MediaRecorder.isTypeSupported(raw);
// @ts-expect-error TS2345: the type is a MimeType
void ImageDecoder.isTypeSupported(raw);
declare const decoder: ImageDecoder;
expectTypeOf(decoder.type).toEqualTypeOf<B.MimeType>();
expectTypeOf<ImageEncodeOptions["type"]>().toEqualTypeOf<B.MimeType | undefined>();
expectTypeOf(new Blob().type).not.toExtend<B.MimeType>();
expectTypeOf(new URL(raw).toString()).not.toExtend<B.DataUrl>();
expectTypeOf(performance.getEntriesByType("resource")[0]?.transferSize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(entryList.getEntriesByType("resource")[0]?.decodedBodySize).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(performance.getEntriesByType("resource")[0]?.startTime).toEqualTypeOf<
	B.PerformanceTimestamp | undefined
>();
// a status code
expectTypeOf(performance.getEntriesByType("resource")[0]?.responseStatus).not.toExtend<B.Bytes | undefined>();
declare const audioContext: AudioContext;
expectTypeOf(audioContext.getOutputTimestamp().contextTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(audioContext.getOutputTimestamp().performanceTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
declare const delay: B.Milliseconds;
const timer = window.setTimeout(() => {}, delay);
expectTypeOf(timer).toEqualTypeOf<B.TimerId>();
expectTypeOf(self.setInterval(() => {}, delay)).toEqualTypeOf<B.TimerId>();
expectTypeOf(window.setTimeout(() => {})).toEqualTypeOf<B.TimerId>();
// @ts-expect-error TS2769: the delay is Milliseconds
window.setTimeout(() => {}, 100);
// @ts-expect-error TS2345: the delay is Milliseconds
setInterval(() => {}, 100);
expectTypeOf(setTimeout(() => {}, delay)).toEqualTypeOf<number>();
window.clearTimeout(timer);
window.clearInterval(undefined);
// window is also globalThis, whose clearTimeout() stays plain, so the method's own type shows it
declare const scope: WindowOrWorkerGlobalScope;
// @ts-expect-error TS2345: takes what setTimeout() returned
scope.clearTimeout(1);
expectTypeOf(requestAnimationFrame(() => {})).toEqualTypeOf<B.AnimationFrameId>();
expectTypeOf(window.requestAnimationFrame(() => {})).toEqualTypeOf<B.AnimationFrameId>();
expectTypeOf(requestIdleCallback(() => {})).toEqualTypeOf<B.IdleCallbackId>();
expectTypeOf(window.requestIdleCallback(() => {})).toEqualTypeOf<B.IdleCallbackId>();
expectTypeOf(requestAnimationFrame(() => {})).not.toExtend<B.TimerId>();
cancelAnimationFrame(requestAnimationFrame(() => {}));
window.cancelAnimationFrame(window.requestAnimationFrame(() => {}));
// @ts-expect-error TS2345: takes what requestAnimationFrame() returned
cancelAnimationFrame(1);
cancelIdleCallback(requestIdleCallback(() => {}));
window.cancelIdleCallback(window.requestIdleCallback(() => {}, { timeout: delay }));
// @ts-expect-error TS2345: takes what requestIdleCallback() returned
window.cancelIdleCallback(1);
declare const idleOptions: IdleRequestOptions;
expectTypeOf(idleOptions.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
document.body.animate([], delay);
// @ts-expect-error TS2345: a number of options is a duration in Milliseconds
document.body.animate([], 300);
declare const optionalTiming: OptionalEffectTiming;
expectTypeOf(optionalTiming.duration).toEqualTypeOf<B.Milliseconds | string | undefined>();
declare const headers: Headers;
for (const [name] of headers) expectTypeOf(name).toEqualTypeOf<B.LowercaseHeaderName>();
expectTypeOf([...headers.keys()]).toExtend<B.HeaderName[]>();
expectTypeOf([...headers.entries()][0]?.[0]).toEqualTypeOf<B.LowercaseHeaderName | undefined>();
expectTypeOf([...headers.values()]).not.toExtend<B.HeaderName[]>();
expectTypeOf(CSS.escape(raw)).not.toExtend<B.RegExpSource>();

expectTypeOf(performance.timeOrigin).toEqualTypeOf<B.EpochMilliseconds>();
declare const anyEntry: PerformanceEntry;
expectTypeOf(anyEntry.duration).toEqualTypeOf<B.Milliseconds>();
// a mark's name is the caller's string
expectTypeOf(anyEntry.name).not.toExtend<B.AbsoluteUrl>();
declare const resource: PerformanceResourceTiming;
expectTypeOf(resource.name).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(resource.connectEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.connectStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.domainLookupEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.domainLookupStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.fetchStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.redirectEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.redirectStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.requestStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.responseStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.secureConnectionStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.finalResponseHeadersStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.firstInterimResponseStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.responseEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.workerStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(resource.transferSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(resource.encodedBodySize).toEqualTypeOf<B.Bytes>();
expectTypeOf(resource.decodedBodySize).toEqualTypeOf<B.Bytes>();
// a status code isn't a timestamp
expectTypeOf(resource.responseStatus).not.toExtend<B.PerformanceTimestamp>();
declare const eventTiming: PerformanceEventTiming;
expectTypeOf(eventTiming.processingStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(eventTiming.processingEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(eventTiming.interactionId).toEqualTypeOf<B.InteractionId | 0>();
// 0 for an event that is no part of an interaction
expectTypeOf(eventTiming.interactionId).not.toExtend<B.InteractionId>();
declare const pointerEvent: PointerEvent;
// a pointer id is no interaction id
expectTypeOf(pointerEvent.pointerId).not.toExtend<B.InteractionId>();
declare const playbackQuality: VideoPlaybackQuality;
expectTypeOf(playbackQuality.creationTime).toEqualTypeOf<B.PerformanceTimestamp>();
declare const serverTiming: PerformanceServerTiming;
expectTypeOf(serverTiming.duration).toEqualTypeOf<B.Milliseconds>();
declare const event: Event;
expectTypeOf(event.timeStamp).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(new Blob([raw]).size).toEqualTypeOf<B.Bytes>();
expectTypeOf(new File([raw], "a.txt").size).toEqualTypeOf<B.Bytes>();
// the caller passes lastModified
expectTypeOf(new File([raw], "a.txt").lastModified).not.toExtend<B.EpochMilliseconds>();
declare const channel: RTCDataChannel;
expectTypeOf(channel.bufferedAmount).toEqualTypeOf<B.Bytes>();
expectTypeOf(channel.maxPacketLifeTime).toEqualTypeOf<B.Milliseconds | null>();
// a count of retransmissions
expectTypeOf(channel.maxRetransmits).not.toExtend<B.Milliseconds | null>();
declare const candidate: RTCIceCandidate;
expectTypeOf(candidate.port).toEqualTypeOf<B.Port | null>();
expectTypeOf(candidate.relatedPort).toEqualTypeOf<B.Port | null>();
expectTypeOf(candidate.sdpMLineIndex).toEqualTypeOf<B.SafeInteger | null>();
// a port can be missing
expectTypeOf(candidate.port).not.toExtend<B.Port>();
declare const iceError: RTCPeerConnectionIceErrorEvent;
expectTypeOf(iceError.port).toEqualTypeOf<B.Port | null>();
declare const rtcCertificate: RTCCertificate;
expectTypeOf(rtcCertificate.expires).toEqualTypeOf<B.EpochMilliseconds>();
declare const subscription: PushSubscription;
expectTypeOf(subscription.endpoint).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(subscription.expirationTime).toEqualTypeOf<B.EpochMilliseconds | null>();
declare const credential: PublicKeyCredential;
expectTypeOf(credential.id).toEqualTypeOf<B.Base64Url>();
declare const otherCredential: Credential;
// only a PublicKeyCredential's id is base64url
expectTypeOf(otherCredential.id).not.toExtend<B.Base64Url>();
expectTypeOf(document.URL).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(document.documentURI).toEqualTypeOf<B.AbsoluteUrl>();
declare const serviceWorker: ServiceWorker;
expectTypeOf(serviceWorker.scriptURL).toEqualTypeOf<B.AbsoluteUrl>();
declare const registration: ServiceWorkerRegistration;
expectTypeOf(registration.scope).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(document.body.baseURI).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(document.referrer).toEqualTypeOf<B.AbsoluteUrl | "">();
// empty without a referrer
expectTypeOf(document.referrer).not.toExtend<B.AbsoluteUrl>();
const origin = new URL(raw).origin;
expectTypeOf(origin).toEqualTypeOf<B.Origin | "null">();
// an opaque origin is the string "null"
expectTypeOf(origin).not.toExtend<B.Origin>();
if (origin !== "null") expectTypeOf(origin).toEqualTypeOf<B.Origin>();
expectTypeOf(location.origin).toEqualTypeOf<B.Origin | "null">();
// an origin isn't a URL
expectTypeOf(location.origin).not.toExtend<B.AbsoluteUrl | "null">();
declare const anchor: HTMLAnchorElement;
// "" when the href is missing or invalid
expectTypeOf(anchor.origin).not.toExtend<B.Origin | "null">();
expectTypeOf(audioContext.currentTime).toEqualTypeOf<B.Seconds>();
expectTypeOf(audioContext.baseLatency).toEqualTypeOf<B.Seconds>();
expectTypeOf(audioContext.outputLatency).toEqualTypeOf<B.Seconds>();
declare const media: HTMLVideoElement;
expectTypeOf(media.duration).toEqualTypeOf<B.Seconds | B.NaN>();
// NaN before the metadata loads
expectTypeOf(media.duration).not.toExtend<B.Seconds>();
const duration = media.duration;
if (!Number.isNaN(duration)) expectTypeOf(duration).toEqualTypeOf<B.Seconds>();
expectTypeOf(media.currentTime).toEqualTypeOf<B.Seconds>();
media.currentTime = media.currentTime;
// @ts-expect-error TS2322: assigning takes the brand
media.currentTime = 1;
declare const audioData: AudioData;
expectTypeOf(audioData.duration).toEqualTypeOf<B.Microseconds>();
expectTypeOf(frame.duration).toEqualTypeOf<B.Microseconds | null>();
declare const audioChunk: EncodedAudioChunk;
declare const videoChunk: EncodedVideoChunk;
expectTypeOf(audioChunk.duration).toEqualTypeOf<B.Microseconds | null>();
expectTypeOf(videoChunk.duration).toEqualTypeOf<B.Microseconds | null>();
// microseconds, not seconds
expectTypeOf(videoChunk.duration).not.toExtend<B.Seconds | null>();
// A presentation timestamp can be the caller's number too, and is microseconds either way.
expectTypeOf(frame.timestamp).toEqualTypeOf<B.Microseconds>();
expectTypeOf(audioData.timestamp).toEqualTypeOf<B.Microseconds>();
expectTypeOf(audioChunk.timestamp).toEqualTypeOf<B.Microseconds>();
expectTypeOf(videoChunk.timestamp).toEqualTypeOf<B.Microseconds>();
// microseconds, not seconds
expectTypeOf(frame.timestamp).not.toExtend<B.Seconds>();
expectTypeOf(media.currentSrc).toEqualTypeOf<B.AbsoluteUrl | "">();
// empty before a source is chosen
expectTypeOf(media.currentSrc).not.toExtend<B.AbsoluteUrl>();
// empty without a src attribute, and the attribute itself when it isn't a valid URL
expectTypeOf(media.src).not.toExtend<B.AbsoluteUrl>();
declare const motion: DeviceMotionEvent;
expectTypeOf(motion.interval).toEqualTypeOf<B.Milliseconds>();
declare const destination: NavigationDestination;
expectTypeOf(destination.url).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(destination.index).toEqualTypeOf<B.SafeInteger>();
declare const historyEntry: NavigationHistoryEntry;
expectTypeOf(historyEntry.url).toEqualTypeOf<B.AbsoluteUrl | null>();
expectTypeOf(historyEntry.index).toEqualTypeOf<B.SafeInteger>();
// -1 for an entry that has left the history
expectTypeOf(historyEntry.index).not.toExtend<B.ZeroBased>();
// null when a referrer policy hides another document's URL
expectTypeOf(historyEntry.url).not.toExtend<B.AbsoluteUrl>();

// The deprecated navigation timings, which count from the Unix epoch.
const timing = performance.timing;
expectTypeOf(timing.connectEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.connectStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domComplete).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domContentLoadedEventEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domContentLoadedEventStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domInteractive).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domLoading).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domainLookupEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.domainLookupStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.fetchStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.loadEventEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.loadEventStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.navigationStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.redirectEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.redirectStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.requestStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.responseEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.responseStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.secureConnectionStart).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.unloadEventEnd).toEqualTypeOf<B.EpochMilliseconds>();
expectTypeOf(timing.unloadEventStart).toEqualTypeOf<B.EpochMilliseconds>();
// since the Unix epoch, not the time origin
expectTypeOf(timing.fetchStart).not.toExtend<B.PerformanceTimestamp>();
expectTypeOf(performance.navigation.redirectCount).toEqualTypeOf<B.SafeInteger>();
declare const navigationTiming: PerformanceNavigationTiming;
expectTypeOf(navigationTiming.redirectCount).toEqualTypeOf<B.SafeInteger>();
// The navigation's milestones, typed through the DOMHighResTimeStamp alias upstream.
expectTypeOf(navigationTiming.domComplete).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.domContentLoadedEventEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.domContentLoadedEventStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.domInteractive).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.loadEventEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.loadEventStart).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.unloadEventEnd).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(navigationTiming.unloadEventStart).toEqualTypeOf<B.PerformanceTimestamp>();
// since the time origin, not the Unix epoch
expectTypeOf(navigationTiming.domComplete).not.toExtend<B.EpochMilliseconds>();
expectTypeOf(performance.interactionCount).toEqualTypeOf<B.SafeInteger>();
declare const largestPaint: LargestContentfulPaint;
expectTypeOf(largestPaint.url).toEqualTypeOf<B.AbsoluteUrl | "">();
expectTypeOf(largestPaint.loadTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(largestPaint.renderTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(largestPaint.paintTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(largestPaint.presentationTime).toEqualTypeOf<B.PerformanceTimestamp | null>();
declare const paint: PerformancePaintTiming;
expectTypeOf(paint.paintTime).toEqualTypeOf<B.PerformanceTimestamp>();
// null where the browser doesn't expose the time
expectTypeOf(paint.presentationTime).not.toExtend<B.PerformanceTimestamp>();
declare const position: GeolocationPosition;
expectTypeOf(position.timestamp).toEqualTypeOf<B.EpochMilliseconds>();
// since the Unix epoch
expectTypeOf(position.timestamp).not.toExtend<B.PerformanceTimestamp>();
declare const intersection: IntersectionObserverEntry;
// a script can construct the entry with any time
expectTypeOf(intersection.time).not.toExtend<B.PerformanceTimestamp>();
declare const recorded: BlobEvent;
// a script can construct the event, and browsers differ on what the time counts from
expectTypeOf(recorded.timecode).not.toExtend<B.PerformanceTimestamp>();
// empty when the largest paint is text
expectTypeOf(largestPaint.url).not.toExtend<B.AbsoluteUrl>();
// an area in pixels
expectTypeOf(largestPaint.size).not.toExtend<B.Bytes>();

declare const xhr: XMLHttpRequest;
expectTypeOf(xhr.responseURL).toEqualTypeOf<B.AbsoluteUrl | "">();
// empty until a response arrives
expectTypeOf(xhr.responseURL).not.toExtend<B.AbsoluteUrl>();
declare const sheet: CSSStyleSheet;
expectTypeOf(sheet.href).toEqualTypeOf<B.AbsoluteUrl | null>();
declare const importRule: CSSImportRule;
// as the rule spells it, which can be relative
expectTypeOf(importRule.href).not.toExtend<B.AbsoluteUrl>();
declare const image: HTMLImageElement;
// a source that doesn't parse is kept as written
expectTypeOf(image.currentSrc).not.toExtend<B.AbsoluteUrl | "">();
expectTypeOf(navigator.language).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(navigator.languages).toEqualTypeOf<readonly B.UnicodeCanonicalizedLocaleIdentifier[]>();
// the caller's string
expectTypeOf(new Notification(raw).lang).not.toExtend<B.UnicodeCanonicalizedLocaleIdentifier>();

declare const datagrams: WebTransportDatagramDuplexStream;
expectTypeOf(datagrams.maxDatagramSize).toEqualTypeOf<B.Bytes>();
// a count of datagrams
expectTypeOf(datagrams.incomingHighWaterMark).not.toExtend<B.Bytes>();
declare const sctp: RTCSctpTransport;
// Infinity when the peer takes a message of any size
expectTypeOf(sctp.maxMessageSize).not.toExtend<B.Bytes>();
declare const byteController: ReadableByteStreamController;
// negative past the high water mark, which can be a fraction
expectTypeOf(byteController.desiredSize).not.toExtend<B.Bytes | null>();
declare const limits: GPUSupportedLimits;
expectTypeOf(limits.maxBufferSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.maxUniformBufferBindingSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.maxStorageBufferBindingSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.maxComputeWorkgroupStorageSize).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.maxColorAttachmentBytesPerSample).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.maxVertexBufferArrayStride).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.minUniformBufferOffsetAlignment).toEqualTypeOf<B.Bytes>();
expectTypeOf(limits.minStorageBufferOffsetAlignment).toEqualTypeOf<B.Bytes>();
// a count of bind groups
expectTypeOf(limits.maxBindGroups).not.toExtend<B.Bytes>();

declare const animationEvent: AnimationEvent;
expectTypeOf(animationEvent.elapsedTime).toEqualTypeOf<B.Seconds>();
declare const transitionEvent: TransitionEvent;
expectTypeOf(transitionEvent.elapsedTime).toEqualTypeOf<B.Seconds>();
declare const audioProcessing: AudioProcessingEvent;
expectTypeOf(audioProcessing.playbackTime).toEqualTypeOf<B.Seconds>();
declare const utterance: SpeechSynthesisEvent;
expectTypeOf(utterance.charIndex).toEqualTypeOf<B.SafeInteger>();
// seconds by the specification, and milliseconds in browsers that predate it
expectTypeOf(utterance.elapsedTime).not.toExtend<B.Seconds>();

// Counts and indexes that Web IDL makes integers.
declare const analyser: AnalyserNode;
expectTypeOf(analyser.frequencyBinCount).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(analyser.fftSize).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(audioContext.destination.maxChannelCount).toEqualTypeOf<B.SafeInteger>();
declare const imageTrack: ImageTrack;
expectTypeOf(imageTrack.frameCount).toEqualTypeOf<B.SafeInteger>();
// Infinity for an image that loops forever
expectTypeOf(imageTrack.repetitionCount).not.toExtend<B.SafeInteger>();
declare const imageTracks: ImageTrackList;
expectTypeOf(imageTracks.selectedIndex).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(document.childElementCount).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(document.body.childElementCount).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(getSelection()?.rangeCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(navigator.getGamepads()[0]?.index).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(navigator.getGamepads()[0]?.timestamp).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
declare const gpuBuffer: GPUBuffer;
expectTypeOf(gpuBuffer.size).toEqualTypeOf<B.Bytes>();
declare const querySet: GPUQuerySet;
expectTypeOf(querySet.count).toEqualTypeOf<B.Uint32>();
declare const texture: GPUTexture;
expectTypeOf(texture.mipLevelCount).toEqualTypeOf<B.Uint32>();
expectTypeOf(texture.sampleCount).toEqualTypeOf<B.Uint32>();
// pixels, which have no brand
expectTypeOf(texture.width).not.toExtend<B.SafeInteger>();
declare const gl: WebGL2RenderingContext;
declare const program: WebGLProgram;
expectTypeOf(gl.getUniformBlockIndex(program, raw)).toEqualTypeOf<B.Uint32>();
// a location is an object
expectTypeOf(gl.getUniformLocation(program, raw)).not.toExtend<B.SafeInteger>();
declare const activeInfo: WebGLActiveInfo;
// a count of elements of the variable's type
expectTypeOf(activeInfo.size).not.toExtend<B.Bytes>();
declare const option: HTMLOptionElement;
expectTypeOf(option.index).toEqualTypeOf<B.SafeInteger>();
declare const cell: HTMLTableCellElement;
expectTypeOf(cell.cellIndex).toEqualTypeOf<B.SafeInteger>();
declare const row: HTMLTableRowElement;
expectTypeOf(row.rowIndex).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(row.sectionRowIndex).toEqualTypeOf<B.SafeInteger>();
declare const recognition: SpeechRecognitionEvent;
expectTypeOf(recognition.resultIndex).toEqualTypeOf<B.SafeInteger>();
declare const select: HTMLSelectElement;
// -1 when nothing is selected
expectTypeOf(select.selectedIndex).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(select.options.selectedIndex).toEqualTypeOf<B.SafeInteger>();

// Writable properties and dictionaries: the brand types reading and assigning.
declare const effect: EffectTiming;
expectTypeOf(effect.delay).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(effect.endDelay).toEqualTypeOf<B.Milliseconds | undefined>();
declare const optionalEffect: OptionalEffectTiming;
expectTypeOf(optionalEffect.delay).toEqualTypeOf<B.Milliseconds | undefined>();
declare const ms: B.Milliseconds;
document.body.animate([], { delay: ms, endDelay: ms });
// @ts-expect-error TS2322: a plain number isn't Milliseconds
document.body.animate([], { delay: 100 });
declare const marquee: HTMLMarqueeElement;
expectTypeOf(marquee.scrollDelay).toEqualTypeOf<B.Milliseconds>();
declare const mediaPosition: MediaPositionState;
expectTypeOf(mediaPosition.duration).toEqualTypeOf<B.Seconds | undefined>();
declare const source: MediaSource;
expectTypeOf(source.duration).toEqualTypeOf<B.Seconds | B.NaN>();
declare const creationJson: PublicKeyCredentialCreationOptionsJSON;
expectTypeOf(creationJson.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
declare const requestJson: PublicKeyCredentialRequestOptionsJSON;
expectTypeOf(requestJson.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
declare const assertionJson: AuthenticatorAssertionResponseJSON;
expectTypeOf(assertionJson.clientDataJSON).toEqualTypeOf<B.Base64Url>();
declare const attestationJson: AuthenticatorAttestationResponseJSON;
expectTypeOf(attestationJson.clientDataJSON).toEqualTypeOf<B.Base64Url>();
declare const stats: RTCStats;
expectTypeOf(stats.timestamp).toEqualTypeOf<B.EpochMilliseconds>();
declare const inbound: RTCInboundRtpStreamStats;
expectTypeOf(inbound.jitterBufferDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.jitterBufferMinimumDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.jitterBufferTargetDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalFreezesDuration).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalInterFrameDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalPausesDuration).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalProcessingDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalSamplesDuration).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalAssemblyTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.totalDecodeTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(inbound.bytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(inbound.fecBytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(inbound.headerBytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(inbound.retransmittedBytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(inbound.firCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(inbound.freezeCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(inbound.jitterBufferEmittedCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(inbound.nackCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(inbound.pauseCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(inbound.pliCount).toEqualTypeOf<B.SafeInteger | undefined>();
declare const outbound: RTCOutboundRtpStreamStats;
expectTypeOf(outbound.totalPacketSendDelay).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(outbound.totalEncodeTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(outbound.headerBytesSent).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(outbound.retransmittedBytesSent).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(outbound.totalEncodedBytesTarget).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(outbound.firCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(outbound.nackCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(outbound.pliCount).toEqualTypeOf<B.SafeInteger | undefined>();
expectTypeOf(outbound.bytesSent).toEqualTypeOf<B.Bytes | undefined>();
declare const transportStats: RTCTransportStats;
expectTypeOf(transportStats.bytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(transportStats.bytesSent).toEqualTypeOf<B.Bytes | undefined>();
declare const pair: RTCIceCandidatePairStats;
expectTypeOf(pair.bytesDiscardedOnSend).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(pair.bytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(pair.bytesSent).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(pair.currentRoundTripTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(pair.totalRoundTripTime).toEqualTypeOf<B.Seconds | undefined>();
declare const receiver: RTCRtpReceiver;
expectTypeOf(receiver.jitterBufferTarget).toEqualTypeOf<B.Milliseconds | null>();
for (const contributor of receiver.getContributingSources())
	expectTypeOf(contributor.rtpTimestamp).toEqualTypeOf<B.Uint32>();
declare const frameMetadata: RTCEncodedFrameMetadata;
expectTypeOf(frameMetadata.rtpTimestamp).toEqualTypeOf<B.Uint32 | undefined>();
declare const videoFrameMetadata: RTCEncodedVideoFrameMetadata;
expectTypeOf(videoFrameMetadata.timestamp).toEqualTypeOf<B.Microseconds | undefined>();
expectTypeOf(videoFrameMetadata.spatialIndex).toEqualTypeOf<B.ZeroBased | undefined>();
expectTypeOf(videoFrameMetadata.temporalIndex).toEqualTypeOf<B.ZeroBased | undefined>();
for (const extension of RTCRtpSender.getCapabilities("video")?.headerExtensions ?? [])
	expectTypeOf(extension.uri).toEqualTypeOf<B.AbsoluteUrl>();
declare const frameVideo: HTMLVideoElement;
frameVideo.requestVideoFrameCallback((_now, metadata) => {
	expectTypeOf(metadata.captureTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
	expectTypeOf(metadata.expectedDisplayTime).toEqualTypeOf<B.PerformanceTimestamp>();
	expectTypeOf(metadata.presentationTime).toEqualTypeOf<B.PerformanceTimestamp>();
	expectTypeOf(metadata.receiveTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
	expectTypeOf(metadata.mediaTime).toEqualTypeOf<B.Seconds>();
	expectTypeOf(metadata.processingDuration).toEqualTypeOf<B.Seconds | undefined>();
	expectTypeOf(metadata.rtpTimestamp).toEqualTypeOf<B.Uint32 | undefined>();
});
declare const transportConnection: WebTransportConnectionStats;
expectTypeOf(transportConnection.bytesReceived).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(transportConnection.minRtt).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(transportConnection.rttVariation).toEqualTypeOf<B.Milliseconds | undefined>();
expectTypeOf(transportConnection.smoothedRtt).toEqualTypeOf<B.Milliseconds | undefined>();
declare const receiveStream: WebTransportReceiveStreamStats;
expectTypeOf(receiveStream.bytesRead).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(receiveStream.bytesReceived).toEqualTypeOf<B.Bytes | undefined>();
declare const sendStream: WebTransportSendStreamStats;
expectTypeOf(sendStream.bytesAcknowledged).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(sendStream.bytesSent).toEqualTypeOf<B.Bytes | undefined>();
expectTypeOf(sendStream.bytesWritten).toEqualTypeOf<B.Bytes | undefined>();
declare const bufferBinding: GPUBufferBinding;
expectTypeOf(bufferBinding.size).toEqualTypeOf<B.Bytes | undefined>();
declare const bindingLayout: GPUBufferBindingLayout;
expectTypeOf(bindingLayout.minBindingSize).toEqualTypeOf<B.Bytes | undefined>();
declare const copyLayout: GPUTexelCopyBufferLayout;
expectTypeOf(copyLayout.bytesPerRow).toEqualTypeOf<B.Bytes | undefined>();
declare const multisample: GPUMultisampleState;
expectTypeOf(multisample.count).toEqualTypeOf<B.Uint32 | undefined>();
declare const passLayout: GPURenderPassLayout;
expectTypeOf(passLayout.sampleCount).toEqualTypeOf<B.Uint32 | undefined>();
declare const computeWrites: GPUComputePassTimestampWrites;
expectTypeOf(computeWrites.beginningOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
expectTypeOf(computeWrites.endOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
declare const renderWrites: GPURenderPassTimestampWrites;
expectTypeOf(renderWrites.beginningOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
expectTypeOf(renderWrites.endOfPassWriteIndex).toEqualTypeOf<B.ZeroBased | undefined>();
declare const byteSource: UnderlyingByteSource;
expectTypeOf(byteSource.autoAllocateChunkSize).toEqualTypeOf<B.Bytes | undefined>();
declare const underlying: UnderlyingSource;
expectTypeOf(underlying.autoAllocateChunkSize).toEqualTypeOf<B.Bytes | undefined>();
declare const amount: PaymentCurrencyAmount;
expectTypeOf(amount.currency).toEqualTypeOf<B.CurrencyCode>();
declare const subscriptionJson: PushSubscriptionJSON;
expectTypeOf(subscriptionJson.expirationTime).toEqualTypeOf<B.EpochMilliseconds | null | undefined>();
declare const report: Report;
expectTypeOf(report.url).toEqualTypeOf<B.AbsoluteUrl | undefined>();
// DOM and @types/node merge ImportMeta, so its url stays plain
declare const meta: ImportMeta;
expectTypeOf(meta.url).toEqualTypeOf<string>();
declare const audioNode: AudioNode;
expectTypeOf(audioNode.channelCount).toEqualTypeOf<B.SafeInteger>();
declare const bufferSource: AudioBufferSourceNode;
expectTypeOf(bufferSource.loopStart).toEqualTypeOf<B.Seconds>();
expectTypeOf(bufferSource.loopEnd).toEqualTypeOf<B.Seconds>();
declare const audioTimestamp: AudioTimestamp;
expectTypeOf(audioTimestamp.contextTime).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(audioTimestamp.performanceTime).toEqualTypeOf<B.PerformanceTimestamp | undefined>();
declare const sessionAction: MediaSessionActionDetails;
expectTypeOf(sessionAction.seekTime).toEqualTypeOf<B.Seconds | undefined>();
declare const sourceBuffer: SourceBuffer;
expectTypeOf(sourceBuffer.appendWindowStart).toEqualTypeOf<B.Seconds>();
expectTypeOf(sourceBuffer.appendWindowEnd).toEqualTypeOf<B.Seconds>();
declare const cue: TextTrackCue;
expectTypeOf(cue.startTime).toEqualTypeOf<B.Seconds>();
expectTypeOf(cue.endTime).toEqualTypeOf<B.Seconds>();
declare const orderedList: HTMLOListElement;
expectTypeOf(orderedList.start).toEqualTypeOf<B.SafeInteger>();
declare const textInput: HTMLInputElement;
expectTypeOf(textInput.selectionStart).toEqualTypeOf<B.ZeroBased | null>();
expectTypeOf(textInput.selectionEnd).toEqualTypeOf<B.ZeroBased | null>();
declare const textArea: HTMLTextAreaElement;
expectTypeOf(textArea.selectionStart).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(textArea.selectionEnd).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(document.body.tabIndex).toEqualTypeOf<B.SafeInteger>();
declare const timedRequest: XMLHttpRequest;
expectTypeOf(timedRequest.timeout).toEqualTypeOf<B.Milliseconds>();
// @ts-expect-error TS2322: assigning takes the brand
timedRequest.timeout = 5000;

// Durations, times and ports the caller passes in.
declare const at: B.Seconds;
declare const micros: B.Microseconds;
const chunkData = new Uint8Array(8);
const gain = audioContext.createGain().gain;
gain.setValueAtTime(1, at);
gain.linearRampToValueAtTime(0, at);
gain.exponentialRampToValueAtTime(0.01, at);
gain.setTargetAtTime(0, at, at);
gain.cancelScheduledValues(at);
gain.cancelAndHoldAtTime(at);
// @ts-expect-error TS2345: on the context's clock, in Seconds
gain.setValueAtTime(1, 0.5);
const scheduledSource = audioContext.createBufferSource();
scheduledSource.start(at, at, at);
scheduledSource.stop(at);
audioContext.createOscillator().start(at);
// @ts-expect-error TS2345: in Seconds
scheduledSource.start(1);
audioContext.createDelay(at);
new DelayNode(audioContext, { delayTime: at, maxDelayTime: at });
await new OfflineAudioContext(1, 44100, 44100).suspend(at);
video.fastSeek(at);
// @ts-expect-error TS2345: in Seconds
video.fastSeek(10);
navigator.geolocation.getCurrentPosition(() => {}, null, { timeout: delay, maximumAge: delay });
// @ts-expect-error TS2322: takes Milliseconds
navigator.geolocation.getCurrentPosition(() => {}, null, { timeout: 5000 });
const publicKeyRequest: PublicKeyCredentialRequestOptions = { challenge: chunkData, timeout: delay };
expectTypeOf(publicKeyRequest.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
declare const creation: PublicKeyCredentialCreationOptions;
expectTypeOf(creation.timeout).toEqualTypeOf<B.Milliseconds | undefined>();
const postTask: SchedulerPostTaskOptions = { delay };
expectTypeOf(postTask.delay).toEqualTypeOf<B.Milliseconds | undefined>();
const rumble: GamepadEffectParameters = { duration: delay, startDelay: delay };
expectTypeOf(rumble.startDelay).toEqualTypeOf<B.Milliseconds | undefined>();
new DeviceMotionEvent("devicemotion", { interval: delay });
declare const dtmf: RTCDTMFSender;
dtmf.insertDTMF("123", delay, delay);
// @ts-expect-error TS2345: takes Milliseconds
dtmf.insertDTMF("123", 100);
declare const icePort: B.Port;
new RTCPeerConnectionIceErrorEvent("icecandidateerror", { errorCode: 701, port: icePort });
new DocumentTimeline({ originTime: performance.now() });
const cookie: CookieInit = { name: "a", value: "b", expires: Date.now() };
expectTypeOf(cookie.expires).toEqualTypeOf<B.EpochMilliseconds | null | undefined>();
new AnimationEvent("animationend", { elapsedTime: at });
new TransitionEvent("transitionend", { elapsedTime: at });
// @ts-expect-error TS2322: in Seconds
new TransitionEvent("transitionend", { elapsedTime: 0.3 });
new EncodedVideoChunk({ type: "key", timestamp: micros, duration: micros, data: chunkData });
new EncodedAudioChunk({ type: "key", timestamp: micros, data: chunkData });
new VideoFrame(canvas, { timestamp: micros, duration: micros });
const frameInit: VideoFrameBufferInit = { format: "RGBA", codedWidth: 1, codedHeight: 1, timestamp: micros };
expectTypeOf(frameInit.duration).toEqualTypeOf<B.Microseconds | undefined>();
const audioInit: AudioDataInit = {
	format: "f32",
	sampleRate: 48000,
	numberOfFrames: 1,
	numberOfChannels: 1,
	timestamp: micros,
	data: chunkData,
};
expectTypeOf(audioInit.timestamp).toEqualTypeOf<B.Microseconds>();
// @ts-expect-error TS2322: in Microseconds
new EncodedAudioChunk({ type: "key", timestamp: 0, data: chunkData });
const opus: OpusEncoderConfig = { frameDuration: micros };
expectTypeOf(opus.frameDuration).toEqualTypeOf<B.Microseconds | undefined>();

// Sizes the caller passes in.
declare const byteCount: B.Bytes;
declare const byobRequest: ReadableStreamBYOBRequest;
byobRequest.respond(byteCount);
// @ts-expect-error TS2345: takes Bytes
byobRequest.respond(8);
declare const writable: FileSystemWritableFileStream;
await writable.truncate(byteCount);
await writable.write({ type: "truncate", size: byteCount });
const serial: SerialOptions = { baudRate: 9600, bufferSize: byteCount };
expectTypeOf(serial.bufferSize).toEqualTypeOf<B.Bytes | undefined>();

// Timer delays, and the statics of a global declared with a type literal.
declare const timerDelay: B.Milliseconds;
expectTypeOf(setTimeout(() => {}, timerDelay)).toEqualTypeOf<number>();
expectTypeOf(setInterval(() => {}, timerDelay)).toEqualTypeOf<number>();
// @ts-expect-error TS2345: takes Milliseconds
setTimeout(() => {}, 1000);
// @ts-expect-error TS2345: takes Milliseconds
setInterval(() => {}, 1000);
expectTypeOf(AbortSignal.timeout(timerDelay)).toEqualTypeOf<AbortSignal>();
// @ts-expect-error TS2345: takes Milliseconds
AbortSignal.timeout(1000);
declare const midiOutput: MIDIOutput;
midiOutput.send([0x90, 60, 127], performance.now());
// @ts-expect-error TS2769: takes a PerformanceTimestamp
midiOutput.send([0x90, 60, 127], 0);

declare const curveSeconds: B.Seconds;
declare const curveParam: AudioParam;
curveParam.setValueCurveAtTime([0, 1], curveSeconds, curveSeconds);
curveParam.setValueCurveAtTime(new Set([0, 1]), curveSeconds, curveSeconds);
// @ts-expect-error TS2769: takes Seconds
curveParam.setValueCurveAtTime([0, 1], 0, 1);
declare const svgRoot: SVGSVGElement;
svgRoot.setCurrentTime(curveSeconds);
const channelInit: RTCDataChannelInit = { maxPacketLifeTime: timerDelay };
expectTypeOf(channelInit.maxPacketLifeTime).toEqualTypeOf<B.Milliseconds | undefined>();

// Pointer and geolocation watch ids.
declare const capturedPointer: PointerEvent;
declare const captureTarget: Element;
expectTypeOf(capturedPointer.pointerId).toEqualTypeOf<B.PointerId | -1>();
if (capturedPointer.pointerId !== -1) {
	captureTarget.setPointerCapture(capturedPointer.pointerId);
	expectTypeOf(captureTarget.hasPointerCapture(capturedPointer.pointerId)).toEqualTypeOf<boolean>();
	captureTarget.releasePointerCapture(capturedPointer.pointerId);
}
// @ts-expect-error TS2345: takes a PointerId
captureTarget.setPointerCapture(1);
const pointerInit: PointerEventInit = { pointerId: -1 };
expectTypeOf(pointerInit.pointerId).toEqualTypeOf<B.PointerId | -1 | undefined>();
const watchId = navigator.geolocation.watchPosition(() => {});
expectTypeOf(watchId).toEqualTypeOf<B.GeolocationWatchId>();
navigator.geolocation.clearWatch(watchId);
// @ts-expect-error TS2345: takes a GeolocationWatchId
navigator.geolocation.clearWatch(1);

// `unknown` where upstream says `any`, as @total-typescript/ts-reset does.
declare const response: Response;
expectTypeOf(response.json()).toEqualTypeOf<Promise<unknown>>();
expectTypeOf(localStorage["theme"]).toEqualTypeOf<unknown>();
expectTypeOf(localStorage.getItem("theme")).toEqualTypeOf<string | null>();
localStorage["theme"] = "dark";
declare const store: IDBObjectStore;
expectTypeOf(store.get(1)).toEqualTypeOf<IDBRequest<unknown>>();
expectTypeOf(store.getAll()).toEqualTypeOf<IDBRequest<unknown[]>>();
declare const index: IDBIndex;
expectTypeOf(index.get(1)).toEqualTypeOf<IDBRequest<unknown>>();
expectTypeOf(index.getAll()).toEqualTypeOf<IDBRequest<unknown[]>>();
declare const cursor: IDBCursorWithValue;
expectTypeOf(cursor.value).toEqualTypeOf<unknown>();
declare const range: IDBKeyRange;
expectTypeOf(range.lower).toEqualTypeOf<unknown>();
expectTypeOf(range.upper).toEqualTypeOf<unknown>();
declare const navDestination: NavigationDestination;
expectTypeOf(navDestination.getState()).toEqualTypeOf<unknown>();
declare const entry: NavigationHistoryEntry;
expectTypeOf(entry.getState()).toEqualTypeOf<unknown>();
declare const navigate: NavigateEvent;
expectTypeOf(navigate.info).toEqualTypeOf<unknown>();
expectTypeOf(history.state).toEqualTypeOf<unknown>();
declare const popped: PopStateEvent;
expectTypeOf(popped.state).toEqualTypeOf<unknown>();
expectTypeOf(scheduler.postTask(() => 1)).toEqualTypeOf<Promise<unknown>>();
declare const signal: AbortSignal;
expectTypeOf(signal.reason).toEqualTypeOf<unknown>();
declare const errorEvent: ErrorEvent;
expectTypeOf(errorEvent.error).toEqualTypeOf<unknown>();
declare const rejection: PromiseRejectionEvent;
expectTypeOf(rejection.promise).toEqualTypeOf<Promise<unknown>>();
expectTypeOf(rejection.reason).toEqualTypeOf<unknown>();
declare const form: HTMLFormElement;
expectTypeOf(form["email"]).toEqualTypeOf<unknown>();
expectTypeOf(form.action).toEqualTypeOf<string>();
expectTypeOf(window.opener).toEqualTypeOf<unknown>();
declare const notification: Notification;
expectTypeOf(notification.data).toEqualTypeOf<unknown>();
declare const digital: DigitalCredential;
expectTypeOf(digital.data).toEqualTypeOf<unknown>();
expectTypeOf(digital.toJSON()).toEqualTypeOf<unknown>();
declare const payment: PaymentResponse;
expectTypeOf(payment.details).toEqualTypeOf<unknown>();
expectTypeOf(payment.toJSON()).toEqualTypeOf<unknown>();
declare const methodChange: PaymentMethodChangeEvent;
expectTypeOf(methodChange.methodDetails).toEqualTypeOf<unknown>();
declare const update: PaymentDetailsUpdate;
expectTypeOf(update.paymentMethodErrors).toEqualTypeOf<unknown>();
declare const mark: PerformanceMark;
expectTypeOf(mark.detail).toEqualTypeOf<unknown>();
declare const measure: PerformanceMeasure;
expectTypeOf(measure.detail).toEqualTypeOf<unknown>();
expectTypeOf(performance.toJSON()).toEqualTypeOf<unknown>();
expectTypeOf(new DOMRect().toJSON()).toEqualTypeOf<unknown>();
declare const tag: WebAssembly.Tag;
declare const thrown: WebAssembly.Exception;
expectTypeOf(thrown.getArg(tag, 0)).toEqualTypeOf<unknown>();
declare const table: WebAssembly.Table;
expectTypeOf(table.get(0)).toEqualTypeOf<unknown>();
expectTypeOf<WebAssembly.ValueTypeMap["externref"]>().toEqualTypeOf<unknown>();
declare const xslt: XSLTProcessor;
expectTypeOf(xslt.getParameter(null, "name")).toEqualTypeOf<unknown>();
declare const gl2: WebGL2RenderingContext;
declare const glProgram: WebGLProgram;
declare const glShader: WebGLShader;
declare const uniform: WebGLUniformLocation;
declare const glQuery: WebGLQuery;
declare const glSampler: WebGLSampler;
declare const glSync: WebGLSync;
expectTypeOf(gl2.getBufferParameter(gl2.ARRAY_BUFFER, gl2.BUFFER_SIZE)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getExtension("SOME_EXTENSION")).toEqualTypeOf<unknown>();
// An extension upstream names keeps its type: the fallback stays after its overload.
expectTypeOf(gl2.getExtension("OES_vertex_array_object")).toEqualTypeOf<OES_vertex_array_object | null>();
expectTypeOf(gl2.getFramebufferAttachmentParameter(gl2.FRAMEBUFFER, gl2.COLOR_ATTACHMENT0, 0)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getParameter(gl2.VERSION)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getProgramParameter(glProgram, gl2.LINK_STATUS)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getRenderbufferParameter(gl2.RENDERBUFFER, gl2.RENDERBUFFER_WIDTH)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getShaderParameter(glShader, gl2.COMPILE_STATUS)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getTexParameter(gl2.TEXTURE_2D, gl2.TEXTURE_MAG_FILTER)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getUniform(glProgram, uniform)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getVertexAttrib(0, gl2.CURRENT_VERTEX_ATTRIB)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getActiveUniformBlockParameter(glProgram, 0, gl2.UNIFORM_BLOCK_BINDING)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getActiveUniforms(glProgram, [0], gl2.UNIFORM_TYPE)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getIndexedParameter(gl2.UNIFORM_BUFFER_BINDING, 0)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getInternalformatParameter(gl2.RENDERBUFFER, gl2.RGBA8, gl2.SAMPLES)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getQueryParameter(glQuery, gl2.QUERY_RESULT)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getSamplerParameter(glSampler, gl2.TEXTURE_MIN_FILTER)).toEqualTypeOf<unknown>();
expectTypeOf(gl2.getSyncParameter(glSync, gl2.SYNC_STATUS)).toEqualTypeOf<unknown>();

// No `on*` event handler property gives an `any` result.
type AnyResults<T> = {
	[K in keyof T & `on${string}`]-?: NonNullable<T[K]> extends (...args: never) => infer R
		? 0 extends 1 & R
			? K
			: never
		: never;
}[keyof T & `on${string}`];
expectTypeOf<AnyResults<Performance>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCDataChannel>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Document>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ServiceWorker>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ServiceWorkerRegistration>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<NavigationHistoryEntry>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<XMLHttpRequest>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<BaseAudioContext>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<HTMLMediaElement>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaSource>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SourceBuffer>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<TextTrackCue>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AbortSignal>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Window>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Notification>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<PaymentResponse>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AbstractWorker>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Animation>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AudioDecoder>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AudioEncoder>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AudioScheduledSourceNode>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<AudioWorkletNode>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<BroadcastChannel>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<CloseWatcher>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<CookieStore>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<DocumentPictureInPicture>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Element>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<EventSource>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<FileReader>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<FontFaceSet>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<GPUDevice>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<GlobalEventHandlers>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<HTMLVideoElement>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<IDBDatabase>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<IDBOpenDBRequest>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<IDBRequest>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<IDBTransaction>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MIDIAccess>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MIDIInput>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MIDIPort>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaDevices>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaKeySession>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaQueryList>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaRecorder>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaStream>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MediaStreamTrack>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<MessageEventTarget<unknown>>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<Navigation>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<OfflineAudioContext>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<OffscreenCanvas>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<PaymentRequest>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<PermissionStatus>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<PictureInPictureWindow>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCDTMFSender>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCDtlsTransport>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCIceTransport>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCPeerConnection>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RTCSctpTransport>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<RemotePlayback>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ScreenOrientation>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ScriptProcessorNode>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SerialPort>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ServiceWorkerContainer>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<ShadowRoot>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SourceBufferList>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SpeechSynthesis>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<SpeechSynthesisUtterance>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<TaskSignal>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<TextTrack>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<TextTrackList>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<VideoDecoder>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<VideoEncoder>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<VisualViewport>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<WakeLockSentinel>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<WebSocket>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<WindowEventHandlers>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<XMLHttpRequestEventTarget>>().toEqualTypeOf<never>();
expectTypeOf<AnyResults<typeof globalThis>>().toEqualTypeOf<never>();
declare const failed: OnErrorEventHandlerNonNull;
expectTypeOf(failed("message")).toEqualTypeOf<unknown>();
expectTypeOf(globalThis.onclick).toEqualTypeOf<((this: Window, ev: PointerEvent) => unknown) | null>();
expectTypeOf(document.onclick).toEqualTypeOf<((this: GlobalEventHandlers, ev: PointerEvent) => unknown) | null>();
// Any handler still fits, whatever it returns.
document.onclick = () => false;
onclick = () => "ignored";

// The inits and options behind properties branded above take the same brands.
declare const seconds: B.Seconds;
declare const count: B.SafeInteger;
const nodeOptions: AudioNodeOptions = { channelCount: count };
expectTypeOf(nodeOptions.channelCount).toEqualTypeOf<B.SafeInteger | undefined>();
// @ts-expect-error TS2322: takes a SafeInteger
nodeOptions.channelCount = 2;
declare const trackSettings: MediaTrackSettings;
expectTypeOf(trackSettings.channelCount).toEqualTypeOf<B.SafeInteger | undefined>();
const sourceOptions: AudioBufferSourceOptions = { loopStart: seconds, loopEnd: seconds };
expectTypeOf(sourceOptions.loopStart).toEqualTypeOf<B.Seconds | undefined>();
expectTypeOf(sourceOptions.loopEnd).toEqualTypeOf<B.Seconds | undefined>();
declare const processingInit: AudioProcessingEventInit;
expectTypeOf(processingInit.playbackTime).toEqualTypeOf<B.Seconds>();
declare const candidateInit: RTCIceCandidateInit;
expectTypeOf(candidateInit.sdpMLineIndex).toEqualTypeOf<B.SafeInteger | null | undefined>();
declare const recognitionInit: SpeechRecognitionEventInit;
expectTypeOf(recognitionInit.resultIndex).toEqualTypeOf<B.SafeInteger | undefined>();
declare const synthesisInit: SpeechSynthesisEventInit;
expectTypeOf(synthesisInit.charIndex).toEqualTypeOf<B.SafeInteger | undefined>();
// seconds by the specification, and milliseconds in browsers that predate it
expectTypeOf(synthesisInit.elapsedTime).not.toExtend<B.Seconds | undefined>();
declare const querySetDescriptor: GPUQuerySetDescriptor;
expectTypeOf(querySetDescriptor.count).toEqualTypeOf<B.Uint32>();
declare const textureDescriptor: GPUTextureDescriptor;
expectTypeOf(textureDescriptor.mipLevelCount).toEqualTypeOf<B.Uint32 | undefined>();
expectTypeOf(textureDescriptor.sampleCount).toEqualTypeOf<B.Uint32 | undefined>();
// @ts-expect-error TS2322: a SafeInteger can be past 2 ** 32 - 1, which [EnforceRange] throws on
textureDescriptor.sampleCount = count;
declare const viewDescriptor: GPUTextureViewDescriptor;
expectTypeOf(viewDescriptor.mipLevelCount).toEqualTypeOf<B.Uint32 | undefined>();
expectTypeOf(viewDescriptor.arrayLayerCount).toEqualTypeOf<B.Uint32 | undefined>();
// a layer, not a count
expectTypeOf(viewDescriptor.baseArrayLayer).not.toExtend<B.SafeInteger | undefined>();
const bufferDescriptor: GPUBufferDescriptor = { size: byteCount, usage: GPUBufferUsage.VERTEX };
expectTypeOf(bufferDescriptor.size).toEqualTypeOf<B.Bytes>();
declare const layoutDescriptor: GPUPipelineLayoutDescriptor;
expectTypeOf(layoutDescriptor.immediateSize).toEqualTypeOf<B.Bytes | undefined>();

// What the runtime returns.
declare const blobForUrl: Blob;
expectTypeOf(URL.createObjectURL(blobForUrl)).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(URL.createObjectURL(source)).toEqualTypeOf<B.AbsoluteUrl>();
for (const contributor of receiver.getContributingSources())
	expectTypeOf(contributor.timestamp).toEqualTypeOf<B.EpochMilliseconds>();
declare const byteStrategy: ByteLengthQueuingStrategy;
// the caller's number, Infinity included
expectTypeOf(byteStrategy.highWaterMark).not.toExtend<B.Bytes>();

// Media times and WebGL timeouts the caller passes in.
sourceBuffer.remove(seconds, seconds);
// @ts-expect-error TS2345: takes Seconds
sourceBuffer.remove(0, Infinity);
source.setLiveSeekableRange(seconds, seconds);
// @ts-expect-error TS2345: takes Seconds
source.setLiveSeekableRange(0, 10);
declare const sync: WebGLSync;
declare const timeout: B.Nanoseconds;
expectTypeOf(gl2.clientWaitSync(sync, 0, timeout)).toEqualTypeOf<GLenum>();
// @ts-expect-error TS2345: takes Nanoseconds
gl2.clientWaitSync(sync, 0, 1_000_000);
