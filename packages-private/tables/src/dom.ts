import type { Table } from "./types.ts";

// APIs in TypeScript's "dom" lib, written into the lib copies.

export const prelude = `
// A mark's start time is whatever number its caller passed, so only resource entries brand it.
type BrandedPerformanceEntry = PerformanceEntry & { readonly duration: Milliseconds };
type BrandedPerformanceResourceTiming = PerformanceResourceTiming &
	BrandedPerformanceEntry & {
		readonly startTime: PerformanceTimestamp;
		readonly transferSize: Bytes;
		readonly encodedBodySize: Bytes;
		readonly decodedBodySize: Bytes;
	};
`;

const entries = {
	getEntries: { signatures: ["(): BrandedPerformanceEntry[]"] },
	getEntriesByName: { signatures: ["(name: string, type?: string): BrandedPerformanceEntry[]"] },
	getEntriesByType: {
		signatures: [
			'(type: "resource"): BrandedPerformanceResourceTiming[]',
			"(type: string): BrandedPerformanceEntry[]",
		],
	},
};
const measured = "PerformanceMeasure & { readonly startTime: PerformanceTimestamp; readonly duration: Milliseconds }";
const seconds = { signatures: ["(): Seconds"] };
// What an `unknown` that upstream types `any` says in API.md. Each replaces upstream's overload
// where it is, after any more specific one (WebGL's getExtension).
const check = "`unknown` rather than `any`: check the value before using it.";
const unknownResult = (parameters = "") => ({
	comment: check,
	inPlace: true as const,
	signatures: [`(${parameters}): unknown`],
});
const unknownJson = unknownResult();
const wellFormedText = { signatures: ["(): Promise<WellFormedString>"] };

export default {
	"Crypto#randomUUID": { signatures: ["(): UUID"] },
	"Performance#now": { signatures: ["(): PerformanceTimestamp"] },
	"Performance#mark": {
		comment: "A caller-supplied start time keeps the brand only if it already has it.",
		signatures: [
			"(markName: string, markOptions?: PerformanceMarkOptions & { startTime?: PerformanceTimestamp | undefined }): PerformanceMark & { readonly startTime: PerformanceTimestamp }",
		],
	},
	"Performance#measure": {
		comment: [
			"A named start mark can carry a caller's start time, so only a measure from the time origin or",
			"from a branded start keeps startTime branded.",
		].join("\n"),
		signatures: [
			`(measureName: string): ${measured}`,
			`(measureName: string, measureOptions: PerformanceMeasureOptions & { start: PerformanceTimestamp }): ${measured}`,
			"(measureName: string, startOrMeasureOptions?: string | PerformanceMeasureOptions, endMark?: string): PerformanceMeasure & { readonly duration: Milliseconds }",
		],
	},
	"Performance#getEntries": entries.getEntries,
	"Performance#getEntriesByName": entries.getEntriesByName,
	"Performance#getEntriesByType": entries.getEntriesByType,
	"PerformanceObserverEntryList#getEntries": entries.getEntries,
	"PerformanceObserverEntryList#getEntriesByName": entries.getEntriesByName,
	"PerformanceObserverEntryList#getEntriesByType": entries.getEntriesByType,
	"PerformanceObserver#takeRecords": { signatures: ["(): BrandedPerformanceEntry[]"] },
	"IdleDeadline#timeRemaining": { signatures: ["(): Milliseconds"] },

	"WindowOrWorkerGlobalScope#setTimeout": {
		comment: [
			"Only the Window and worker methods: in a project that also loads @types/node, the global",
			"setTimeout() may be Node's, which returns a Timeout object.",
		].join("\n"),
		signatures: ["(handler: TimerHandler, timeout?: Milliseconds, ...arguments: any[]): TimerId"],
		strict: true,
	},
	"WindowOrWorkerGlobalScope#setInterval": {
		signatures: ["(handler: TimerHandler, timeout?: Milliseconds, ...arguments: any[]): TimerId"],
		strict: true,
	},
	"WindowOrWorkerGlobalScope#clearTimeout": {
		comment: "Takes what the Window and worker methods return.",
		signatures: ["(id: TimerId | undefined): void"],
		strict: true,
	},
	"WindowOrWorkerGlobalScope#clearInterval": { signatures: ["(id: TimerId | undefined): void"], strict: true },
	// The global functions keep returning a plain number, which may be Node's Timeout, so the global
	// clearTimeout() and clearInterval() stay plain; the delay is milliseconds either way.
	"setTimeout": {
		signatures: ["(handler: TimerHandler, timeout?: Milliseconds, ...arguments: any[]): number"],
		strict: true,
	},
	"setInterval": {
		signatures: ["(handler: TimerHandler, timeout?: Milliseconds, ...arguments: any[]): number"],
		strict: true,
	},
	"AnimationFrameProvider#cancelAnimationFrame": { signatures: ["(handle: AnimationFrameId): void"], strict: true },
	"cancelAnimationFrame": { signatures: ["(handle: AnimationFrameId): void"], strict: true },
	"Window#cancelIdleCallback": { signatures: ["(handle: IdleCallbackId): void"], strict: true },
	"cancelIdleCallback": { signatures: ["(handle: IdleCallbackId): void"], strict: true },
	"Animatable#animate": {
		comment: "A number for options is the duration, in milliseconds.",
		signatures: [
			"(keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: Milliseconds | KeyframeAnimationOptions): Animation",
		],
		strict: true,
	},
	"AnimationFrameProvider#requestAnimationFrame": {
		signatures: ["(callback: FrameRequestCallback): AnimationFrameId"],
	},
	"Window#requestIdleCallback": {
		signatures: ["(callback: IdleRequestCallback, options?: IdleRequestOptions): IdleCallbackId"],
	},
	"requestAnimationFrame": { signatures: ["(callback: FrameRequestCallback): AnimationFrameId"] },
	"requestIdleCallback": {
		signatures: ["(callback: IdleRequestCallback, options?: IdleRequestOptions): IdleCallbackId"],
	},

	"TimeRanges#start": {
		comment: "Media and SVG animation timelines count in seconds.",
		signatures: ["(index: number): Seconds"],
	},
	"TimeRanges#end": { signatures: ["(index: number): Seconds"] },
	"SVGAnimationElement#getCurrentTime": seconds,
	"SVGAnimationElement#getStartTime": seconds,
	"SVGAnimationElement#getSimpleDuration": seconds,
	"SVGSVGElement#getCurrentTime": seconds,
	"AudioContext#getOutputTimestamp": {
		signatures: ["(): AudioTimestamp & { contextTime?: Seconds; performanceTime?: PerformanceTimestamp }"],
	},

	"AudioData#allocationSize": { signatures: ["(options: AudioDataCopyToOptions): Bytes"] },
	"VideoFrame#allocationSize": { signatures: ["(options?: VideoFrameCopyToOptions): Bytes"] },
	"StorageManager#estimate": { signatures: ["(): Promise<StorageEstimate & { quota?: Bytes; usage?: Bytes }>"] },
	"TextEncoder#encodeInto": {
		comment: "`read` counts UTF-16 code units, so it stays a plain number.",
		signatures: [
			"(source: string, destination: Uint8Array<ArrayBufferLike>): TextEncoderEncodeIntoResult & { written: Bytes }",
		],
	},

	"TextDecoder#decode": {
		comment:
			"Decoders replace invalid sequences with U+FFFD (or throw when fatal), so the result has no lone surrogates.",
		signatures: ["(input?: AllowSharedBufferSource, options?: TextDecodeOptions): WellFormedString"],
	},
	"Blob#text": wellFormedText,
	"Body#text": wellFormedText,
	"Body#json": {
		comment: "`unknown` rather than `any`: check the parsed body before using it.",
		signatures: ["(): Promise<unknown>"],
	},

	"Location#toString": { signatures: ["(): AbsoluteUrl"] },
	"HTMLCanvasElement#toDataURL": {
		comment: '"data:," for a canvas with no pixels, which is still a data URL.',
		signatures: ["(type?: MimeType, quality?: number): DataUrl"],
		strict: true,
	},
	"HTMLCanvasElement#toBlob": {
		signatures: ["(callback: BlobCallback, type?: MimeType, quality?: number): void"],
		strict: true,
	},
	"MediaSource.isTypeSupported": { signatures: ["(type: MimeType): boolean"], strict: true },
	"URL.createObjectURL": [
		{ comment: "A blob: URL.", signatures: ["(obj: Blob | MediaSource): AbsoluteUrl"], only: ["lib"] },
		{ signatures: ["(obj: Blob): AbsoluteUrl"], only: ["webworker"] },
	],
	"WebGL2RenderingContextBase#clientWaitSync": {
		signatures: ["(sync: WebGLSync, flags: GLbitfield, timeout: Nanoseconds): GLenum"],
		strict: true,
	},
	"MediaRecorder.isTypeSupported": { signatures: ["(type: MimeType): boolean"], strict: true },
	"ImageDecoder.isTypeSupported": { signatures: ["(type: MimeType): Promise<boolean>"], strict: true },
	"ImageDecoder": { properties: { type: "MimeType" } },
	"ImageEncodeOptions": { properties: { type: "MimeType | undefined" } },

	"Headers#[Symbol.iterator]": {
		comment: "Iteration lowercases the names.",
		signatures: ["(): HeadersIterator<[LowercaseHeaderName, string]>"],
	},
	"Headers#entries": { signatures: ["(): HeadersIterator<[LowercaseHeaderName, string]>"] },
	"Headers#keys": { signatures: ["(): HeadersIterator<LowercaseHeaderName>"] },
	"ImportMeta#resolve": { signatures: ["(specifier: string): AbsoluteUrl"] },

	"CSS.escape": { signatures: ["(ident: string): CssIdentifier"] },
	// WebGL 2's IDL returns a GLuint, `typedef unsigned long GLuint;`, and declares
	// `const GLenum INVALID_INDEX = 0xFFFFFFFF;`, which is still a Uint32.
	"WebGL2RenderingContextBase#getUniformBlockIndex": {
		comment: "INVALID_INDEX, which is 2 ** 32 - 1, for a name that is no active uniform block.",
		signatures: ["(program: WebGLProgram, uniformBlockName: string): Uint32"],
	},

	// Properties of objects only the browser creates. Undici's Request, WebSocket and EventSource back
	// Node's globals, and the @types/node copy can't brand them, so their URLs stay plain.
	"Performance": {
		unknownResults: true,
		properties: { timeOrigin: "EpochMilliseconds", interactionCount: "SafeInteger" },
	},
	"PerformanceEntry": {
		comment: "A measure's duration can be the caller's number, but it is milliseconds either way.",
		properties: { duration: "Milliseconds" },
	},
	"PerformanceResourceTiming": {
		comment:
			"The resolved request URL. Only here: a mark's or measure's name is the caller's string.\nA phase that didn't happen (no redirect, no TLS) reads 0, still on the same clock. @types/node\nbrands the timestamps it shares.",
		properties: {
			name: "AbsoluteUrl",
			connectEnd: "PerformanceTimestamp",
			connectStart: "PerformanceTimestamp",
			domainLookupEnd: "PerformanceTimestamp",
			domainLookupStart: "PerformanceTimestamp",
			fetchStart: "PerformanceTimestamp",
			finalResponseHeadersStart: "PerformanceTimestamp",
			firstInterimResponseStart: "PerformanceTimestamp",
			redirectEnd: "PerformanceTimestamp",
			redirectStart: "PerformanceTimestamp",
			requestStart: "PerformanceTimestamp",
			responseEnd: "PerformanceTimestamp",
			responseStart: "PerformanceTimestamp",
			secureConnectionStart: "PerformanceTimestamp",
			workerStart: "PerformanceTimestamp",
			transferSize: "Bytes",
			encodedBodySize: "Bytes",
			decodedBodySize: "Bytes",
		},
	},
	"PerformanceTiming": {
		comment:
			"The deprecated navigation timings count from the Unix epoch, and read 0 for a phase that didn't happen.",
		properties: {
			connectEnd: "EpochMilliseconds",
			connectStart: "EpochMilliseconds",
			domComplete: "EpochMilliseconds",
			domContentLoadedEventEnd: "EpochMilliseconds",
			domContentLoadedEventStart: "EpochMilliseconds",
			domInteractive: "EpochMilliseconds",
			domLoading: "EpochMilliseconds",
			domainLookupEnd: "EpochMilliseconds",
			domainLookupStart: "EpochMilliseconds",
			fetchStart: "EpochMilliseconds",
			loadEventEnd: "EpochMilliseconds",
			loadEventStart: "EpochMilliseconds",
			navigationStart: "EpochMilliseconds",
			redirectEnd: "EpochMilliseconds",
			redirectStart: "EpochMilliseconds",
			requestStart: "EpochMilliseconds",
			responseEnd: "EpochMilliseconds",
			responseStart: "EpochMilliseconds",
			secureConnectionStart: "EpochMilliseconds",
			unloadEventEnd: "EpochMilliseconds",
			unloadEventStart: "EpochMilliseconds",
		},
	},
	"LargestContentfulPaint": {
		comment: [
			"The image's request URL, and empty when the largest paint is text.",
			"A time that doesn't apply, or that the browser withholds (text has no load time), reads 0.",
		].join("\n"),
		properties: { url: 'AbsoluteUrl | ""', loadTime: "PerformanceTimestamp", renderTime: "PerformanceTimestamp" },
	},
	"PaintTimingMixin": {
		comment:
			"What a paint entry and a largest-contentful-paint entry share. null where the browser doesn't expose the time.",
		properties: { paintTime: "PerformanceTimestamp", presentationTime: "PerformanceTimestamp | null" },
	},
	"PerformanceNavigationTiming": {
		comment: "The navigation's milestones on performance.now()'s clock, each 0 until it happens.",
		properties: {
			domComplete: "PerformanceTimestamp",
			domContentLoadedEventEnd: "PerformanceTimestamp",
			domContentLoadedEventStart: "PerformanceTimestamp",
			domInteractive: "PerformanceTimestamp",
			loadEventEnd: "PerformanceTimestamp",
			loadEventStart: "PerformanceTimestamp",
			unloadEventEnd: "PerformanceTimestamp",
			unloadEventStart: "PerformanceTimestamp",
			redirectCount: "SafeInteger",
		},
	},
	"GeolocationPosition": { properties: { timestamp: "EpochMilliseconds" } },
	"Geolocation#watchPosition": {
		signatures: [
			"(successCallback: PositionCallback, errorCallback?: PositionErrorCallback | null, options?: PositionOptions): GeolocationWatchId",
		],
	},
	"Geolocation#clearWatch": { signatures: ["(watchId: GeolocationWatchId): void"], strict: true },
	"PointerEvent": {
		comment: "-1 is for an event no pointing device made, such as a click from the keyboard.",
		properties: { pointerId: "PointerId | -1" },
	},
	"PointerEventInit": { properties: { pointerId: "PointerId | -1 | undefined" } },
	"Element#setPointerCapture": { signatures: ["(pointerId: PointerId): void"], strict: true },
	"Element#releasePointerCapture": { signatures: ["(pointerId: PointerId): void"], strict: true },
	"Element#hasPointerCapture": { signatures: ["(pointerId: PointerId): boolean"], strict: true },
	"PerformanceEventTiming": {
		comment: "interactionId is 0 for an event that is no part of an interaction.",
		properties: {
			processingStart: "PerformanceTimestamp",
			processingEnd: "PerformanceTimestamp",
			interactionId: "InteractionId | 0",
		},
	},
	"PerformanceServerTiming": {
		comment: "The Server-Timing header's dur=, which the spec fixes in milliseconds.",
		properties: { duration: "Milliseconds" },
	},
	"VideoPlaybackQuality": { properties: { creationTime: "PerformanceTimestamp" } },
	"Event": {
		comment: "Set when the event is created; EventInit has no timeStamp.",
		properties: { timeStamp: "PerformanceTimestamp" },
	},
	"Blob": { properties: { size: "Bytes" } },
	"EncodedAudioChunk": {
		properties: { byteLength: "Bytes", duration: "Microseconds | null", timestamp: "Microseconds" },
	},
	"EncodedVideoChunk": {
		properties: { byteLength: "Bytes", duration: "Microseconds | null", timestamp: "Microseconds" },
	},
	"RTCDataChannel": {
		unknownResults: true,
		comment: "maxPacketLifeTime is the caller's number from createDataChannel(), but milliseconds either way.",
		properties: { bufferedAmount: "Bytes", maxPacketLifeTime: "Milliseconds | null" },
	},
	"WebTransportDatagramDuplexStream": { properties: { maxDatagramSize: "Bytes" } },
	"GPUBuffer": { properties: { size: "Bytes" } },
	"GPUBufferDescriptor": { properties: { size: "Bytes" } },
	"GPUPipelineLayoutDescriptor": { properties: { immediateSize: "Bytes" } },
	"GPUSupportedLimits": {
		comment: "The limits WebGPU counts in bytes: buffer and binding sizes, strides and offset alignments.",
		properties: {
			maxBufferSize: "Bytes",
			maxUniformBufferBindingSize: "Bytes",
			maxStorageBufferBindingSize: "Bytes",
			maxComputeWorkgroupStorageSize: "Bytes",
			maxColorAttachmentBytesPerSample: "Bytes",
			maxVertexBufferArrayStride: "Bytes",
			minUniformBufferOffsetAlignment: "Bytes",
			minStorageBufferOffsetAlignment: "Bytes",
		},
	},
	"RTCIceCandidate": {
		properties: { port: "Port | null", relatedPort: "Port | null", sdpMLineIndex: "SafeInteger | null" },
	},
	"RTCIceCandidateInit": { properties: { sdpMLineIndex: "SafeInteger | null" } },
	"RTCPeerConnectionIceErrorEvent": { properties: { port: "Port | null" } },
	"RTCCertificate": { properties: { expires: "EpochMilliseconds" } },
	"PushSubscription": { properties: { endpoint: "AbsoluteUrl", expirationTime: "EpochMilliseconds | null" } },
	"PublicKeyCredential": {
		comment: "WebAuthn's id is rawId in base64url. Only here: a PasswordCredential's id is a username.",
		properties: { id: "Base64Url" },
	},
	"Document": {
		unknownResults: true,
		comment: "referrer is empty when there is none, or the referrer policy hides it.",
		properties: {
			referrer: 'AbsoluteUrl | ""',
			URL: "AbsoluteUrl",
			documentURI: "AbsoluteUrl",
			contentType: "MimeEssence",
		},
	},
	"Node": { properties: { baseURI: "AbsoluteUrl" } },
	"ServiceWorker": { unknownResults: true, properties: { scriptURL: "AbsoluteUrl" } },
	"ServiceWorkerRegistration": { unknownResults: true, properties: { scope: "AbsoluteUrl" } },
	"NavigationDestination": {
		comment: "index is -1 for a destination that isn't in the history, or an entry that has left it.",
		properties: { url: "AbsoluteUrl", index: "SafeInteger" },
	},
	"NavigationHistoryEntry": { unknownResults: true, properties: { url: "AbsoluteUrl | null", index: "SafeInteger" } },
	"XMLHttpRequest": {
		unknownResults: true,
		comment: "responseURL is empty until a response arrives, and after a network error. timeout is 0 for none.",
		properties: { responseURL: 'AbsoluteUrl | ""', timeout: "Milliseconds", response: "unknown" },
	},
	"StyleSheet": {
		comment: "null for an inline or a constructed sheet.",
		properties: { href: "AbsoluteUrl | null" },
	},
	// An opaque origin (a data: URL, a sandboxed frame) serializes as the string "null". An <a>'s origin
	// is "" when its href is missing or invalid, so HyperlinkElementUtils stays plain.
	// href is writable, and reads back the URL as the browser serialized it: assigning an invalid URL
	// throws, and assigning to location.href navigates. So it is branded for what reads it only.
	"URL": {
		comment:
			"href reads back the serialized URL whatever was assigned, so reading it gives the brand and assigning takes any string.",
		properties: { origin: 'Origin | "null"' },
		getters: { href: "AbsoluteUrl" },
	},
	"Location": { properties: { origin: 'Origin | "null"' }, getters: { href: "AbsoluteUrl" } },
	"BaseAudioContext": { unknownResults: true, properties: { currentTime: "Seconds" } },
	"AudioContext": { properties: { baseLatency: "Seconds", outputLatency: "Seconds" } },
	"AudioBuffer": { properties: { duration: "Seconds" } },
	"AudioData": {
		comment: "WebCodecs counts time in microseconds, a presentation timestamp included.",
		properties: { duration: "Microseconds", timestamp: "Microseconds" },
	},
	"VideoFrame": {
		comment:
			"A frame's or chunk's duration and timestamp can be the caller's numbers, but they are microseconds either way.",
		properties: { duration: "Microseconds | null", timestamp: "Microseconds" },
	},
	"AnimationEvent": {
		comment: "CSS counts an animation's or transition's elapsed time in seconds, whoever made the event.",
		properties: { elapsedTime: "Seconds" },
	},
	"TransitionEvent": { properties: { elapsedTime: "Seconds" } },
	"AudioProcessingEvent": {
		comment: "On the clock of BaseAudioContext#currentTime.",
		properties: { playbackTime: "Seconds" },
	},
	"AudioProcessingEventInit": { properties: { playbackTime: "Seconds" } },
	"DeviceMotionEvent": { properties: { interval: "Milliseconds" } },
	"HTMLMediaElement": {
		unknownResults: true,
		comment: [
			"duration is NaN before the metadata loads, and Infinity for a live stream, which no type can rule out.",
			"currentSrc is empty before a source is chosen, and for a srcObject.",
		].join("\n"),
		properties: { duration: "Seconds | NaN", currentSrc: 'AbsoluteUrl | ""', currentTime: "Seconds" },
	},
	"NavigatorLanguage": {
		comment:
			"The browser's configured languages, which it doesn't validate: an edited preference can hold anything.",
		properties: {
			language: "UnicodeCanonicalizedLocaleIdentifier",
			languages: "ReadonlyArray<UnicodeCanonicalizedLocaleIdentifier>",
		},
	},

	// Counts and indexes: Web IDL declares them as integers, and converts a caller's number to one.
	"AnalyserNode": {
		comment: "The DOM's counts and indexes are integers. An index with no place (a row outside a table) is -1.",
		properties: { frequencyBinCount: "SafeInteger", fftSize: "SafeInteger" },
	},
	"AudioDestinationNode": { properties: { maxChannelCount: "SafeInteger" } },
	"ImageTrack": {
		comment: "repetitionCount stays plain: it is Infinity for an image that loops forever.",
		properties: { frameCount: "SafeInteger" },
	},
	"ImageTrackList": { properties: { selectedIndex: "SafeInteger" } },
	"ParentNode": { properties: { childElementCount: "SafeInteger" } },
	"PerformanceNavigation": { properties: { redirectCount: "SafeInteger" } },
	"Selection": { properties: { rangeCount: "SafeInteger" } },
	"Gamepad": {
		comment: "timestamp is when the gamepad's data last changed.",
		properties: { index: "SafeInteger", timestamp: "PerformanceTimestamp" },
	},
	// WebGPU's counts are 32-bit: `typedef [EnforceRange] unsigned long GPUSize32;` and
	// `GPUIntegerCoordinate`, and `typedef unsigned long GPUSize32Out;` and `GPUIntegerCoordinateOut`
	// for what the runtime reports. The descriptors are Uint32 too: [EnforceRange] throws on a number
	// outside that range.
	"GPUQuerySet": { properties: { count: "Uint32" } },
	"GPUQuerySetDescriptor": { properties: { count: "Uint32" } },
	"GPUTexture": { properties: { mipLevelCount: "Uint32", sampleCount: "Uint32" } },
	"GPUTextureDescriptor": { properties: { mipLevelCount: "Uint32", sampleCount: "Uint32" } },
	"GPUTextureViewDescriptor": { properties: { mipLevelCount: "Uint32", arrayLayerCount: "Uint32" } },
	"HTMLOptionElement": { properties: { index: "SafeInteger" } },
	"HTMLTableCellElement": { properties: { cellIndex: "SafeInteger" } },
	"HTMLTableRowElement": { properties: { rowIndex: "SafeInteger", sectionRowIndex: "SafeInteger" } },
	"SpeechRecognitionEvent": { properties: { resultIndex: "SafeInteger" } },
	"SpeechRecognitionEventInit": { properties: { resultIndex: "SafeInteger" } },
	"SpeechSynthesisEvent": { properties: { charIndex: "SafeInteger" } },
	"SpeechSynthesisEventInit": { properties: { charIndex: "SafeInteger" } },
	// ImportMeta#url stays plain: DOM and @types/node merge the interface, so a branded copy of one
	// conflicts with a stock copy of the other.
	// Writable properties and the dictionaries callers fill in: the brand types assigning too, so a
	// value from outside goes through @branded-types/guards. Each brand holds on every value, whoever
	// wrote it.
	// EffectTiming's duration can be a CSSNumericValue, which the check can't compare inside a union.
	"EffectTiming": { properties: { delay: "Milliseconds", endDelay: "Milliseconds" } },
	"OptionalEffectTiming": {
		comment: 'A duration is milliseconds, or "auto".',
		properties: {
			delay: "Milliseconds",
			endDelay: "Milliseconds",
			duration: "Milliseconds | string",
		},
	},
	"IdleRequestOptions": { properties: { timeout: "Milliseconds" } },
	"PositionOptions": { properties: { maximumAge: "Milliseconds", timeout: "Milliseconds" } },
	"PublicKeyCredentialCreationOptions": { properties: { timeout: "Milliseconds" } },
	"PublicKeyCredentialRequestOptions": { properties: { timeout: "Milliseconds" } },
	"SchedulerPostTaskOptions": { properties: { delay: "Milliseconds" } },
	"GamepadEffectParameters": { properties: { duration: "Milliseconds", startDelay: "Milliseconds" } },
	"DeviceMotionEventInit": { properties: { interval: "Milliseconds" } },
	"RTCDTMFSender#insertDTMF": {
		signatures: ["(tones: string, duration?: Milliseconds, interToneGap?: Milliseconds): void"],
		strict: true,
	},
	"RTCPeerConnectionIceErrorEventInit": { properties: { port: "Port | null" } },
	"AbortSignal.timeout": { signatures: ["(milliseconds: Milliseconds): AbortSignal"], strict: true },
	"MIDIOutput#send": {
		signatures: [
			"(data: number[], timestamp?: PerformanceTimestamp): void",
			"(data: Iterable<number>, timestamp?: PerformanceTimestamp): void",
		],
		strict: true,
	},
	"DocumentTimelineOptions": {
		comment: "Milliseconds after the time origin, on performance.now()'s clock.",
		properties: { originTime: "PerformanceTimestamp" },
	},
	"CookieInit": { properties: { expires: "EpochMilliseconds | null" } },
	"AnimationEventInit": { properties: { elapsedTime: "Seconds" } },
	"TransitionEventInit": { properties: { elapsedTime: "Seconds" } },
	// Web Audio times are seconds on BaseAudioContext#currentTime's clock.
	"AudioParam#cancelAndHoldAtTime": { signatures: ["(cancelTime: Seconds): AudioParam"], strict: true },
	"AudioParam#cancelScheduledValues": { signatures: ["(cancelTime: Seconds): AudioParam"], strict: true },
	"AudioParam#exponentialRampToValueAtTime": {
		signatures: ["(value: number, endTime: Seconds): AudioParam"],
		strict: true,
	},
	"AudioParam#linearRampToValueAtTime": {
		signatures: ["(value: number, endTime: Seconds): AudioParam"],
		strict: true,
	},
	"AudioParam#setTargetAtTime": {
		signatures: ["(target: number, startTime: Seconds, timeConstant: Seconds): AudioParam"],
		strict: true,
	},
	"AudioParam#setValueAtTime": { signatures: ["(value: number, startTime: Seconds): AudioParam"], strict: true },
	"AudioParam#setValueCurveAtTime": {
		signatures: [
			"(values: number[] | Float32Array, startTime: Seconds, duration: Seconds): AudioParam",
			"(values: Iterable<number>, startTime: Seconds, duration: Seconds): AudioParam",
		],
		strict: true,
	},
	"SVGSVGElement#setCurrentTime": { signatures: ["(seconds: Seconds): void"], strict: true },
	"RTCDataChannelInit": { properties: { maxPacketLifeTime: "Milliseconds" } },
	"AudioScheduledSourceNode#start": { signatures: ["(when?: Seconds): void"], strict: true },
	"AudioScheduledSourceNode#stop": { signatures: ["(when?: Seconds): void"], strict: true },
	"AudioBufferSourceNode#start": {
		comment: "offset is a position in the buffer, in seconds.",
		signatures: ["(when?: Seconds, offset?: Seconds, duration?: Seconds): void"],
		strict: true,
	},
	"BaseAudioContext#createDelay": { signatures: ["(maxDelayTime?: Seconds): DelayNode"], strict: true },
	"DelayOptions": { properties: { delayTime: "Seconds", maxDelayTime: "Seconds" } },
	"OfflineAudioContext#suspend": { signatures: ["(suspendTime: Seconds): Promise<void>"], strict: true },
	"HTMLMediaElement#fastSeek": { signatures: ["(time: Seconds): void"], strict: true },
	// WebCodecs times are microseconds, as the chunks and frames they make report them.
	"EncodedAudioChunkInit": { properties: { duration: "Microseconds", timestamp: "Microseconds" } },
	"EncodedVideoChunkInit": { properties: { duration: "Microseconds", timestamp: "Microseconds" } },
	"VideoFrameInit": { properties: { duration: "Microseconds", timestamp: "Microseconds" } },
	"VideoFrameBufferInit": { properties: { duration: "Microseconds", timestamp: "Microseconds" } },
	"AudioDataInit": { properties: { timestamp: "Microseconds" } },
	"OpusEncoderConfig": { properties: { frameDuration: "Microseconds" } },
	"ReadableStreamBYOBRequest#respond": {
		comment: "The same brand as Node's.",
		signatures: ["(bytesWritten: Bytes): void"],
		strict: true,
	},
	"FileSystemWritableFileStream#truncate": { signatures: ["(size: Bytes): Promise<void>"], strict: true },
	"WriteParams": { properties: { size: "Bytes | null" } },
	"SerialOptions": { properties: { bufferSize: "Bytes" } },
	"PerformanceMarkOptions": {
		comment: "The same brands as Node's, so options fit both types.",
		properties: { startTime: "PerformanceTimestamp | undefined" },
	},
	"PerformanceMeasureOptions": { properties: { duration: "Milliseconds | undefined" } },
	"HTMLMarqueeElement": { properties: { scrollDelay: "Milliseconds" } },
	"MediaPositionState": { properties: { duration: "Seconds" } },
	"MediaSource": {
		unknownResults: true,
		comment: "NaN while the source isn't open.",
		properties: { duration: "Seconds | NaN" },
	},
	"PublicKeyCredentialCreationOptionsJSON": { properties: { timeout: "Milliseconds" } },
	"PublicKeyCredentialRequestOptionsJSON": { properties: { timeout: "Milliseconds" } },
	"AuthenticatorAssertionResponseJSON": { properties: { clientDataJSON: "Base64Url" } },
	"AuthenticatorAttestationResponseJSON": { properties: { clientDataJSON: "Base64Url" } },
	"RTCStats": {
		comment: "WebRTC's statistics count time from the Unix epoch, and their durations in seconds.",
		properties: { timestamp: "EpochMilliseconds" },
	},
	"RTCInboundRtpStreamStats": {
		properties: {
			jitterBufferDelay: "Seconds",
			jitterBufferMinimumDelay: "Seconds",
			jitterBufferTargetDelay: "Seconds",
			totalFreezesDuration: "Seconds",
			totalInterFrameDelay: "Seconds",
			totalPausesDuration: "Seconds",
			totalProcessingDelay: "Seconds",
			totalSamplesDuration: "Seconds",
			totalAssemblyTime: "Seconds",
			totalDecodeTime: "Seconds",
			bytesReceived: "Bytes",
			fecBytesReceived: "Bytes",
			headerBytesReceived: "Bytes",
			retransmittedBytesReceived: "Bytes",
			firCount: "SafeInteger",
			freezeCount: "SafeInteger",
			jitterBufferEmittedCount: "SafeInteger",
			nackCount: "SafeInteger",
			pauseCount: "SafeInteger",
			pliCount: "SafeInteger",
		},
	},
	"RTCOutboundRtpStreamStats": {
		properties: {
			totalPacketSendDelay: "Seconds",
			totalEncodeTime: "Seconds",
			headerBytesSent: "Bytes",
			retransmittedBytesSent: "Bytes",
			totalEncodedBytesTarget: "Bytes",
			firCount: "SafeInteger",
			nackCount: "SafeInteger",
			pliCount: "SafeInteger",
		},
	},
	"RTCSentRtpStreamStats": { properties: { bytesSent: "Bytes" } },
	"RTCTransportStats": { properties: { bytesReceived: "Bytes", bytesSent: "Bytes" } },
	"RTCIceCandidatePairStats": {
		properties: {
			bytesDiscardedOnSend: "Bytes",
			bytesReceived: "Bytes",
			bytesSent: "Bytes",
			currentRoundTripTime: "Seconds",
			totalRoundTripTime: "Seconds",
		},
	},
	"RTCRtpReceiver": {
		comment: "null until the application sets a target.",
		properties: { jitterBufferTarget: "Milliseconds | null" },
	},
	"RTCRtpContributingSource": { properties: { rtpTimestamp: "Uint32", timestamp: "EpochMilliseconds" } },
	"RTCEncodedFrameMetadata": { properties: { rtpTimestamp: "Uint32" } },
	"RTCEncodedVideoFrameMetadata": {
		comment: "timestamp is the frame's presentation time, in microseconds like a VideoFrame's.",
		properties: { timestamp: "Microseconds", spatialIndex: "ZeroBased", temporalIndex: "ZeroBased" },
	},
	"RTCRtpHeaderExtensionCapability": { properties: { uri: "AbsoluteUrl" } },
	"VideoFrameCallbackMetadata": {
		comment: "The times are on performance.now()'s clock, a remote capture time converted to it.",
		properties: {
			captureTime: "PerformanceTimestamp",
			expectedDisplayTime: "PerformanceTimestamp",
			presentationTime: "PerformanceTimestamp",
			receiveTime: "PerformanceTimestamp",
			mediaTime: "Seconds",
			processingDuration: "Seconds",
			rtpTimestamp: "Uint32",
		},
	},
	"WebTransportConnectionStats": {
		properties: {
			bytesReceived: "Bytes",
			minRtt: "Milliseconds",
			rttVariation: "Milliseconds",
			smoothedRtt: "Milliseconds",
		},
	},
	"WebTransportReceiveStreamStats": { properties: { bytesRead: "Bytes", bytesReceived: "Bytes" } },
	"WebTransportSendStreamStats": {
		properties: { bytesAcknowledged: "Bytes", bytesSent: "Bytes", bytesWritten: "Bytes" },
	},
	"GPUBufferBinding": { properties: { size: "Bytes" } },
	"GPUBufferBindingLayout": { properties: { minBindingSize: "Bytes" } },
	// bytesPerRow and the timestamp write indexes are GPUSize32 too, but keep Bytes and ZeroBased: what
	// they count says more than their width, and a Uint32 stacked on each would need brands of its own.
	"GPUTexelCopyBufferLayout": { properties: { bytesPerRow: "Bytes" } },
	// `GPUSize32 count = 1;` and `GPUSize32 sampleCount = 1;` in WebGPU's IDL.
	"GPUMultisampleState": { properties: { count: "Uint32" } },
	"GPURenderPassLayout": { properties: { sampleCount: "Uint32" } },
	"GPUComputePassTimestampWrites": {
		properties: { beginningOfPassWriteIndex: "ZeroBased", endOfPassWriteIndex: "ZeroBased" },
	},
	"GPURenderPassTimestampWrites": {
		properties: { beginningOfPassWriteIndex: "ZeroBased", endOfPassWriteIndex: "ZeroBased" },
	},
	"UnderlyingByteSource": { properties: { autoAllocateChunkSize: "Bytes" } },
	"UnderlyingSource": { properties: { autoAllocateChunkSize: "Bytes" } },
	"PaymentCurrencyAmount": { properties: { currency: "CurrencyCode" } },
	"PushSubscriptionJSON": { properties: { expirationTime: "EpochMilliseconds | null" } },
	"Report": { properties: { url: "AbsoluteUrl" } },
	"AudioNode": { properties: { channelCount: "SafeInteger" } },
	"AudioNodeOptions": { properties: { channelCount: "SafeInteger" } },
	"MediaTrackSettings": { properties: { channelCount: "SafeInteger" } },
	"AudioBufferSourceNode": { properties: { loopStart: "Seconds", loopEnd: "Seconds" } },
	"AudioBufferSourceOptions": { properties: { loopStart: "Seconds", loopEnd: "Seconds" } },
	"AudioTimestamp": { properties: { contextTime: "Seconds", performanceTime: "PerformanceTimestamp" } },
	"MediaSessionActionDetails": { properties: { seekTime: "Seconds" } },
	"SourceBuffer": { unknownResults: true, properties: { appendWindowStart: "Seconds", appendWindowEnd: "Seconds" } },
	"SourceBuffer#remove": { signatures: ["(start: Seconds, end: Seconds): void"], strict: true },
	"MediaSource#setLiveSeekableRange": { signatures: ["(start: Seconds, end: Seconds): void"], strict: true },
	"TextTrackCue": { unknownResults: true, properties: { startTime: "Seconds", endTime: "Seconds" } },
	"HTMLOListElement": { properties: { start: "SafeInteger" } },
	"HTMLInputElement": {
		comment: "null for an input type that has no selection.",
		properties: { selectionStart: "ZeroBased | null", selectionEnd: "ZeroBased | null" },
	},
	"HTMLTextAreaElement": { properties: { selectionStart: "ZeroBased", selectionEnd: "ZeroBased" } },
	"HTMLSelectElement": {
		comment: "-1 when no option is selected.",
		properties: { selectedIndex: "SafeInteger" },
	},
	"HTMLOptionsCollection": { properties: { selectedIndex: "SafeInteger" } },
	"HTMLOrSVGOrMathMLElement": {
		comment: "-1 or less takes an element out of sequential focus.",
		properties: { tabIndex: "SafeInteger" },
	},

	// `unknown` where upstream says `any`. SVGElement#className and BeforeUnloadEvent#returnValue
	// stay: they have to fit Element's string and Event's boolean. So does what a stream source's `start` returns: the runtime only waits
	// for it, and a property entry can't name the source's type parameter.
	"DOMMatrixReadOnly#toJSON": unknownJson,
	"DOMPointReadOnly#toJSON": unknownJson,
	"DOMQuad#toJSON": unknownJson,
	"DOMRectReadOnly#toJSON": unknownJson,
	"DigitalCredential#toJSON": unknownJson,
	"GeolocationCoordinates#toJSON": unknownJson,
	"GeolocationPosition#toJSON": unknownJson,
	"LargestContentfulPaint#toJSON": unknownJson,
	"MediaDeviceInfo#toJSON": unknownJson,
	"PaymentAddress#toJSON": unknownJson,
	"PaymentResponse#toJSON": unknownJson,
	"Performance#toJSON": unknownJson,
	"PerformanceEntry#toJSON": unknownJson,
	"PerformanceEventTiming#toJSON": unknownJson,
	"PerformanceNavigation#toJSON": unknownJson,
	"PerformanceNavigationTiming#toJSON": unknownJson,
	"PerformancePaintTiming#toJSON": unknownJson,
	"PerformanceResourceTiming#toJSON": unknownJson,
	"PerformanceServerTiming#toJSON": unknownJson,
	"PerformanceTiming#toJSON": unknownJson,
	"IDBIndex#get": {
		comment: check,
		inPlace: true,
		signatures: ["(query: IDBValidKey | IDBKeyRange): IDBRequest<unknown>"],
	},
	"IDBIndex#getAll": {
		comment: check,
		inPlace: true,
		signatures: ["(queryOrOptions?: IDBValidKey | IDBKeyRange | null, count?: number): IDBRequest<unknown[]>"],
	},
	"IDBObjectStore#get": {
		comment: check,
		inPlace: true,
		signatures: ["(query: IDBValidKey | IDBKeyRange): IDBRequest<unknown>"],
	},
	"IDBObjectStore#getAll": {
		comment: check,
		inPlace: true,
		signatures: ["(queryOrOptions?: IDBValidKey | IDBKeyRange | null, count?: number): IDBRequest<unknown[]>"],
	},
	"IDBCursorWithValue": { comment: check, properties: { value: "unknown" } },
	"IDBKeyRange": { comment: check, properties: { lower: "unknown", upper: "unknown" } },
	"NavigationDestination#getState": unknownResult(),
	"NavigationHistoryEntry#getState": unknownResult(),
	"NavigateEvent": { comment: check, properties: { info: "unknown" } },
	"History": { comment: check, properties: { state: "unknown" } },
	"PopStateEvent": { comment: check, properties: { state: "unknown" } },
	"Scheduler#postTask": {
		comment: check,
		inPlace: true,
		signatures: ["(callback: SchedulerPostTaskCallback, options?: SchedulerPostTaskOptions): Promise<unknown>"],
	},
	"AbortSignal": { unknownResults: true, comment: check, properties: { reason: "unknown" } },
	"ErrorEvent": { comment: check, properties: { error: "unknown" } },
	"PromiseRejectionEvent": { comment: check, properties: { promise: "Promise<unknown>", reason: "unknown" } },
	"HTMLFormElement": { comment: check, properties: { "[string]": "unknown" } },
	"Window": { unknownResults: true, comment: check, properties: { opener: "unknown" } },
	// `window` is a Window & typeof globalThis, so the global's type has to change too.
	"opener": { comment: check, constant: "unknown", only: ["lib"] },
	"Notification": { unknownResults: true, comment: check, properties: { data: "unknown" } },
	"DigitalCredential": { comment: check, properties: { data: "unknown" } },
	"PaymentResponse": { unknownResults: true, comment: check, properties: { details: "unknown" } },
	"PaymentMethodChangeEvent": { comment: check, properties: { methodDetails: "unknown" } },
	"PaymentMethodData": { comment: check, properties: { data: "unknown" } },
	"PaymentDetailsModifier": { comment: check, properties: { data: "unknown" } },
	"PaymentDetailsUpdate": { comment: check, properties: { paymentMethodErrors: "unknown" } },
	"PerformanceMark": { comment: check, properties: { detail: "unknown" } },
	"PerformanceMeasure": { comment: check, properties: { detail: "unknown" } },
	"WebAssembly.Exception#getArg": unknownResult("exceptionTag: Tag, index: number"),
	"WebAssembly.Table#get": unknownResult("index: AddressValue"),
	"WebAssembly.ValueTypeMap": { comment: check, properties: { externref: "unknown" } },
	"XSLTProcessor#getParameter": unknownResult("namespaceURI: string | null, localName: string"),
	"WebGLRenderingContextBase#getBufferParameter": unknownResult("target: GLenum, pname: GLenum"),
	"WebGLRenderingContextBase#getExtension": unknownResult("name: string"),
	"WebGLRenderingContextBase#getFramebufferAttachmentParameter": unknownResult(
		"target: GLenum, attachment: GLenum, pname: GLenum",
	),
	"WebGLRenderingContextBase#getParameter": unknownResult("pname: GLenum"),
	"WebGLRenderingContextBase#getProgramParameter": unknownResult("program: WebGLProgram, pname: GLenum"),
	"WebGLRenderingContextBase#getRenderbufferParameter": unknownResult("target: GLenum, pname: GLenum"),
	"WebGLRenderingContextBase#getShaderParameter": unknownResult("shader: WebGLShader, pname: GLenum"),
	"WebGLRenderingContextBase#getTexParameter": unknownResult("target: GLenum, pname: GLenum"),
	"WebGLRenderingContextBase#getUniform": unknownResult("program: WebGLProgram, location: WebGLUniformLocation"),
	"WebGLRenderingContextBase#getVertexAttrib": unknownResult("index: GLuint, pname: GLenum"),
	"WebGL2RenderingContextBase#getActiveUniformBlockParameter": unknownResult(
		"program: WebGLProgram, uniformBlockIndex: GLuint, pname: GLenum",
	),
	"WebGL2RenderingContextBase#getActiveUniforms": {
		comment: check,
		inPlace: true,
		signatures: [
			"(program: WebGLProgram, uniformIndices: GLuint[], pname: GLenum): unknown",
			"(program: WebGLProgram, uniformIndices: Iterable<GLuint>, pname: GLenum): unknown",
		],
	},
	"WebGL2RenderingContextBase#getIndexedParameter": unknownResult("target: GLenum, index: GLuint"),
	"WebGL2RenderingContextBase#getInternalformatParameter": unknownResult(
		"target: GLenum, internalformat: GLenum, pname: GLenum",
	),
	"WebGL2RenderingContextBase#getQueryParameter": unknownResult("query: WebGLQuery, pname: GLenum"),
	"WebGL2RenderingContextBase#getSamplerParameter": unknownResult("sampler: WebGLSampler, pname: GLenum"),
	"WebGL2RenderingContextBase#getSyncParameter": unknownResult("sync: WebGLSync, pname: GLenum"),
	// Every `on*` event handler property returns `unknown` rather than `any`. The rest of the types
	// with such handlers say so in their entries above, and the global handlers (`onclick`) in "globalThis".
	"AbstractWorker": { unknownResults: true },
	"Animation": { unknownResults: true },
	"AudioDecoder": { unknownResults: true },
	"AudioEncoder": { unknownResults: true },
	"AudioScheduledSourceNode": { unknownResults: true },
	"AudioWorkletNode": { unknownResults: true },
	"BroadcastChannel": { unknownResults: true },
	"CloseWatcher": { unknownResults: true },
	"CookieStore": { unknownResults: true, only: ["lib"] },
	"DocumentPictureInPicture": { unknownResults: true },
	"Element": { unknownResults: true },
	"EventSource": { unknownResults: true },
	"FileReader": { unknownResults: true },
	"FontFaceSet": { unknownResults: true },
	"GPUDevice": { unknownResults: true },
	"GlobalEventHandlers": { unknownResults: true },
	"HTMLVideoElement": { unknownResults: true },
	"IDBDatabase": { unknownResults: true },
	"IDBOpenDBRequest": { unknownResults: true },
	"IDBRequest": { unknownResults: true },
	"IDBTransaction": { unknownResults: true },
	"MIDIAccess": { unknownResults: true },
	"MIDIInput": { unknownResults: true },
	"MIDIPort": { unknownResults: true },
	"MediaDevices": { unknownResults: true },
	"MediaKeySession": { unknownResults: true },
	"MediaQueryList": { unknownResults: true },
	"MediaRecorder": { unknownResults: true },
	"MediaStream": { unknownResults: true },
	"MediaStreamTrack": { unknownResults: true },
	"MessageEventTarget": { unknownResults: true },
	"Navigation": { unknownResults: true },
	"OfflineAudioContext": { unknownResults: true },
	"OffscreenCanvas": { unknownResults: true },
	"PaymentRequest": { unknownResults: true },
	"PermissionStatus": { unknownResults: true },
	"PictureInPictureWindow": { unknownResults: true },
	"RTCDTMFSender": { unknownResults: true },
	"RTCDtlsTransport": { unknownResults: true },
	"RTCIceTransport": { unknownResults: true },
	"RTCPeerConnection": { unknownResults: true },
	"RTCSctpTransport": { unknownResults: true },
	"RemotePlayback": { unknownResults: true },
	"ScreenOrientation": { unknownResults: true },
	"ScriptProcessorNode": { unknownResults: true },
	"SerialPort": { unknownResults: true },
	"ServiceWorkerContainer": { unknownResults: true },
	"ShadowRoot": { unknownResults: true },
	"SourceBufferList": { unknownResults: true },
	"SpeechSynthesis": { unknownResults: true },
	"SpeechSynthesisUtterance": { unknownResults: true },
	"TaskSignal": { unknownResults: true },
	"TextTrack": { unknownResults: true },
	"TextTrackList": { unknownResults: true },
	"VideoDecoder": { unknownResults: true },
	"VideoEncoder": { unknownResults: true },
	"VisualViewport": { unknownResults: true },
	"WakeLockSentinel": { unknownResults: true },
	"WebSocket": { unknownResults: true },
	"WindowEventHandlers": { unknownResults: true },
	"XMLHttpRequestEventTarget": { unknownResults: true },
	"OnErrorEventHandlerNonNull": { unknownResults: true },
	"globalThis": { unknownResults: true },
} satisfies Table;
