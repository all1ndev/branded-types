import type { Table } from "./types.ts";

// The brands of the @types/node copy in packages-public-generated/node, which packages-private/scripts/src/lib/generate.ts writes in place.

export const prelude = `
// Inside "node:crypto", \`UUID\` means crypto's own type, so the table names the brand this way.
type BrandedUUID = UUID;
`;

const implemented = "What the runtime gets back is `unknown` rather than `any`; any function still fits.";
const check = "`unknown` rather than `any`: check the value before using it.";

export default {
	"fs.statSync": { returns: { Stats: "BrandedStats" } },
	"fs.lstatSync": { returns: { Stats: "BrandedStats" } },
	"Buffer#toString": {
		signatures: [
			"<E extends BinaryEncoding | TextEncoding>(encoding: E, start?: number, end?: number): Encoded<E, string>",
			// UTF-8 decoding replaces invalid input with U+FFFD; "utf16le" can give lone surrogates.
			"(encoding?: TextEncoding, start?: number, end?: number): WellFormedString",
		],
	},
	"Buffer#indexOf": {
		comment: "A buffer is shorter than 2 ** 53 bytes, so an index into it is safe.",
		signatures: [
			"(value: string | number | Uint8Array, start?: number, end?: number, encoding?: BufferEncoding): SafeInteger",
			"(value: string | number | Uint8Array, start: number, encoding: BufferEncoding): SafeInteger",
			"(value: string | number | Uint8Array, encoding: BufferEncoding): SafeInteger",
		],
	},
	"Buffer#lastIndexOf": {
		signatures: [
			"(value: string | number | Uint8Array, start?: number, end?: number, encoding?: BufferEncoding): SafeInteger",
			"(value: string | number | Uint8Array, start: number, encoding: BufferEncoding): SafeInteger",
			"(value: string | number | Uint8Array, encoding: BufferEncoding): SafeInteger",
		],
	},
	"Buffer#readUIntLE": {
		comment: "At most 6 bytes, so below 2 ** 48.",
		signatures: ["(offset: number, byteLength: number): SafeInteger"],
	},
	"Buffer#readUintLE": { signatures: ["(offset: number, byteLength: number): SafeInteger"] },
	"Buffer#readUIntBE": { signatures: ["(offset: number, byteLength: number): SafeInteger"] },
	"Buffer#readUintBE": { signatures: ["(offset: number, byteLength: number): SafeInteger"] },
	"Buffer#readIntLE": { signatures: ["(offset: number, byteLength: number): SafeInteger"] },
	"Buffer#readIntBE": { signatures: ["(offset: number, byteLength: number): SafeInteger"] },
	"BufferConstructor#alloc": {
		signatures: [
			"(size: Bytes, fill?: string | Uint8Array | number, encoding?: BufferEncoding): Buffer<ArrayBuffer>",
		],
		strict: true,
	},
	"BufferConstructor#allocUnsafe": { signatures: ["(size: Bytes): Buffer<ArrayBuffer>"], strict: true },
	"BufferConstructor#allocUnsafeSlow": { signatures: ["(size: Bytes): Buffer<ArrayBuffer>"], strict: true },
	"BufferConstructor#from": {
		comment:
			"A view of an ArrayBuffer takes its offset and length in bytes, as another view's byteOffset gives them.",
		signatures: [
			"<TArrayBuffer extends WithImplicitCoercion<ArrayBufferLike>>(arrayBuffer: TArrayBuffer, byteOffset?: Bytes, length?: Bytes): Buffer<ImplicitArrayBuffer<TArrayBuffer>>",
		],
		strict: true,
	},
	"Buffer#readUInt8": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUint8": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUInt16LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUint16LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUInt16BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUint16BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUInt32LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUint32LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUInt32BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readUint32BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readInt8": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readInt16LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readInt16BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readInt32LE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#readInt32BE": { signatures: ["(offset?: number): SafeInteger"] },
	"Buffer#write": {
		signatures: [
			"(string: string, encoding?: BufferEncoding): Bytes",
			"(string: string, offset: number, encoding?: BufferEncoding): Bytes",
			"(string: string, offset: number, length: number, encoding?: BufferEncoding): Bytes",
		],
	},
	"Buffer#copy": {
		signatures: ["(target: Uint8Array, targetStart?: number, sourceStart?: number, sourceEnd?: number): Bytes"],
	},
	"BufferConstructor#byteLength": {
		signatures: ["(string: string | NodeJS.ArrayBufferView | ArrayBufferLike, encoding?: BufferEncoding): Bytes"],
	},
	"setTimeout": {
		signatures: [
			"<TArgs extends any[]>(callback: (...args: TArgs) => void, delay?: Milliseconds, ...args: MakeVoidParameterOptional<TArgs>): NodeJS.Timeout",
		],
		strict: true,
	},
	"setInterval": {
		signatures: [
			"<TArgs extends any[]>(callback: (...args: TArgs) => void, delay?: Milliseconds, ...args: MakeVoidParameterOptional<TArgs>): NodeJS.Timeout",
		],
		strict: true,
	},
	"ImportMeta#resolve": { signatures: ["(specifier: string, parent?: string | URL): AbsoluteUrl"] },
	"fetch": {
		comment:
			"fetch bodies decode as UTF-8 with replacement. undici declares `text` as a property, so branding the global Response would reject undici's own instances: only fetch()'s result is branded.",
		// The brand is listed first in the intersection so its `text` wins. The original is restated
		// last, as for Math.floor in es2024.
		signatures: [
			"(input: string | URL | Request, init?: RequestInit): Promise<{ text(): Promise<WellFormedString> } & Response>",
			// Same parameters as the original, so the generator wouldn't restate it on its own.
			"(input: string | URL | Request, init?: RequestInit): Promise<Response>",
		],
	},
	"NodeJS.Process#cwd": { signatures: ["(): AbsolutePath"] },
	"NodeJS.Process#uptime": { signatures: ["(): Seconds"] },
	"NodeJS.Process#availableMemory": { signatures: ["(): Bytes"] },
	"NodeJS.Process#constrainedMemory": { signatures: ["(): Bytes"] },
	"NodeJS.Process#cpuUsage": {
		signatures: ["(previousValue?: CpuUsage): CpuUsage & { user: Microseconds; system: Microseconds }"],
	},
	"NodeJS.Process#threadCpuUsage": {
		signatures: ["(previousValue?: CpuUsage): CpuUsage & { user: Microseconds; system: Microseconds }"],
	},
	"NodeJS.Process#umask": {
		comment: "Setting the mask returns the previous one.",
		signatures: ["(): FileMode", "(mask: string | number): FileMode"],
	},
	"NodeJS.Process#resourceUsage": {
		signatures: [
			"(): ResourceUsage & { userCPUTime: Microseconds; systemCPUTime: Microseconds; maxRSS: Kilobytes; }",
		],
	},
	"globalThis.process.hrtime": {
		comment: "Without a previous time, hrtime() is a reading from an arbitrary point, not a duration.",
		signatures: ["(time: [number, number]): [Seconds, Nanoseconds]"],
	},
	"globalThis.process.memoryUsage": { signatures: ["(): { [K in keyof MemoryUsage]: Bytes }"] },
	"NodeJS.MemoryUsageFn#rss": { signatures: ["(): Bytes"] },
	"NodeJS.Timeout#[Symbol.toPrimitive]": {
		comment: "The timer's async id, which clearTimeout() also accepts.",
		signatures: ["(): AsyncId"],
	},
	"NodeJS.RequireResolve#paths": {
		comment: "null for built-in modules.",
		signatures: ["(request: string): AbsolutePath[] | null"],
	},
	"path.resolve": { signatures: ["(...paths: string[]): AbsolutePath"] },
	"path.join": { signatures: ["(path: AbsolutePath, ...paths: string[]): AbsolutePath"] },
	"path.normalize": { signatures: ["(path: AbsolutePath): AbsolutePath"] },
	"path.dirname": { signatures: ["(path: AbsolutePath): AbsolutePath"] },
	"path.toNamespacedPath": { signatures: ["(path: AbsolutePath): AbsolutePath"] },
	"path.parse": { signatures: ["(path: AbsolutePath): ParsedPath & { root: AbsolutePath; dir: AbsolutePath }"] },
	"path.isAbsolute": { signatures: ["(path: string): path is AbsolutePath"] },
	"path.extname": {
		comment: '"" for a name without a dot, and "." for one that ends in a dot.',
		signatures: ['(path: string): DottedExtension | "." | ""'],
	},
	"util.MIMEType": { properties: { essence: "MimeEssence" } },
	"util.MIMEType#toString": { signatures: ["(): MimeType"] },
	"url.fileURLToPath": {
		comment: '`windows: true` gives a Windows path, which isn\'t absolute on POSIX, and "C:" for file:///C:.',
		signatures: [
			"(url: string | URL, options?: FileUrlToPathOptions & { windows?: false | undefined }): AbsolutePath",
		],
	},
	"url.format": {
		comment: "Options can make the result differ from `href`, so only the plain call is branded.",
		signatures: ["(urlObject: URL): AbsoluteUrl"],
	},
	"url.URL#toString": { signatures: ["(): AbsoluteUrl"] },
	"url.URL#toJSON": { signatures: ["(): AbsoluteUrl"] },
	"url.URLSearchParams#toString": { signatures: ["(): FormUrlEncoded"] },
	"module.findPackageJSON": {
		signatures: ["(specifier: string | URL, base?: string | URL): AbsolutePath | undefined"],
	},
	"module.getCompileCacheDir": { signatures: ["(): AbsolutePath | undefined"] },
	"module.enableCompileCache": {
		comment: "A relative cache directory is resolved against the working directory.",
		signatures: [
			"(options?: string | EnableCompileCacheOptions): EnableCompileCacheResult & { directory?: AbsolutePath }",
		],
	},
	"module.SourceMap#findEntry": {
		signatures: ["(lineOffset: number, columnOffset: number): ZeroBasedSourceMapping<SourceMapping> | {}"],
	},
	"module.SourceMap#findOrigin": {
		signatures: ["(lineNumber: number, columnNumber: number): OneBasedPosition<SourceOrigin> | {}"],
	},
	"child_process.execSync": {
		comment:
			"Output with an encoding is decoded from one buffer per stream, like Buffer#toString().\nAn `any` options object infers nothing for E, so it defaults to any and the result stays unbranded.",
		signatures: [
			"<E extends TextEncoding | BinaryEncoding = any>(command: string, options: ExecSyncOptions & { encoding: E }): Encoded<E>",
		],
	},
	"child_process.execFileSync": {
		signatures: [
			"<E extends TextEncoding | BinaryEncoding = any>(file: string, options: ExecFileSyncOptions & { encoding: E }): Encoded<E>",
			"<E extends TextEncoding | BinaryEncoding = any>(file: string, args: readonly string[], options: ExecFileSyncOptions & { encoding: E }): Encoded<E>",
		],
	},
	"child_process.spawnSync": {
		signatures: [
			"<E extends TextEncoding | BinaryEncoding = any>(command: string, options: SpawnSyncOptions & { encoding: E }): SpawnSyncReturns<Encoded<E>>",
			"<E extends TextEncoding | BinaryEncoding = any>(command: string, args: readonly string[], options: SpawnSyncOptions & { encoding: E }): SpawnSyncReturns<Encoded<E>>",
		],
	},
	"stream.getDefaultHighWaterMark": {
		comment: "Object mode counts objects; otherwise the mark is in bytes.",
		signatures: ["(objectMode: false): Bytes", "(objectMode: true): Integer"],
	},
	"querystring.escape": {
		comment: "Escapes the same characters as encodeURIComponent().",
		signatures: ["(str: string): EncodedUriComponent"],
	},
	"fs.realpathSync": { signatures: ["(path: PathLike, options?: PathEncodingOption): AbsolutePath"] },
	"fs.realpathSync.native": { signatures: ["(path: PathLike, options?: PathEncodingOption): AbsolutePath"] },
	"fs.mkdtempSync": {
		comment: "A relative prefix or path gives a relative result, so only absolute input keeps the brand.",
		signatures: ["(prefix: AbsolutePath, options?: PathEncodingOption): AbsolutePath"],
	},
	"fs.mkdtempDisposableSync": {
		signatures: [
			"(prefix: AbsolutePath, options?: PathEncodingOption): DisposableTempDir & { path: AbsolutePath }",
		],
	},
	"fs.mkdirSync": {
		signatures: [
			"(path: AbsolutePath, options: MakeDirectoryOptions & { recursive: true }): AbsolutePath | undefined",
		],
	},
	"fs.openSync": { signatures: ["(path: PathLike, flags: OpenMode, mode?: Mode | null): FileDescriptor"] },
	"fs.openAsBlob": {
		signatures: ["(path: PathLike, options?: OpenAsBlobOptions): Promise<Blob & { readonly size: Bytes }>"],
	},
	"fs.readFileSync": {
		signatures: [
			"<E extends TextEncoding | BinaryEncoding>(path: PathOrFileDescriptor, options: E | { encoding: E; flag?: string | undefined }): Encoded<E>",
		],
	},
	"fs.readSync": {
		comment: "A file descriptor comes from fs.openSync(), fs.open() or a FileHandle's fd.",
		signatures: [
			"(fd: FileDescriptor, buffer: NodeJS.ArrayBufferView, offset: number, length: number, position: ReadPosition | null): Bytes",
			"(fd: FileDescriptor, buffer: NodeJS.ArrayBufferView, opts?: ReadOptions): Bytes",
		],
		strict: true,
	},
	"fs.writeSync": {
		signatures: [
			"(fd: FileDescriptor, buffer: NodeJS.ArrayBufferView, offset?: number | null, length?: number | null, position?: number | null): Bytes",
			"(fd: FileDescriptor, string: string, position?: number | null, encoding?: BufferEncoding | null): Bytes",
		],
		strict: true,
	},
	"fs.readvSync": {
		signatures: ["(fd: FileDescriptor, buffers: readonly NodeJS.ArrayBufferView[], position?: number): Bytes"],
		strict: true,
	},
	"fs.writevSync": {
		signatures: ["(fd: FileDescriptor, buffers: readonly NodeJS.ArrayBufferView[], position?: number): Bytes"],
		strict: true,
	},
	"fs.fstatSync": {
		signatures: [
			"(fd: FileDescriptor, options?: StatOptions & { bigint?: false | undefined }): BrandedStats",
			"(fd: FileDescriptor, options: StatOptions & { bigint: true }): BigIntStats",
			"(fd: FileDescriptor, options?: StatOptions): Stats | BigIntStats",
		],
		strict: true,
	},
	"fs.closeSync": { signatures: ["(fd: FileDescriptor): void"], strict: true },
	"fs.close": { signatures: ["(fd: FileDescriptor, callback?: NoParamCallback): void"], strict: true },
	"fs.fsyncSync": { signatures: ["(fd: FileDescriptor): void"], strict: true },
	"fs.fdatasyncSync": { signatures: ["(fd: FileDescriptor): void"], strict: true },
	"fs.ftruncateSync": { signatures: ["(fd: FileDescriptor, len?: number): void"], strict: true },
	"fs.ftruncate": {
		signatures: [
			"(fd: FileDescriptor, len: number | undefined, callback: NoParamCallback): void",
			"(fd: FileDescriptor, callback: NoParamCallback): void",
		],
		strict: true,
	},
	"fs.fsync": { signatures: ["(fd: FileDescriptor, callback: NoParamCallback): void"], strict: true },
	"fs.fdatasync": { signatures: ["(fd: FileDescriptor, callback: NoParamCallback): void"], strict: true },
	"fs.fchmod": { signatures: ["(fd: FileDescriptor, mode: Mode, callback: NoParamCallback): void"], strict: true },
	"fs.fchmodSync": { signatures: ["(fd: FileDescriptor, mode: Mode): void"], strict: true },
	"fs.futimes": {
		signatures: ["(fd: FileDescriptor, atime: TimeLike, mtime: TimeLike, callback: NoParamCallback): void"],
		strict: true,
	},
	"fs.futimesSync": { signatures: ["(fd: FileDescriptor, atime: TimeLike, mtime: TimeLike): void"], strict: true },
	"fs.fstat": {
		signatures: [
			"(fd: FileDescriptor, callback: (err: NodeJS.ErrnoException | null, stats: Stats) => void): void",
			"(fd: FileDescriptor, options: (StatOptions & { bigint?: false | undefined }) | undefined, callback: (err: NodeJS.ErrnoException | null, stats: Stats) => void): void",
			"(fd: FileDescriptor, options: StatOptions & { bigint: true }, callback: (err: NodeJS.ErrnoException | null, stats: BigIntStats) => void): void",
			"(fd: FileDescriptor, options: StatOptions | undefined, callback: (err: NodeJS.ErrnoException | null, stats: Stats | BigIntStats) => void): void",
		],
		strict: true,
	},
	"fs.read": {
		signatures: [
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, offset: number, length: number, position: ReadPosition | null, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView = NonSharedBuffer>(fd: FileDescriptor, options: ReadOptionsWithBuffer<TBuffer>, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, options: ReadOptions, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: TBuffer) => void): void",
			"(fd: FileDescriptor, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: NonSharedBuffer) => void): void",
		],
		strict: true,
	},
	"fs.write": {
		signatures: [
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, offset: number | undefined | null, length: number | undefined | null, position: number | undefined | null, callback: (err: NodeJS.ErrnoException | null, written: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, offset: number | undefined | null, length: number | undefined | null, callback: (err: NodeJS.ErrnoException | null, written: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, offset: number | undefined | null, callback: (err: NodeJS.ErrnoException | null, written: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, callback: (err: NodeJS.ErrnoException | null, written: number, buffer: TBuffer) => void): void",
			"<TBuffer extends NodeJS.ArrayBufferView>(fd: FileDescriptor, buffer: TBuffer, options: WriteOptions, callback: (err: NodeJS.ErrnoException | null, written: number, buffer: TBuffer) => void): void",
			"(fd: FileDescriptor, string: string, position: number | undefined | null, encoding: BufferEncoding | undefined | null, callback: (err: NodeJS.ErrnoException | null, written: number, str: string) => void): void",
			"(fd: FileDescriptor, string: string, position: number | undefined | null, callback: (err: NodeJS.ErrnoException | null, written: number, str: string) => void): void",
			"(fd: FileDescriptor, string: string, callback: (err: NodeJS.ErrnoException | null, written: number, str: string) => void): void",
		],
		strict: true,
	},
	"fs.readv": {
		signatures: [
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(fd: FileDescriptor, buffers: TBuffers, cb: (err: NodeJS.ErrnoException | null, bytesRead: number, buffers: TBuffers) => void): void",
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(fd: FileDescriptor, buffers: TBuffers, position: number | null, cb: (err: NodeJS.ErrnoException | null, bytesRead: number, buffers: TBuffers) => void): void",
		],
		strict: true,
	},
	"fs.writev": {
		signatures: [
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(fd: FileDescriptor, buffers: TBuffers, cb: (err: NodeJS.ErrnoException | null, bytesWritten: number, buffers: TBuffers) => void): void",
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(fd: FileDescriptor, buffers: TBuffers, position: number | null, cb: (err: NodeJS.ErrnoException | null, bytesWritten: number, buffers: TBuffers) => void): void",
		],
		strict: true,
	},
	"fs.chown": {
		comment:
			"A user or group id comes from process.getuid(), process.getgid(), os.userInfo() or Stats#uid and #gid.",
		signatures: ["(path: PathLike, uid: Uid, gid: Gid, callback: NoParamCallback): void"],
		strict: true,
	},
	"fs.chownSync": { signatures: ["(path: PathLike, uid: Uid, gid: Gid): void"], strict: true },
	"fs.lchown": {
		signatures: ["(path: PathLike, uid: Uid, gid: Gid, callback: NoParamCallback): void"],
		strict: true,
	},
	"fs.lchownSync": { signatures: ["(path: PathLike, uid: Uid, gid: Gid): void"], strict: true },
	"fs.fchown": {
		signatures: ["(fd: FileDescriptor, uid: Uid, gid: Gid, callback: NoParamCallback): void"],
		strict: true,
	},
	"fs.fchownSync": { signatures: ["(fd: FileDescriptor, uid: Uid, gid: Gid): void"], strict: true },
	"fs/promises.chown": { signatures: ["(path: PathLike, uid: Uid, gid: Gid): Promise<void>"], strict: true },
	"fs/promises.lchown": { signatures: ["(path: PathLike, uid: Uid, gid: Gid): Promise<void>"], strict: true },
	"fs/promises.FileHandle#chown": { signatures: ["(uid: Uid, gid: Gid): Promise<void>"], strict: true },
	"tty.isatty": { signatures: ["(fd: FileDescriptor): boolean"], strict: true },
	"dgram.Socket#setRecvBufferSize": { signatures: ["(size: Bytes): void"], strict: true },
	"dgram.Socket#setSendBufferSize": { signatures: ["(size: Bytes): void"], strict: true },
	"http2.Http2Session#setLocalWindowSize": { signatures: ["(windowSize: Bytes): void"], strict: true },
	"tls.TLSSocket#setMaxSendFragment": { signatures: ["(size: Bytes): boolean"], strict: true },
	"zlib.setMaxZipContentSize": { signatures: ["(size: Bytes): void"], strict: true },
	"test.test.MockTimers#tick": { signatures: ["(milliseconds: Milliseconds): void"], strict: true },
	"test.test.MockTimers#setTime": {
		comment: "The mocked Date.now().",
		signatures: ["(milliseconds: EpochMilliseconds): void"],
		strict: true,
	},
	"http2.Http2Session#goaway": {
		signatures: ["(code?: number, lastStreamID?: Http2StreamId, opaqueData?: NodeJS.ArrayBufferView): void"],
		strict: true,
	},
	"net.Socket#setTimeout": {
		signatures: ["(timeout: Milliseconds, callback?: () => void): this"],
		strict: true,
	},
	"net.Socket#setKeepAlive": {
		signatures: ["(enable?: boolean, initialDelay?: Milliseconds, interval?: Milliseconds, count?: number): this"],
		strict: true,
	},
	"net.Server#listen": {
		comment: "0 asks the system for a free port.",
		signatures: [
			"(port?: Port, hostname?: string, backlog?: number, listeningListener?: () => void): this",
			"(port?: Port, hostname?: string, listeningListener?: () => void): this",
			"(port?: Port, backlog?: number, listeningListener?: () => void): this",
			"(port?: Port, listeningListener?: () => void): this",
		],
		strict: true,
	},
	"dgram.Socket#bind": {
		signatures: [
			"(port?: Port, address?: string, callback?: () => void): this",
			"(port: Port, callback: () => void): this",
		],
		strict: true,
	},
	"dgram.Socket#connect": {
		signatures: [
			"(port: Port, address?: string, callback?: () => void): void",
			"(port: Port, callback: () => void): void",
		],
		strict: true,
	},
	"dgram.Socket#connectSync": { signatures: ["(port: Port, address?: string): void"], strict: true },
	"dgram.Socket#send": {
		signatures: [
			"(msg: string | NodeJS.ArrayBufferView | readonly any[], port?: Port, address?: string, callback?: (error: Error | null, bytes: number) => void): void",
			"(msg: string | NodeJS.ArrayBufferView | readonly any[], port?: Port, callback?: (error: Error | null, bytes: number) => void): void",
			"(msg: string | NodeJS.ArrayBufferView, offset: number, length: number, port?: Port, address?: string, callback?: (error: Error | null, bytes: number) => void): void",
			"(msg: string | NodeJS.ArrayBufferView, offset: number, length: number, port?: Port, callback?: (error: Error | null, bytes: number) => void): void",
		],
		strict: true,
	},
	"tls.connect": {
		signatures: [
			"(port: Port, host?: string, options?: ConnectionOptions, secureConnectListener?: () => void): TLSSocket",
			"(port: Port, options?: ConnectionOptions, secureConnectListener?: () => void): TLSSocket",
		],
		strict: true,
	},
	"dns.lookupService": {
		signatures: [
			"(address: string, port: Port, callback: (err: NodeJS.ErrnoException | null, hostname: string, service: string) => void): void",
		],
		strict: true,
	},
	"dns/promises.lookupService": {
		signatures: ["(address: string, port: Port): Promise<{ hostname: string; service: string }>"],
		strict: true,
	},
	"inspector.open": { signatures: ["(port?: Port, host?: string, wait?: boolean): Disposable"], strict: true },
	"http.ClientRequest#setTimeout": {
		signatures: ["(timeout: Milliseconds, callback?: () => void): this"],
		strict: true,
	},
	"http.ClientRequest#setSocketKeepAlive": {
		signatures: ["(enable?: boolean, initialDelay?: Milliseconds): void"],
		strict: true,
	},
	"http.OutgoingMessage#setTimeout": {
		signatures: ["(msecs: Milliseconds, callback?: () => void): this"],
		strict: true,
	},
	"http.IncomingMessage#setTimeout": {
		signatures: ["(msecs: Milliseconds, callback?: () => void): this"],
		strict: true,
	},
	"timers/promises.Scheduler#wait": {
		signatures: ["(delay: Milliseconds, options?: { signal?: AbortSignal }): Promise<void>"],
		strict: true,
	},
	"worker_threads.postMessageToThread": {
		signatures: [
			"(threadId: ThreadId, value: any, timeout?: Milliseconds): Promise<void>",
			"(threadId: ThreadId, value: any, transferList: readonly Transferable[], timeout?: Milliseconds): Promise<void>",
		],
		strict: true,
	},
	"timers/promises.setTimeout": {
		signatures: ["<T = void>(delay?: Milliseconds, value?: T, options?: TimerOptions): Promise<T>"],
		strict: true,
	},
	"timers/promises.setInterval": {
		signatures: ["<T = void>(delay?: Milliseconds, value?: T, options?: TimerOptions): NodeJS.AsyncIterator<T>"],
		strict: true,
	},
	"fs/promises.realpath": { signatures: ["(path: PathLike, options?: PathEncodingOption): Promise<AbsolutePath>"] },
	"fs/promises.mkdtemp": {
		signatures: ["(prefix: AbsolutePath, options?: PathEncodingOption): Promise<AbsolutePath>"],
	},
	"fs/promises.mkdtempDisposable": {
		signatures: [
			"(prefix: AbsolutePath, options?: PathEncodingOption): Promise<DisposableTempDir & { path: AbsolutePath }>",
		],
	},
	"fs/promises.mkdir": {
		signatures: [
			"(path: AbsolutePath, options: MakeDirectoryOptions & { recursive: true }): Promise<AbsolutePath | undefined>",
		],
	},
	"fs/promises.open": {
		signatures: [
			"(path: PathLike, flags?: string | number, mode?: Mode): Promise<FileHandle & { readonly fd: FileDescriptor }>",
		],
	},
	"fs/promises.readFile": {
		signatures: [
			"<E extends TextEncoding | BinaryEncoding>(path: PathLike | FileHandle, options: E | { encoding: E; flag?: OpenMode | undefined; signal?: AbortSignal | undefined }): Promise<Encoded<E>>",
		],
	},
	"fs/promises.stat": {
		signatures: [
			"(path: PathLike): Promise<BrandedStats>",
			"(path: PathLike, opts?: StatOptions & { bigint?: false | undefined; throwIfNoEntry?: true | undefined }): Promise<BrandedStats>",
			"(path: PathLike, opts: StatOptions & { bigint?: false | undefined; throwIfNoEntry: false }): Promise<BrandedStats | undefined>",
		],
	},
	"fs/promises.lstat": {
		signatures: ["(path: PathLike, opts?: StatOptions & { bigint?: false | undefined }): Promise<BrandedStats>"],
	},
	"fs/promises.statfs": {
		signatures: [
			"(path: PathLike, opts?: StatFsOptions & { bigint?: false | undefined }): Promise<BrandedStatsFs>",
		],
	},
	"fs/promises.FileHandle#stat": {
		signatures: ["(opts?: StatOptions & { bigint?: false | undefined }): Promise<BrandedStats>"],
	},
	"fs/promises.FileHandle#readFile": {
		signatures: [
			"<E extends TextEncoding | BinaryEncoding>(options: E | { encoding: E; signal?: AbortSignal | undefined }): Promise<Encoded<E>>",
		],
	},
	"fs/promises.FileHandle#read": {
		signatures: [
			"<T extends NodeJS.ArrayBufferView>(buffer: T, offset?: number | null, length?: number | null, position?: ReadPosition | null): Promise<FileReadResult<T> & { bytesRead: Bytes }>",
			"<T extends NodeJS.ArrayBufferView>(buffer: T, options?: ReadOptions): Promise<FileReadResult<T> & { bytesRead: Bytes }>",
			"<T extends NodeJS.ArrayBufferView = NonSharedBuffer>(options?: ReadOptionsWithBuffer<T>): Promise<FileReadResult<T> & { bytesRead: Bytes }>",
		],
	},
	"fs/promises.FileHandle#readv": {
		signatures: [
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(buffers: TBuffers, position?: number): Promise<ReadVResult<TBuffers> & { bytesRead: Bytes }>",
		],
	},
	"fs/promises.FileHandle#write": {
		signatures: [
			"<TBuffer extends NodeJS.ArrayBufferView>(buffer: TBuffer, offset?: number | null, length?: number | null, position?: number | null): Promise<{ bytesWritten: Bytes; buffer: TBuffer }>",
			"<TBuffer extends Uint8Array>(buffer: TBuffer, options?: { offset?: number; length?: number; position?: number }): Promise<{ bytesWritten: Bytes; buffer: TBuffer }>",
			"(data: string, position?: number | null, encoding?: BufferEncoding | null): Promise<{ bytesWritten: Bytes; buffer: string }>",
		],
	},
	"fs/promises.FileHandle#writev": {
		signatures: [
			"<TBuffers extends readonly NodeJS.ArrayBufferView[]>(buffers: TBuffers, position?: number): Promise<WriteVResult<TBuffers> & { bytesWritten: Bytes }>",
		],
	},
	"buffer.resolveObjectURL": { signatures: ["(id: string): (Blob & { readonly size: Bytes }) | undefined"] },
	"buffer.Blob#text": {
		comment: "Blobs decode as UTF-8 with replacement, so the text has no lone surrogates.",
		signatures: ["(): Promise<WellFormedString>"],
	},
	"buffer.Blob#textStream": {
		// Not the global ReadableStream, so it's named by module.
		signatures: ['(): import("node:stream/web").ReadableStream<WellFormedString>'],
	},
	"os.homedir": { signatures: ["(): AbsolutePath"] },
	"os.tmpdir": { signatures: ["(): AbsolutePath"] },
	"os.uptime": { signatures: ["(): Seconds"] },
	"os.totalmem": { signatures: ["(): Bytes"] },
	"os.freemem": { signatures: ["(): Bytes"] },
	"os.availableParallelism": { signatures: ["(): SafeInteger"] },
	"os.cpus": {
		signatures: [
			"(): (CpuInfo & { times: { user: Milliseconds; nice: Milliseconds; sys: Milliseconds; idle: Milliseconds; irq: Milliseconds }; })[]",
		],
	},
	"os.userInfo": {
		comment: 'Other encodings ("hex", "utf16le") don\'t give a path, like PathEncodingOption.',
		signatures: [
			"(options?: UserInfoOptionsWithStringEncoding & { encoding?: TextEncoding | undefined }): UserInfo<string> & { uid: Uid; gid: Gid; homedir: AbsolutePath }",
		],
	},
	"os.networkInterfaces": {
		signatures: [
			"(): NodeJS.Dict< ( | (NetworkInterfaceInfoIPv4 & { address: IPv4; netmask: IPv4; mac: MacAddress; cidr: Cidr | null }) | (NetworkInterfaceInfoIPv6 & { address: IPv6; netmask: IPv6; mac: MacAddress; cidr: Cidr | null }) )[] >",
		],
	},
	"crypto.Hash#digest": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.Hmac#digest": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.Cipheriv#update": {
		comment: "Cipher output goes through a string decoder, so each chunk is whole hex pairs or base64 groups.",
		signatures: [
			"<E extends BinaryEncoding>(data: string | NodeJS.ArrayBufferView, inputEncoding: BufferEncoding | null | undefined, outputEncoding: E): Encoded<E>",
		],
	},
	"crypto.Cipheriv#final": {
		signatures: ["<E extends BinaryEncoding>(outputEncoding: E): Encoded<E>"],
	},
	"crypto.Decipheriv#update": {
		signatures: [
			"<E extends BinaryEncoding>(data: string | NodeJS.ArrayBufferView, inputEncoding: BufferEncoding | null | undefined, outputEncoding: E): Encoded<E>",
		],
	},
	"crypto.Decipheriv#final": {
		signatures: ["<E extends BinaryEncoding>(outputEncoding: E): Encoded<E>"],
	},
	"crypto.Sign#sign": {
		signatures: [
			"<E extends BinaryEncoding>(privateKey: KeyLike | SignKeyObjectInput | SignPrivateKeyInput | SignRawPrivateKeyInput | SignJsonWebKeyInput, outputFormat: E): Encoded<E>",
		],
	},
	"crypto.DiffieHellman#generateKeys": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.DiffieHellman#computeSecret": {
		signatures: [
			"<E extends BinaryEncoding>(otherPublicKey: BinaryLike, inputEncoding: BufferEncoding | null | undefined, outputEncoding: E): Encoded<E>",
		],
	},
	"crypto.DiffieHellman#getPrime": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.DiffieHellman#getGenerator": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.DiffieHellman#getPublicKey": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.DiffieHellman#getPrivateKey": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.ECDH#generateKeys": {
		signatures: ["<E extends BinaryEncoding>(encoding: E, format?: ECDHKeyFormat): Encoded<E>"],
	},
	"crypto.ECDH#computeSecret": {
		signatures: [
			"<E extends BinaryEncoding>(otherPublicKey: BinaryLike, inputEncoding: BufferEncoding | null | undefined, outputEncoding: E): Encoded<E>",
		],
	},
	"crypto.ECDH#getPrivateKey": { signatures: ["<E extends BinaryEncoding>(encoding: E): Encoded<E>"] },
	"crypto.ECDH#getPublicKey": {
		signatures: ["<E extends BinaryEncoding>(encoding: E, format?: ECDHKeyFormat): Encoded<E>"],
	},
	"crypto.KeyObject#export": {
		signatures: [
			'(options: (PublicKeyExportOptions | PrivateKeyExportOptions) & { format: "pem" }): Pem',
			"(options: JwkKeyExportOptions): BrandedJsonWebKey<webcrypto.JsonWebKey>",
		],
	},
	"crypto.X509Certificate#checkIP": { signatures: ["(ip: string): IPv4 | IPv6 | undefined"] },
	"crypto.X509Certificate#toJSON": {
		comment: "toJSON() returns the PEM certificate too, not JSON.",
		signatures: ["(): Pem"],
	},
	"crypto.X509Certificate#toString": { signatures: ["(): Pem"] },
	"crypto.X509Certificate#toLegacyObject": { signatures: ["(): BrandedPeerCertificate"] },
	"crypto.hash": {
		comment: '"hex" is the default output encoding.',
		signatures: [
			"(algorithm: string, data: BinaryLike): Hex",
			"<E extends BinaryEncoding>(algorithm: string, data: BinaryLike, options: E): Encoded<E>",
		],
	},
	"async_hooks.HookCallbacks#init": {
		comment:
			"The ids the runtime passes the hooks. The hooks are methods, which TypeScript compares bivariantly, so a hook typed with plain numbers still fits.",
		signatures: ["(asyncId: AsyncId, type: string, triggerAsyncId: AsyncId, resource: object): void"],
		strict: true,
	},
	"async_hooks.HookCallbacks#before": { signatures: ["(asyncId: AsyncId): void"], strict: true },
	"async_hooks.HookCallbacks#after": { signatures: ["(asyncId: AsyncId): void"], strict: true },
	"async_hooks.HookCallbacks#promiseResolve": { signatures: ["(asyncId: AsyncId): void"], strict: true },
	"async_hooks.HookCallbacks#destroy": { signatures: ["(asyncId: AsyncId): void"], strict: true },
	"net.OnReadOpts#callback": {
		comment:
			"The bytes the socket read into the buffer. A method, so a callback typed with a plain number still fits.",
		signatures: ["(bytesWritten: Bytes, buffer: Uint8Array): boolean"],
		strict: true,
	},
	"http.Server#setTimeout": {
		signatures: ["(msecs?: Milliseconds, callback?: (socket: net.Socket) => void): this"],
		strict: true,
	},
	"tty.ReadStream#constructor": {
		signatures: ["(fd: FileDescriptor, options?: net.SocketConstructorOpts): ReadStream"],
		strict: true,
	},
	"tty.WriteStream#constructor": { signatures: ["(fd: FileDescriptor): WriteStream"], strict: true },
	"crypto.randomBytes": {
		signatures: [
			"(size: Bytes): NonSharedBuffer",
			"(size: Bytes, callback: (err: Error | null, buf: NonSharedBuffer) => void): void",
		],
		strict: true,
	},
	"crypto.pseudoRandomBytes": {
		signatures: [
			"(size: Bytes): NonSharedBuffer",
			"(size: Bytes, callback: (err: Error | null, buf: NonSharedBuffer) => void): void",
		],
		strict: true,
	},
	"url.URL.createObjectURL": { comment: "A blob: URL.", signatures: ["(blob: Blob): AbsoluteUrl"] },
	"stream/iter.Writer#end": {
		comment: "The total bytes written; endSync gives -1 when it can't end synchronously.",
		signatures: ["(options?: WriteOptions): Promise<Bytes>"],
	},
	"stream/iter.Writer#endSync": { signatures: ["(): Bytes | -1"] },
	"crypto.randomUUID": { signatures: ["(options?: RandomUUIDOptions): BrandedUUID"] },
	"crypto.randomInt": {
		comment: "Node requires max - min < 2 ** 48, so the result is always safe.",
		signatures: ["(max: number): SafeInteger", "(min: number, max: number): SafeInteger"],
	},
	"crypto.randomUUIDv7": { signatures: ["(options?: RandomUUIDV7Options): BrandedUUID"] },
	"crypto.getCipherInfo": {
		signatures: [
			"(nameOrNid: string | number, options?: CipherInfoOptions): (CipherInfo & { keyLength: Bytes; blockSize?: Bytes; ivLength?: Bytes }) | undefined",
		],
	},
	"crypto.secureHeapUsed": { signatures: ["(): SecureHeapUsage & { total: Bytes; min: Bytes; used: Bytes }"] },
	"crypto.webcrypto.Crypto#randomUUID": { signatures: ["(): BrandedUUID"] },
	"tls.getCACertificates": { signatures: ['(type?: "default" | "system" | "bundled" | "extra"): Pem[]'] },
	"tls.TLSSocket#getCertificate": { signatures: ["(): BrandedPeerCertificate | object | null"] },
	"perf_hooks.monitorEventLoopDelay": {
		signatures: ["(options?: EventLoopMonitorOptions): EventLoopDelays & ELDHistogram"],
	},
	"perf_hooks.eventLoopUtilization": {
		signatures: [
			"(utilization1?: EventLoopUtilization, utilization2?: EventLoopUtilization): BrandedEventLoopUtilization",
		],
	},
	"perf_hooks.Performance#now": { signatures: ["(): PerformanceTimestamp"] },
	"perf_hooks.Performance#mark": {
		comment: "A caller-supplied start time keeps the brand only if it already has it.",
		signatures: [
			"(markName: string, markOptions?: PerformanceMarkOptions & { startTime?: PerformanceTimestamp | undefined }): PerformanceMark & { readonly startTime: PerformanceTimestamp }",
		],
	},
	"perf_hooks.Performance#measure": {
		comment:
			"A named start mark can carry a caller's start time, so only a measure from the time origin or\nfrom a branded start keeps startTime branded.",
		signatures: [
			"(measureName: string): PerformanceMeasure & { readonly startTime: PerformanceTimestamp; readonly duration: Milliseconds }",
			"(measureName: string, startMark?: string, endMark?: string): PerformanceMeasure & { readonly duration: Milliseconds }",
			"(measureName: string, options: PerformanceMeasureOptions & { start: PerformanceTimestamp }, endMark?: string): PerformanceMeasure & { readonly startTime: PerformanceTimestamp; readonly duration: Milliseconds }",
			"(measureName: string, options: PerformanceMeasureOptions, endMark?: string): PerformanceMeasure & { readonly duration: Milliseconds }",
		],
	},
	"perf_hooks.Performance#getEntries": { signatures: ["(): BrandedPerformanceEntry[]"] },
	"perf_hooks.Performance#getEntriesByName": {
		signatures: ["(name: string, type?: EntryType): BrandedPerformanceEntry[]"],
	},
	"perf_hooks.Performance#getEntriesByType": {
		signatures: [
			'(type: "resource"): BrandedPerformanceResourceTiming[]',
			"(type: EntryType): BrandedPerformanceEntry[]",
		],
	},
	"perf_hooks.Performance#eventLoopUtilization": {
		signatures: [
			"(utilization1?: EventLoopUtilization, utilization2?: EventLoopUtilization): BrandedEventLoopUtilization",
		],
	},
	"perf_hooks.PerformanceObserverEntryList#getEntries": { signatures: ["(): BrandedPerformanceEntry[]"] },
	"perf_hooks.PerformanceObserverEntryList#getEntriesByName": {
		signatures: ["(name: string, type?: EntryType): BrandedPerformanceEntry[]"],
	},
	"perf_hooks.PerformanceObserverEntryList#getEntriesByType": {
		signatures: [
			'(type: "resource"): BrandedPerformanceResourceTiming[]',
			"(type: EntryType): BrandedPerformanceEntry[]",
		],
	},
	"perf_hooks.PerformanceObserver#takeRecords": { signatures: ["(): BrandedPerformanceEntry[]"] },
	"v8.cachedDataVersionTag": { signatures: ["(): Uint32"] },
	"v8.getHeapStatistics": { signatures: ["(): SizesInBytes<HeapInfo>"] },
	"v8.getHeapSpaceStatistics": { signatures: ["(): SizesInBytes<HeapSpaceInfo>[]"] },
	"v8.getHeapCodeStatistics": { signatures: ["(): SizesInBytes<HeapCodeStatistics>"] },
	"v8.SyncCPUProfileHandle#stop": {
		comment: "Profiles are the JSON of a .cpuprofile or .heapprofile file.",
		signatures: ["(): Json"],
	},
	"v8.SyncHeapProfileHandle#stop": { signatures: ["(): Json"] },
	"v8.CPUProfileHandle#stop": { signatures: ["(): Promise<Json>"] },
	"v8.HeapProfileHandle#stop": { signatures: ["(): Promise<Json>"] },
	"v8.GCProfiler#stop": {
		signatures: [
			'(): { startTime: EpochMilliseconds; endTime: EpochMilliseconds; statistics: BrandedGCStatistics<GCProfilerResult["statistics"][number]>[]; } & GCProfilerResult',
		],
	},
	"worker_threads.Worker#cpuUsage": {
		signatures: [
			"(prev?: NodeJS.CpuUsage): Promise<NodeJS.CpuUsage & { user: Microseconds; system: Microseconds }>",
		],
	},
	"worker_threads.Worker#getHeapStatistics": { signatures: ["(): Promise<SizesInBytes<HeapInfo>>"] },
	"vm.measureMemory": {
		signatures: [
			"(options?: MeasureMemoryOptions): Promise<{ total: { jsMemoryEstimate: Bytes; jsMemoryRange: [Bytes, Bytes] } } & MemoryMeasurement>",
		],
	},
	"util.toUSVString": {
		comment: "Unpaired surrogates become U+FFFD.",
		signatures: ["(string: string): WellFormedString"],
	},
	"util.getCallSites": {
		signatures: [
			"(frameCount?: number, options?: GetCallSitesOptions): BrandedCallSite[]",
			"(options: GetCallSitesOptions): BrandedCallSite[]",
		],
	},
	"util.TextDecoder#decode": {
		comment:
			"Decoders replace invalid sequences with U+FFFD (or throw when fatal), so the result has no lone surrogates.",
		signatures: ["(input?: NodeJS.AllowSharedBufferSource, options?: TextDecodeOptions): WellFormedString"],
	},
	"util.TextEncoder#encodeInto": {
		comment: "`read` counts UTF-16 code units, so it stays a plain number.",
		signatures: ["(source: string, destination: Uint8Array): TextEncoderEncodeIntoResult & { written: Bytes }"],
	},
	"TextDecoder#decode": {
		// @types/node 26 declares the global TextDecoder and TextEncoder as extending util's, so they need
		// the same overloads: otherwise the DOM lib's declarations of them no longer match their base.
		signatures: ["(input?: NodeJS.AllowSharedBufferSource, options?: TextDecodeOptions): WellFormedString"],
	},
	"TextEncoder#encodeInto": {
		signatures: ["(source: string, destination: Uint8Array): TextEncoderEncodeIntoResult & { written: Bytes }"],
	},
	"zlib.crc32": { signatures: ["(data: string | NodeJS.ArrayBufferView, value?: number): Uint32"] },
	"sqlite.DatabaseSync#location": {
		comment: "null for an in-memory or temporary database.",
		signatures: ["(dbName?: string): AbsolutePath | null"],
	},
	"sqlite.StatementSync#run": {
		signatures: [
			"(...anonymousParameters: SQLInputValue[]): BrandedChanges",
			"(namedParameters: Record<string, SQLInputValue>, ...anonymousParameters: SQLInputValue[]): BrandedChanges",
		],
	},
	"sqlite.SQLTagStore#run": {
		signatures: ["(stringElements: TemplateStringsArray, ...boundParameters: SQLInputValue[]): BrandedChanges"],
	},
	"tty.WriteStream#getWindowSize": { signatures: ["(): [columns: Integer, rows: Integer]"] },
	"readline.Interface#getCursorPos": { signatures: ["(): CursorPos & { rows: ZeroBased; cols: ZeroBased }"] },
	"test.test.MockFunctionContext#callCount": { signatures: ["(): Integer"] },
	"test.test.MockPropertyContext#accessCount": { signatures: ["(): Integer"] },
	"ffi.dlsym": { signatures: ["(handle: DynamicLibrary, symbol: string): Pointer"] },
	"ffi.getRawPointer": { signatures: ["(source: ArrayBuffer | NodeJS.ArrayBufferView): Pointer"] },
	"ffi.getCurrentEventLoop": { signatures: ["(): Pointer"] },
	"ffi.getInt8": { signatures: ["(pointer: bigint, offset?: number): SafeInteger"] },
	"ffi.getUint8": { signatures: ["(pointer: bigint, offset?: number): SafeInteger"] },
	"ffi.getInt16": { signatures: ["(pointer: bigint, offset?: number): SafeInteger"] },
	"ffi.getUint16": { signatures: ["(pointer: bigint, offset?: number): SafeInteger"] },
	"ffi.getInt32": { signatures: ["(pointer: bigint, offset?: number): SafeInteger"] },
	"ffi.getUint32": { signatures: ["(pointer: bigint, offset?: number): Uint32"] },
	"ffi.DynamicLibrary#getSymbol": { signatures: ["(name: string): Pointer"] },
	"ffi.DynamicLibrary#getSymbols": { signatures: ["(): Record<string, Pointer>"] },
	"ffi.DynamicLibrary#registerCallback": {
		signatures: [
			"(callback: () => void): Pointer",
			"<const T extends FunctionSignature>(signature: T, callback: CallbackFunctionFromSignature<T>): Pointer",
		],
	},
	"net.isIPv4": { signatures: ["(input: string): input is IPv4"] },
	"net.isIPv6": { signatures: ["(input: string): input is IPv6"] },
	"net.getDefaultAutoSelectFamilyAttemptTimeout": { signatures: ["(): Milliseconds"] },
	"net.Server#address": {
		comment: "A string for a pipe or Unix domain socket.",
		signatures: ["(): BrandedAddressInfo | string | null"],
	},
	"net.Socket#address": { signatures: ["(): BrandedAddressInfo | {}"] },
	"net.BoundSocket#address": { signatures: ["(): BrandedAddressInfo"] },
	"dgram.Socket#address": { signatures: ["(): BrandedAddressInfo"] },
	"dgram.Socket#remoteAddress": { signatures: ["(): BrandedAddressInfo"] },
	"dgram.Socket#bindSync": {
		signatures: ["(options?: BindSyncOptions): BrandedAddressInfo"],
	},
	"dgram.Socket#getRecvBufferSize": { signatures: ["(): Bytes"] },
	"dgram.Socket#getSendBufferSize": { signatures: ["(): Bytes"] },
	"dgram.Socket#getSendQueueSize": { signatures: ["(): Bytes"] },
	"dgram.Socket#getSendQueueCount": { signatures: ["(): Integer"] },
	"http.validateHeaderName": {
		comment: "Throws unless the name is a valid header token.",
		signatures: ["(name: string): asserts name is HeaderName"],
	},
	"http.OutgoingMessage#getHeaderNames": {
		comment: "Names are stored in lowercase, and setHeader() has already validated them.",
		signatures: ["(): LowercaseHeaderName[]"],
	},
	"http.ClientRequest#getRawHeaderNames": { signatures: ["(): HeaderName[]"] },
	"http.maxHeaderSize": {
		comment: "A getter with no setter: --max-http-header-size sets it, 16 KiB by default.",
		constant: "Bytes",
	},
	"http2.getDefaultSettings": { signatures: ["(): BrandedSettings"] },
	"http2.getUnpackedSettings": { signatures: ["(buf: Uint8Array): BrandedSettings"] },
	"dns/promises.lookup": {
		signatures: [
			"(hostname: string, family: number): Promise<BrandedLookupAddress>",
			"(hostname: string, options: LookupOneOptions): Promise<BrandedLookupAddress>",
			"(hostname: string, options: LookupAllOptions): Promise<BrandedLookupAddress[]>",
			"(hostname: string, options: LookupOptions): Promise<BrandedLookupAddress | BrandedLookupAddress[]>",
			"(hostname: string): Promise<BrandedLookupAddress>",
		],
	},
	"dns/promises.resolve": {
		signatures: [
			"(hostname: string): Promise<IPv4[]>",
			'(hostname: string, rrtype: "A"): Promise<IPv4[]>',
			'(hostname: string, rrtype: "AAAA"): Promise<IPv6[]>',
		],
	},
	"dns/promises.resolve4": {
		signatures: [
			"(hostname: string): Promise<IPv4[]>",
			"(hostname: string, options: ResolveWithTtlOptions): Promise<(RecordWithTtl & { address: IPv4; ttl: Seconds })[]>",
		],
	},
	"dns/promises.resolve6": {
		signatures: [
			"(hostname: string): Promise<IPv6[]>",
			"(hostname: string, options: ResolveWithTtlOptions): Promise<(RecordWithTtl & { address: IPv6; ttl: Seconds })[]>",
		],
	},
	"dns/promises.resolveSoa": { signatures: ["(hostname: string): Promise<BrandedSoaRecord>"] },
	"dns/promises.resolveSrv": { signatures: ["(hostname: string): Promise<(SrvRecord & { port: Port })[]>"] },
	"async_hooks.executionAsyncId": { signatures: ["(): AsyncId"] },
	"async_hooks.triggerAsyncId": { signatures: ["(): AsyncId"] },
	"async_hooks.AsyncResource#asyncId": { signatures: ["(): AsyncId"] },
	"async_hooks.AsyncResource#triggerAsyncId": { signatures: ["(): AsyncId"] },
	"worker_threads.threadId": { comment: "0 on the main thread.", constant: "ThreadId" },
	"inspector.url": {
		comment: "Undefined while the inspector is inactive.",
		signatures: ["(): AbsoluteUrl | undefined"],
	},
	"net.BoundSocket#fd": {
		comment: "-1 on a platform that exposes no descriptor for a socket, such as Windows.",
		signatures: ["(): FileDescriptor | -1"],
	},
	"zlib.getMaxZipContentSize": { signatures: ["(): Bytes"] },
	"NodeJS.CallSite#getLineNumber": {
		comment:
			"A V8 call site counts from 1, as util.getCallSites() does, and has no position in a built-in function.",
		signatures: ["(): OneBased | null"],
	},
	"NodeJS.CallSite#getColumnNumber": { signatures: ["(): OneBased | null"] },
	"NodeJS.CallSite#getEnclosingLineNumber": { signatures: ["(): OneBased | null"] },
	"NodeJS.CallSite#getEnclosingColumnNumber": { signatures: ["(): OneBased | null"] },
	"NodeJS.CallSite#getPromiseIndex": {
		comment: "The index of the promise that settled, in Promise.all() or Promise.any().",
		signatures: ["(): SafeInteger | null"],
	},

	// Property brands. Each type is one an API returns, not one callers pass in, so only code that
	// builds these objects itself has to change.
	"fs.Stats": {
		properties: {
			size: "Bytes",
			blksize: "Bytes",
			mode: "FileMode",
			uid: "Uid",
			gid: "Gid",
			atimeMs: "EpochMilliseconds",
			mtimeMs: "EpochMilliseconds",
			ctimeMs: "EpochMilliseconds",
			birthtimeMs: "EpochMilliseconds",
		},
	},
	"fs.BigIntStats": {
		comment:
			"Only the nanosecond timestamps: the sizes and the millisecond times are bigints, which no other brand is.",
		properties: {
			atimeNs: "EpochNanoseconds",
			mtimeNs: "EpochNanoseconds",
			ctimeNs: "EpochNanoseconds",
			birthtimeNs: "EpochNanoseconds",
		},
	},
	"fs.StatsFs": { properties: { bsize: "Bytes", frsize: "Bytes" } },
	"net.AddressInfo": { properties: { address: "IPv4 | IPv6", port: "Port" } },
	// Ports and process ids the caller passes in: the copies are strict, so they take the brand.
	"net.ListenOptions": { comment: "0 asks the system for a free port.", properties: { port: "Port" } },
	"net.BoundSocketOptions": { properties: { port: "Port" } },
	"net.SocketConstructorOpts": {
		properties: { fd: "FileDescriptor | undefined", keepAliveInitialDelay: "Milliseconds | undefined" },
	},
	"dgram.BindOptions": { properties: { port: "Port | undefined", fd: "FileDescriptor | undefined" } },
	"dgram.BindSyncOptions": { properties: { port: "Port | undefined" } },
	"net.TcpSocketConnectOpts": {
		properties: {
			port: "Port",
			localPort: "Port | undefined",
			autoSelectFamilyAttemptTimeout: "Milliseconds | undefined",
		},
	},
	"net.TcpNetConnectOpts": { properties: { timeout: "Milliseconds | undefined" } },
	"net.IpcNetConnectOpts": { properties: { timeout: "Milliseconds | undefined" } },
	"net.ServerOpts": {
		properties: { keepAliveInitialDelay: "Milliseconds | undefined", highWaterMark: "Bytes | undefined" },
	},
	"net.SetKeepAliveOptions": {
		properties: { initialDelay: "Milliseconds | undefined", interval: "Milliseconds | undefined" },
	},
	"net.SocketAddressInitOptions": { properties: { port: "Port | undefined" } },
	"tls.ConnectionOptions": { properties: { port: "Port | undefined", timeout: "Milliseconds | undefined" } },
	"tls.TlsOptions": {
		comment: "sessionTimeout is in seconds, handshakeTimeout in milliseconds.",
		properties: { handshakeTimeout: "Milliseconds | undefined", sessionTimeout: "Seconds | undefined" },
	},
	"tls.SecureContextOptions": { properties: { sessionTimeout: "Seconds | undefined" } },
	"http.AgentOptions": { properties: { timeout: "Milliseconds | undefined", defaultPort: "Port | undefined" } },
	"http.ClientRequestArgs": {
		properties: {
			timeout: "Milliseconds | undefined",
			localPort: "Port | undefined",
			maxHeaderSize: "Bytes | undefined",
		},
	},
	"http.ServerOptions": {
		properties: {
			connectionsCheckingInterval: "Milliseconds | undefined",
			headersTimeout: "Milliseconds | undefined",
			keepAliveInitialDelay: "Milliseconds | undefined",
			keepAliveTimeout: "Milliseconds | undefined",
			requestTimeout: "Milliseconds | undefined",
			highWaterMark: "Bytes | undefined",
			maxHeaderSize: "Bytes | undefined",
		},
	},
	"http2.Http1Options": { properties: { keepAliveTimeout: "Milliseconds | undefined" } },
	"http2.SessionOptions": {
		properties: {
			unknownProtocolTimeout: "Milliseconds | undefined",
			maxDeflateDynamicTableSize: "Bytes | undefined",
		},
	},
	"quic.EndpointOptions": {
		comment: "idleTimeout is in seconds.",
		properties: {
			idleTimeout: "Seconds | undefined",
			udpReceiveBufferSize: "Bytes | undefined",
			udpSendBufferSize: "Bytes | undefined",
		},
	},
	"quic.SNIEntry": { properties: { port: "Port | undefined" } },
	"quic.CreateStreamOptions": { properties: { highWaterMark: "Bytes | undefined" } },
	"quic.QuicStream": { properties: { highWaterMark: "Bytes" } },
	"stream/iter.ToReadableOptions": { properties: { highWaterMark: "Bytes | undefined" } },
	"stream/iter.ToReadableSyncOptions": { properties: { highWaterMark: "Bytes | undefined" } },
	"v8.CPUProfileOptions": { properties: { sampleInterval: "Milliseconds | undefined" } },
	"v8.HeapProfileOptions": {
		comment: "sampleInterval is the average number of bytes allocated between samples.",
		properties: { sampleInterval: "Bytes | undefined" },
	},
	"child_process.CommonOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"child_process.MessagingOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"dns.ResolverOptions": {
		comment: "timeout is -1 for the default.",
		properties: { timeout: "Milliseconds | undefined", maxTimeout: "Milliseconds | undefined" },
	},
	"fs.RmOptions": { properties: { retryDelay: "Milliseconds | undefined" } },
	"fs.WatchFileOptions": { properties: { interval: "Milliseconds | undefined" } },
	"readline.ReadLineOptions": {
		properties: { crlfDelay: "Milliseconds | undefined", escapeCodeTimeout: "Milliseconds | undefined" },
	},
	"sqlite.DatabaseSyncOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"test.test.TestOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"test.test.HookOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"test.test.RunOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"test.test.TestContextWaitForOptions": {
		properties: { interval: "Milliseconds | undefined", timeout: "Milliseconds | undefined" },
	},
	"vm.RunningScriptOptions": { properties: { timeout: "Milliseconds | undefined" } },
	"dgram.SocketOptions": { properties: { recvBufferSize: "Bytes | undefined", sendBufferSize: "Bytes | undefined" } },
	"fs.StreamOptions": {
		comment: "A file stream is never in object mode, so its high-water mark is a size.",
		properties: { highWaterMark: "Bytes | undefined" },
	},
	"fs/promises.CreateReadStreamOptions": { properties: { highWaterMark: "Bytes | undefined" } },
	"fs/promises.CreateWriteStreamOptions": { properties: { highWaterMark: "Bytes | undefined" } },
	"fs/promises.PullOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"fs/promises.WriterOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"http2.Settings": {
		properties: {
			headerTableSize: "Bytes | undefined",
			initialWindowSize: "Bytes | undefined",
			maxFrameSize: "Bytes | undefined",
			maxHeaderListSize: "Bytes | undefined",
		},
	},
	"zlib.ZlibOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"zlib.BrotliOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"zlib.ZstdOptions": { properties: { chunkSize: "Bytes | undefined", pledgedSrcSize: "Bytes | undefined" } },
	"zlib.ZipEntryContentOptions": { properties: { maxSize: "Bytes | undefined" } },
	"zlib.ZipEntryContentIterOptions": { properties: { maxSize: "Bytes | undefined" } },
	"zlib/iter.ZlibOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"zlib/iter.BrotliOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"zlib/iter.ZstdOptions": { properties: { chunkSize: "Bytes | undefined" } },
	"zlib/iter.ZstdCompressionOptions": { properties: { pledgedSrcSize: "Bytes | undefined" } },
	"stream/web.ReadableStreamBYOBRequest#respond": {
		signatures: ["(bytesWritten: Bytes): void"],
		strict: true,
	},
	"perf_hooks.PerformanceMarkOptions": { properties: { startTime: "PerformanceTimestamp | undefined" } },
	"perf_hooks.PerformanceMeasureOptions": { properties: { duration: "Milliseconds | undefined" } },
	"async_hooks.AsyncResourceOptions": { properties: { triggerAsyncId: "AsyncId | undefined" } },
	"cluster.WorkerOptions": { properties: { id: "ClusterWorkerId | undefined" } },
	"fs.Utf8StreamOptions": { properties: { fd: "FileDescriptor | undefined" } },
	"child_process.ProcessEnvOptions": { properties: { uid: "Uid | undefined", gid: "Gid | undefined" } },
	"cluster.ClusterSettings": { properties: { uid: "Uid | undefined", gid: "Gid | undefined" } },
	"net.connect": {
		signatures: ["(port: Port, host?: string, connectionListener?: () => void): Socket"],
		strict: true,
	},
	"net.createConnection": {
		signatures: ["(port: Port, host?: string, connectionListener?: () => void): Socket"],
		strict: true,
	},
	"net.Socket#connect": {
		signatures: [
			"(port: Port, host: string, connectionListener?: () => void): this",
			"(port: Port, connectionListener?: () => void): this",
		],
		strict: true,
	},
	"NodeJS.Process#kill": { signatures: ["(pid: Pid, signal?: string | number): true"], strict: true },
	"os.getPriority": { signatures: ["(pid?: Pid): number"], strict: true },
	"os.setPriority": { signatures: ["(pid: Pid, priority: number): void"], strict: true },
	"ImportMeta": { properties: { dirname: "AbsolutePath", filename: "AbsolutePath" } },
	"perf_hooks.Performance": { properties: { timeOrigin: "EpochMilliseconds" } },
	"perf_hooks.PerformanceEntry": { properties: { duration: "Milliseconds" } },
	"perf_hooks.PerformanceResourceTiming": {
		comment: "The same timestamps the DOM lib brands, so Node's entries still fit its type.",
		plain: { name: "performance.markResourceTiming() takes it from its caller, as any string." },
		properties: {
			connectEnd: "PerformanceTimestamp",
			connectStart: "PerformanceTimestamp",
			domainLookupEnd: "PerformanceTimestamp",
			domainLookupStart: "PerformanceTimestamp",
			fetchStart: "PerformanceTimestamp",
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
	"perf_hooks.FetchTimingInfo": {
		comment:
			"undici reads each from performance.now(), and performance.markResourceTiming() copies them into the PerformanceResourceTiming it returns. A time is 0 for a step that didn't happen (no redirect).",
		properties: {
			startTime: "PerformanceTimestamp",
			redirectStartTime: "PerformanceTimestamp",
			redirectEndTime: "PerformanceTimestamp",
			postRedirectStartTime: "PerformanceTimestamp",
			finalServiceWorkerStartTime: "PerformanceTimestamp",
			finalNetworkRequestStartTime: "PerformanceTimestamp",
			finalNetworkResponseStartTime: "PerformanceTimestamp",
			endTime: "PerformanceTimestamp",
			encodedBodySize: "Bytes",
			decodedBodySize: "Bytes",
		},
	},
	"perf_hooks.ConnectionTimingInfo": {
		comment: "undici leaves these at the fetch's postRedirectStartTime.",
		properties: {
			domainLookupStartTime: "PerformanceTimestamp",
			domainLookupEndTime: "PerformanceTimestamp",
			connectionStartTime: "PerformanceTimestamp",
			connectionEndTime: "PerformanceTimestamp",
			secureConnectionStartTime: "PerformanceTimestamp",
		},
	},
	"perf_hooks.EventLoopUtilization": { properties: { idle: "Milliseconds", active: "Milliseconds" } },
	"dns.SoaRecord": {
		comment: "RFC 1035 counts SOA timers in seconds.",
		properties: { refresh: "Seconds", retry: "Seconds", expire: "Seconds", minttl: "Seconds" },
	},
	"tls.PeerCertificate": {
		properties: {
			fingerprint: "ColonHexFingerprint",
			fingerprint256: "ColonHexFingerprint",
			fingerprint512: "ColonHexFingerprint",
		},
	},
	"sqlite.StatementResultingChanges": {
		properties: { changes: "Integer | bigint", lastInsertRowid: "Integer | bigint" },
	},
	"util.CallSiteObject": { properties: { lineNumber: "OneBased", columnNumber: "OneBased" } },
	"NodeJS.Process": {
		comment: "The id functions are missing on Windows, so they stay optional.",
		properties: {
			getuid: "() => Uid",
			geteuid: "() => Uid",
			getgid: "() => Gid",
			getegid: "() => Gid",
			getgroups: "() => Gid[]",
			pid: "Pid",
			ppid: "Pid",
			debugPort: "Port",
			execPath: "AbsolutePath",
		},
	},
	"child_process.ChildProcess": {
		comment: "Undefined when the spawn failed.",
		properties: { pid: "Pid | undefined" },
	},
	"child_process.SpawnSyncReturns": {
		comment: "0 when the spawn failed.",
		properties: { pid: "Pid | 0" },
	},
	"crypto.X509Certificate": {
		properties: {
			fingerprint: "ColonHexFingerprint",
			fingerprint256: "ColonHexFingerprint",
			fingerprint512: "ColonHexFingerprint",
		},
	},
	"crypto.KeyObject": { comment: "Undefined for an asymmetric key.", properties: { symmetricKeySize: "Bytes" } },
	"net.Socket": {
		comment: [
			"The addresses and ports are undefined for a pipe, or once the socket is destroyed.",
			"timeout is the caller's number from setTimeout(), but milliseconds either way, and undefined until set.",
		].join("\n"),
		properties: {
			timeout: "Milliseconds | undefined",
			bytesRead: "Bytes",
			bytesWritten: "Bytes",
			localAddress: "IPv4 | IPv6",
			localPort: "Port",
			remoteAddress: "IPv4 | IPv6 | undefined",
			remotePort: "Port | undefined",
		},
	},
	"net.SocketAddress": {
		comment: "The constructor validates both and the getters return the canonical form.",
		properties: { address: "IPv4 | IPv6", port: "Port" },
	},
	"dgram.RemoteInfo": { properties: { address: "IPv4 | IPv6", port: "Port", size: "Bytes" } },
	"net.DropArgument": {
		comment: "What a server's 'drop' event gets. A pipe's connection has no addresses or ports.",
		properties: {
			localAddress: "IPv4 | IPv6",
			localPort: "Port",
			remoteAddress: "IPv4 | IPv6",
			remotePort: "Port",
		},
	},
	"dns.RecordWithTtl": { properties: { address: "IPv4 | IPv6", ttl: "Seconds" } },
	"dns.SrvRecord": { properties: { port: "Port" } },
	"zlib.Zlib": { properties: { bytesWritten: "Bytes" } },
	"worker_threads.Worker": {
		comment: "-1 once the thread has exited.",
		properties: { threadId: "ThreadId | -1" },
	},
	"cluster.Worker": { properties: { id: "ClusterWorkerId" } },
	"http2.Http2Stream": {
		comment: "Undefined until the stream has its identifier, which a client's request gets once it is ready.",
		properties: { id: "Http2StreamId | undefined" },
	},
	"zlib.ZipEntry": {
		comment: "mode has the permission bits only, and is 0 for an archive not written on a Unix-like system.",
		properties: { size: "Bytes", compressedSize: "Bytes", mode: "FileMode" },
	},
	"quic.QuicSession": {
		comment: "0 when the peer takes no datagrams, or before the handshake completes.",
		properties: { maxDatagramSize: "Bytes" },
	},
	"vfs.RealFSProvider": {
		comment: "The constructor resolves the root it is given.",
		properties: { rootPath: "AbsolutePath" },
	},
	"http.Server": {
		comment: "Node.js reads each as milliseconds, whatever was assigned; timeout is 0 for none.",
		properties: {
			timeout: "Milliseconds",
			headersTimeout: "Milliseconds",
			keepAliveTimeout: "Milliseconds",
			requestTimeout: "Milliseconds",
		},
	},
	"BufferConstructor": { properties: { poolSize: "Bytes" } },
	"module.Module.ResolveHookContext": {
		comment: "Undefined for the entry point.",
		properties: { parentURL: "AbsoluteUrl | undefined" },
	},
	"module.Module.ResolveFnOutput": { properties: { url: "AbsoluteUrl" } },
	"stream/web.UnderlyingByteSource": {
		comment: "The same brand as the DOM lib's, so a source fits both types.",
		properties: { autoAllocateChunkSize: "Bytes" },
	},
	"stream/web.UnderlyingSource": { properties: { autoAllocateChunkSize: "Bytes" } },
	"stream/web.ByteLengthQueuingStrategy": { properties: { highWaterMark: "Bytes" } },
	"zlib.ZipEntryCreateOptionsBase": { properties: { mode: "FileMode | undefined" } },
	"test.test.TestShard": { properties: { index: "OneBased" } },
	"inspector.Runtime.ExceptionDetails": {
		comment:
			"The protocol counts script lines and columns from 0, and a console message's and a profile tick's from 1.",
		properties: { lineNumber: "ZeroBased", columnNumber: "ZeroBased" },
	},
	"inspector.Runtime.CallFrame": { properties: { lineNumber: "ZeroBased", columnNumber: "ZeroBased" } },
	"inspector.Debugger.Location": { properties: { lineNumber: "ZeroBased", columnNumber: "ZeroBased | undefined" } },
	"inspector.Debugger.BreakLocation": {
		properties: { lineNumber: "ZeroBased", columnNumber: "ZeroBased | undefined" },
	},
	"inspector.Network.Initiator": {
		properties: { lineNumber: "ZeroBased | undefined", columnNumber: "ZeroBased | undefined" },
	},
	"inspector.Debugger.ScriptParsedEventDataType": {
		comment: "endColumn is the last line's length, so it stays plain.",
		properties: { startLine: "ZeroBased", startColumn: "ZeroBased", endLine: "ZeroBased" },
	},
	"inspector.Debugger.ScriptFailedToParseEventDataType": {
		properties: { startLine: "ZeroBased", startColumn: "ZeroBased", endLine: "ZeroBased" },
	},
	"inspector.Console.ConsoleMessage": {
		properties: { line: "OneBased | undefined", column: "OneBased | undefined" },
	},
	"inspector.Profiler.PositionTickInfo": { properties: { line: "OneBased" } },
	"inspector.Runtime.ConsoleAPICalledEventDataType": {
		comment: "The protocol's Runtime.Timestamp: milliseconds since the epoch.",
		properties: { timestamp: "EpochMilliseconds" },
	},
	"inspector.Runtime.ExceptionThrownEventDataType": { properties: { timestamp: "EpochMilliseconds" } },
	"inspector.HeapProfiler.SamplingHeapProfileNode": { properties: { selfSize: "Bytes" } },
	"inspector.Profiler.SetSamplingIntervalParameterType": { properties: { interval: "Microseconds" } },
	"stream/iter.Broadcast": { properties: { consumerCount: "Integer" } },
	"stream/iter.Share": { properties: { consumerCount: "Integer" } },
	"stream/iter.SyncShare": { properties: { consumerCount: "Integer" } },
	"events.EventEmitter.EventEmitterAsyncResource": {
		properties: { asyncId: "AsyncId", triggerAsyncId: "AsyncId" },
	},
	"NodeJS.ProcessRelease": {
		comment: "Undefined in a build that isn't a release.",
		properties: {
			sourceUrl: "AbsoluteUrl | undefined",
			headersUrl: "AbsoluteUrl | undefined",
			libUrl: "AbsoluteUrl | undefined",
		},
	},
	"test.test.TestContext": {
		comment: "The test file's path, and undefined in the REPL.",
		properties: { filePath: "AbsolutePath | undefined" },
	},
	"test.test.SuiteContext": { properties: { filePath: "AbsolutePath | undefined" } },
	// test:stdout and test:stderr give the file as the runner was given it, so TestStdout#file and
	// TestStderr#file stay plain.
	"test.test.EventData.LocationInfo": {
		comment:
			"Where a reporter's event says the test is defined: its file, and the entry file of the process that ran it, and a line and column counted from 1 as in a stack trace.",
		properties: { line: "OneBased", column: "OneBased", file: "AbsolutePath", entryFile: "AbsolutePath" },
	},
	"test.test.EventData.TestPlan": { properties: { count: "Integer" } },
	"test.test.EventData.TestComplete": {
		comment: "parentId is the enclosing test's id.",
		properties: {
			testId: "TestId",
			parentId: "TestId | undefined",
			details: "BrandedTestCompleteDetails",
		},
	},
	"test.test.EventData.TestDequeue": { properties: { testId: "TestId", parentId: "TestId | undefined" } },
	"test.test.EventData.TestEnqueue": { properties: { testId: "TestId", parentId: "TestId | undefined" } },
	"test.test.EventData.TestFail": {
		properties: {
			testId: "TestId",
			parentId: "TestId | undefined",
			details: "BrandedTestFailDetails",
		},
	},
	"test.test.EventData.TestLog": { properties: { testId: "TestId", parentId: "TestId | undefined" } },
	"test.test.EventData.TestPass": {
		properties: {
			testId: "TestId",
			parentId: "TestId | undefined",
			details: "BrandedTestPassDetails",
		},
	},
	"test.test.EventData.TestStart": { properties: { testId: "TestId", parentId: "TestId | undefined" } },
	"test.test.EventData.TestSummary": {
		comment: "file is undefined for the summary of a whole run.",
		properties: {
			duration_ms: "Milliseconds",
			file: "AbsolutePath | undefined",
			counts: "BrandedTestCounts",
		},
	},
	"test.test.EventData.TestCoverage": {
		comment:
			"Absolute paths, counts of lines, branches and functions, and lines counted from 1. The percentages stay plain.",
		properties: {
			summary: "BrandedCoverageSummary",
		},
	},
	"fs.ReadStream": { properties: { bytesRead: "Bytes" } },
	"fs.WriteStream": { properties: { bytesWritten: "Bytes" } },
	"fs/promises.FileHandle": { properties: { fd: "FileDescriptor" } },
	"fs.Utf8Stream": {
		comment: "-1 until an asynchronous stream has opened its file.",
		properties: { fd: "FileDescriptor | -1" },
	},
	"http2.Http2Session": {
		comment: "The settings a session negotiated, as getDefaultSettings() returns them.",
		properties: { localSettings: "BrandedSettings", remoteSettings: "BrandedSettings" },
	},
	"http2.SessionState": {
		comment:
			"HTTP/2 flow-control windows and HPACK table sizes are octets. lastProcStreamID is 0 before the session has processed a stream.",
		properties: {
			effectiveLocalWindowSize: "Bytes | undefined",
			effectiveRecvDataLength: "Bytes | undefined",
			localWindowSize: "Bytes | undefined",
			remoteWindowSize: "Bytes | undefined",
			deflateDynamicTableSize: "Bytes | undefined",
			inflateDynamicTableSize: "Bytes | undefined",
			nextStreamID: "Http2StreamId | undefined",
			lastProcStreamID: "Http2StreamId | undefined",
		},
	},
	"http2.StreamState": { properties: { localWindowSize: "Bytes | undefined" } },
	"perf_hooks.PerformanceNodeTiming": {
		comment: "loopStart and loopExit are -1 until the event loop has started, and exited.",
		properties: {
			nodeStart: "PerformanceTimestamp",
			v8Start: "PerformanceTimestamp",
			environment: "PerformanceTimestamp",
			bootstrapComplete: "PerformanceTimestamp",
			idleTime: "Milliseconds",
			loopStart: "PerformanceTimestamp | -1",
			loopExit: "PerformanceTimestamp | -1",
		},
	},
	"perf_hooks.UVMetrics": { properties: { loopCount: "Integer", events: "Integer", eventsWaiting: "Integer" } },
	"perf_hooks.Histogram": { properties: { count: "Integer" } },
	// The DOM lib brands its Blob, URL and Event the same way, so Node's stay assignable to them.
	"buffer.Blob": { properties: { size: "Bytes" } },
	"url.URL": { properties: { origin: 'Origin | "null"' }, getters: { href: "AbsoluteUrl" } },
	"Event": {
		comment: "Set when the event is created, on performance.now()'s clock.",
		properties: { timeStamp: "PerformanceTimestamp" },
	},
	"Navigator": {
		comment: "The default locale of the process, as Intl resolves it.",
		properties: { language: "LanguageTag", languages: "readonly LanguageTag[]" },
	},

	// `unknown` where upstream says `any`, each replacing upstream's overload where it is. The values
	// an event passes its listener stay, which a listener that names their type would no longer fit,
	// and so does Readable#read(), which has to fit NodeJS.ReadableStream's. require() gives
	// `unknown` too: the copies are for ES module code, where TypeScript types an import itself.
	"globalThis.require": {
		comment:
			'`unknown` rather than `any`, from `require()` and a `createRequire()` function alike: import the module, or say its type (`require(id) as typeof import("id")`).',
		inPlace: true,
		signatures: ["(id: string): unknown"],
	},
	"NodeJS.Module#require": { comment: check, inPlace: true, signatures: ["(id: string): unknown"] },
	"NodeJS.Module": { comment: check, properties: { exports: "unknown" } },
	"v8.deserialize": {
		comment: check,
		inPlace: true,
		signatures: ["(buffer: NodeJS.ArrayBufferView): unknown"],
	},
	"v8.Deserializer#readValue": { comment: check, inPlace: true, signatures: ["(): unknown"] },
	"vm.runInContext": {
		comment: check,
		inPlace: true,
		signatures: ["(code: string, contextifiedObject: Context, options?: RunningCodeOptions | string): unknown"],
	},
	"vm.runInNewContext": {
		comment: check,
		inPlace: true,
		signatures: [
			"(code: string, contextObject?: Context | typeof constants.DONT_CONTEXTIFY, options?: RunningCodeInNewContextOptions | string): unknown",
		],
	},
	"vm.runInThisContext": {
		comment: check,
		inPlace: true,
		signatures: ["(code: string, options?: RunningCodeOptions | string): unknown"],
	},
	"vm.Script#runInContext": {
		comment: check,
		inPlace: true,
		signatures: ["(contextifiedObject: Context, options?: RunningScriptOptions): unknown"],
	},
	"vm.Script#runInNewContext": {
		comment: check,
		inPlace: true,
		signatures: [
			"(contextObject?: Context | typeof constants.DONT_CONTEXTIFY, options?: RunningScriptInNewContextOptions): unknown",
		],
	},
	"vm.Script#runInThisContext": {
		comment: check,
		inPlace: true,
		signatures: ["(options?: RunningScriptOptions): unknown"],
	},
	"vm.Module": { comment: check, properties: { error: "unknown" } },
	"events.on": {
		comment: check,
		inPlace: true,
		signatures: [
			"(emitter: EventEmitter, eventName: string | symbol, options?: OnOptions): NodeJS.AsyncIterator<unknown[]>",
			"(emitter: EventTarget, eventName: string, options?: OnOptions): NodeJS.AsyncIterator<unknown[]>",
		],
	},
	"events.once": {
		comment: check,
		inPlace: true,
		signatures: [
			"(emitter: EventEmitter, eventName: string | symbol, options?: OnceOptions): Promise<unknown[]>",
			"(emitter: EventTarget, eventName: string, options?: OnceOptions): Promise<unknown[]>",
		],
	},
	"worker_threads.receiveMessageOnPort": {
		comment: check,
		inPlace: true,
		signatures: ["(port: MessagePort): { message: unknown } | undefined"],
	},
	"worker_threads.workerData": { comment: check, constant: "unknown" },
	"AbortSignal": { comment: check, properties: { reason: "unknown" } },
	"stream.Readable#iterator": {
		comment: check,
		inPlace: true,
		signatures: ["(options?: ReadableIteratorOptions): NodeJS.AsyncIterator<unknown>"],
	},
	"stream.Readable#toArray": {
		comment: check,
		inPlace: true,
		signatures: ["(options?: Abortable): Promise<unknown[]>"],
	},
	"stream.Readable#find": {
		comment: check,
		inPlace: true,
		signatures: [
			'(fn: (data: any, options?: Abortable) => boolean | Promise<boolean>, options?: Pick<ReadableOperatorOptions, "concurrency" | "signal">): Promise<unknown>',
		],
	},
	"perf_hooks.Performance#toJSON": { comment: check, inPlace: true, signatures: ["(): unknown"] },
	"perf_hooks.PerformanceEntry#toJSON": { comment: check, inPlace: true, signatures: ["(): unknown"] },
	"perf_hooks.PerformanceResourceTiming#toJSON": { comment: check, inPlace: true, signatures: ["(): unknown"] },
	"perf_hooks.PerformanceMark": { comment: check, properties: { detail: "unknown" } },
	"perf_hooks.PerformanceMeasure": { comment: check, properties: { detail: "unknown" } },
	"perf_hooks.PerformanceNodeEntry": { comment: check, properties: { detail: "unknown" } },
	"repl.REPLServer": { comment: check, properties: { last: "unknown", lastError: "unknown" } },
	"tls.SecureContext": { comment: check, properties: { context: "unknown" } },
	"wasi.WASI": { comment: check, properties: { wasiImport: "NodeJS.Dict<unknown>" } },
	"inspector.Runtime.RemoteObject": { comment: check, properties: { value: "unknown" } },
	"inspector.Runtime.CallArgument": { comment: check, properties: { value: "unknown" } },
	"ErrorConstructor#prepareStackTrace": {
		comment: implemented,
		inPlace: true,
		signatures: ["(err: Error, stackTraces: NodeJS.CallSite[]): unknown"],
	},
	"fs.FSImplementation": {
		comment: implemented,
		properties: { open: "(...args: any[]) => unknown", close: "(...args: any[]) => unknown" },
	},
	"fs.CreateReadStreamFSImplementation": {
		comment: implemented,
		properties: { read: "(...args: any[]) => unknown" },
	},
	"fs.CreateWriteStreamFSImplementation": {
		comment: implemented,
		properties: { write: "(...args: any[]) => unknown", writev: "(...args: any[]) => unknown" },
	},
} satisfies Table;
