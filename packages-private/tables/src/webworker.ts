import type { Table } from "./types.ts";

// APIs only TypeScript's "webworker" lib declares, written into its copy. The worker lib also gets
// every entry of dom.ts and web.ts whose API it has: it declares most of the DOM lib's types again.

const bytes = (parameters: string) => ({ signatures: [`(${parameters}): Bytes`] });

const check = "`unknown` rather than `any`: check the value before using it.";

export default {
	"WorkerLocation#toString": { signatures: ["(): AbsoluteUrl"] },
	"WorkerLocation": {
		comment:
			'A worker\'s location is read-only, so href is branded as it is. An opaque origin, as a worker made from a data: URL has, is the string "null".',
		properties: { href: "AbsoluteUrl", origin: 'Origin | "null"' },
	},
	"Client": {
		comment: "The URL a service worker's client was created with.",
		properties: { url: "AbsoluteUrl" },
	},
	"FileReaderSync#readAsDataURL": { signatures: ["(blob: Blob): DataUrl"] },
	"FileReaderSync#readAsText": {
		comment: "Decoded as Blob#text() is, with any encoding: invalid sequences become U+FFFD.",
		signatures: ["(blob: Blob, encoding?: string): WellFormedString"],
	},
	"FileReaderSync#readAsBinaryString": {
		comment: "One code unit per byte, each at most 0xFF, so there are no lone surrogates.",
		signatures: ["(blob: Blob): WellFormedString"],
	},
	"FileSystemSyncAccessHandle#getSize": {
		comment: "The file's size, and how many bytes a read or a write moved.",
		...bytes(""),
	},
	"FileSystemSyncAccessHandle#read": bytes("buffer: AllowSharedBufferSource, options?: FileSystemReadWriteOptions"),
	"FileSystemSyncAccessHandle#write": bytes("buffer: AllowSharedBufferSource, options?: FileSystemReadWriteOptions"),
	"FileSystemSyncAccessHandle#truncate": { signatures: ["(newSize: Bytes): void"], strict: true },
	"PushMessageData#json": {
		comment: check,
		inPlace: true,
		signatures: ["(): unknown"],
	},
	"ExtendableMessageEvent": { comment: check, properties: { data: "unknown" } },
	"FetchEvent": { comment: check, properties: { preloadResponse: "Promise<unknown>" } },
	"RTCRtpScriptTransformer": { comment: check, properties: { options: "unknown" } },
	// What dom.ts says of the DOM's event handlers, for the worker scopes'.
	"WorkerGlobalScope": { unknownResults: true },
	"DedicatedWorkerGlobalScope": { unknownResults: true },
	"SharedWorkerGlobalScope": { unknownResults: true },
	"ServiceWorkerGlobalScope": { unknownResults: true },
} satisfies Table;
