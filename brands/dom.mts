import type { Table } from "./types.mts";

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
		signatures: ["(handler: TimerHandler, timeout?: number, ...arguments: any[]): TimerId"],
	},
	"WindowOrWorkerGlobalScope#setInterval": {
		signatures: ["(handler: TimerHandler, timeout?: number, ...arguments: any[]): TimerId"],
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

	"Location#toString": { signatures: ["(): AbsoluteUrl"] },
	"HTMLCanvasElement#toDataURL": {
		comment: '"data:," for a canvas with no pixels, which is still a data URL.',
		signatures: ["(type?: string, quality?: number): DataUrl"],
	},

	"Headers#[Symbol.iterator]": {
		comment: "Iteration lowercases the names.",
		signatures: ["(): HeadersIterator<[LowercaseHeaderName, string]>"],
	},
	"Headers#entries": { signatures: ["(): HeadersIterator<[LowercaseHeaderName, string]>"] },
	"Headers#keys": { signatures: ["(): HeadersIterator<LowercaseHeaderName>"] },
	"ImportMeta#resolve": { signatures: ["(specifier: string): AbsoluteUrl"] },

	"CSS.escape": { signatures: ["(ident: string): CssIdentifier"] },

	// Properties of objects only the browser creates. Undici's Request, WebSocket and EventSource back
	// Node's globals, and the @types/node copy can't brand them, so their URLs stay plain.
	"Performance": { properties: { timeOrigin: "EpochMilliseconds" } },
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
		},
	},
	"PerformanceEventTiming": {
		properties: { processingStart: "PerformanceTimestamp", processingEnd: "PerformanceTimestamp" },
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
	"EncodedAudioChunk": { properties: { byteLength: "Bytes", duration: "Microseconds | null" } },
	"EncodedVideoChunk": { properties: { byteLength: "Bytes", duration: "Microseconds | null" } },
	"RTCDataChannel": { properties: { bufferedAmount: "Bytes" } },
	"RTCIceCandidate": { properties: { port: "Port | null", relatedPort: "Port | null" } },
	"RTCPeerConnectionIceErrorEvent": { properties: { port: "Port | null" } },
	"RTCCertificate": { properties: { expires: "EpochMilliseconds" } },
	"PushSubscription": { properties: { endpoint: "AbsoluteUrl", expirationTime: "EpochMilliseconds | null" } },
	"PublicKeyCredential": {
		comment: "WebAuthn's id is rawId in base64url. Only here: a PasswordCredential's id is a username.",
		properties: { id: "Base64Url" },
	},
	"Document": {
		comment: "referrer is empty when there is none, or the referrer policy hides it.",
		properties: { URL: "AbsoluteUrl", documentURI: "AbsoluteUrl", referrer: 'AbsoluteUrl | ""' },
	},
	"Node": { properties: { baseURI: "AbsoluteUrl" } },
	"ServiceWorker": { properties: { scriptURL: "AbsoluteUrl" } },
	"ServiceWorkerRegistration": { properties: { scope: "AbsoluteUrl" } },
	"NavigationDestination": { properties: { url: "AbsoluteUrl" } },
	"NavigationHistoryEntry": { properties: { url: "AbsoluteUrl | null" } },
	// An opaque origin (a data: URL, a sandboxed frame) serializes as the string "null". An <a>'s origin
	// is "" when its href is missing or invalid, so HyperlinkElementUtils stays plain.
	"URL": { properties: { origin: 'Origin | "null"' } },
	"Location": { properties: { origin: 'Origin | "null"' } },
	"BaseAudioContext": { properties: { currentTime: "Seconds" } },
	"AudioContext": { properties: { baseLatency: "Seconds", outputLatency: "Seconds" } },
	"AudioBuffer": { properties: { duration: "Seconds" } },
	"AudioData": { comment: "WebCodecs counts time in microseconds.", properties: { duration: "Microseconds" } },
	"VideoFrame": {
		comment: "A frame's or chunk's duration can be the caller's number, but it is microseconds either way.",
		properties: { duration: "Microseconds | null" },
	},
	"DeviceMotionEvent": { properties: { interval: "Milliseconds" } },
	"HTMLMediaElement": {
		comment: [
			"duration is NaN before the metadata loads, and Infinity for a live stream, which no type can rule out.",
			"currentSrc is empty before a source is chosen, and for a srcObject.",
		].join("\n"),
		properties: { duration: "Seconds | NaN", currentSrc: 'AbsoluteUrl | ""' },
	},
} satisfies Table;
