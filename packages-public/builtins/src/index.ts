// Brand types only. Built-in APIs return them with the lib copies (@branded-types/lib-*)
// installed as @typescript/lib-*, and @branded-types/node installed as @types/node.

// A map of tags rather than a single tag, so brands can stack: a SafeInteger is also an Integer.
// A named interface, so declaration emit can still name a brand that an intersection has flattened,
// as in `Stats & { size: Bytes }`.
// Keyed by a string rather than a unique symbol, so every copy of this package, of any version, makes
// the same brands: the copies depend on it, and a project that also installs it, or a second
// TypeScript that gets its own copy, still gets brands that fit each other.
export interface BrandTags<B extends string> {
	readonly "@branded-types/brand": { readonly [K in B]: true };
}
/**
 * A brand of your own: `type RouteName = Brand<string, "RouteName">`. Make values of it with a guard
 * from `@branded-types/guards`'s `guard()`, as for the brands here.
 */
export type Brand<T, B extends string> = T & BrandTags<B>;

// The brands, in the groups and the order that API.md and the README list them: packages-private/scripts/src/lib/docs.ts
// writes both tables from here. A group starts at its "// ## Title" line, and the line under it
// has its examples for the README.

// ## 📁 Paths and files
// `path.resolve()`, `process.cwd()`, `fs.openSync()`

/** A path that `path.isAbsolute()` accepts. */
export type AbsolutePath = Brand<string, "AbsolutePath">;
/** A file descriptor returned by `fs.openSync()`. */
export type FileDescriptor = Brand<number, "FileDescriptor">;
/** File type and permission bits, as in `Stats#mode` and `process.umask()`. Node's docs call them file modes; not @types/node's `fs.Mode`, which also takes an octal string such as `"755"`. */
export type FileMode = Brand<number, "FileMode">;
/** A file name's extension with its dot, as `path.extname()` gives it: a dot and a name without dots or slashes, `.pdf`. */
export type DottedExtension = Brand<string, "DottedExtension">;
/** A file name's extension without its dot, as file-type and MIME databases list it: a name without dots or slashes, `pdf`. No built-in returns one. */
export type DotlessExtension = Brand<string, "DotlessExtension">;

// ## ⏱️ Time
// `Date.now()`, `performance.now()`, `Temporal.Now.instant().epochNanoseconds`

/** Milliseconds since the Unix epoch, as returned by `Date.now()`. Not the DOM's `EpochTimeStamp`, a non-negative integer, since `Stats#mtimeMs` has a fraction and a date before 1970 is negative. The DevTools protocol's `Runtime.Timestamp` means the same, but its bare name `Timestamp` says neither the clock nor the unit. */
export type EpochMilliseconds = Brand<number, "EpochMilliseconds">;
/** The time value of a valid date: a safe integer within ±8.64e15, as `Date.now()` and `Temporal.Instant#epochMilliseconds` return. Also an `EpochMilliseconds` and a `SafeInteger`. */
export type ValidEpochMilliseconds = Brand<number, "Finite" | "Integer" | "SafeInteger" | "EpochMilliseconds">;
/** Milliseconds since `performance.timeOrigin`, as returned by `performance.now()`. Not the DOM's `DOMHighResTimeStamp`, which also types durations (`PerformanceEntry#duration`) and WebRTC's epoch times (`RTCStats#timestamp`). */
export type PerformanceTimestamp = Brand<number, "PerformanceTimestamp">;
/** Nanoseconds since the Unix epoch, as a bigint: `Temporal.Instant#epochNanoseconds`. */
export type EpochNanoseconds = Brand<bigint, "EpochNanoseconds">;

// ## ⏳ Durations
// `process.uptime()`, `process.cpuUsage().user`, `histogram.minBigInt`

/** A duration in hours. */
export type Hours = Brand<number, "Hours">;
/** A duration in minutes. */
export type Minutes = Brand<number, "Minutes">;
/** A duration in seconds. */
export type Seconds = Brand<number, "Seconds">;
/** A duration in milliseconds. */
export type Milliseconds = Brand<number, "Milliseconds">;
/** A duration in microseconds. */
export type Microseconds = Brand<number, "Microseconds">;
/** A duration in nanoseconds. */
export type Nanoseconds = Brand<number, "Nanoseconds">;
/** A duration in nanoseconds, as a bigint. */
export type BigIntNanoseconds = Brand<bigint, "BigIntNanoseconds">;

// ## 📦 Sizes
// `fs.statSync().size`, `Buffer.byteLength()`, `process.resourceUsage().maxRSS`

/** A size, length or offset in bytes. No one name upstream covers all three: WebGPU's `GPUSize64` also types counts, and WebGL has `GLsizeiptr` for sizes and `GLintptr` for offsets. */
export type Bytes = Brand<number, "Bytes">;
/** A size in kilobytes of 1024 bytes, as `process.resourceUsage().maxRSS` is. */
export type Kilobytes = Brand<number, "Kilobytes">;

// ## 🔢 Numbers
// `Number.isSafeInteger()`, `array.indexOf()`, `util.getCallSites()`

/** A number that is not NaN or ±Infinity. */
export type Finite = Brand<number, "Finite">;
/** A number with no fractional part, as `Number.isInteger()` checks. Also `Finite`. */
export type Integer = Brand<number, "Finite" | "Integer">;
/** An integer between `Number.MIN_SAFE_INTEGER` and `Number.MAX_SAFE_INTEGER`. */
export type SafeInteger = Brand<number, "Finite" | "Integer" | "SafeInteger">;
/** An integer from 0 to 2³² − 1, ECMAScript's `ToUint32` range, as `Uint32Array` holds. Web IDL's `unsigned long`, which WebGL names `GLuint` and WebGPU `GPUSize32` and `GPUIndex32`: those names are each one API's. */
export type Uint32 = Brand<number, "Finite" | "Integer" | "SafeInteger" | "Uint32">;
/** A line or column number counted from 0, as the DevTools protocol's `0-based` line numbers are. Not WebGPU's `GPUIndex32`, a 32-bit index into a GPU resource. */
export type ZeroBased = Brand<number, "Finite" | "Integer" | "SafeInteger" | "ZeroBased">;
/** A line or column number counted from 1, as in stack traces. */
export type OneBased = Brand<number, "Finite" | "Integer" | "SafeInteger" | "OneBased">;
/** `NaN`, as an invalid date's time value is. `Number.isNaN()` narrows to it, and its false branch drops it from a union. */
export type NaN = Brand<number, "NaN">;

// ## 🔤 Encodings
// `hash.digest("hex")`, `JSON.stringify()`, `x509.fingerprint256`

/** Lowercase hexadecimal, two digits per byte, as `Uint8Array#toHex()` and `hash.digest("hex")` return. */
export type Hex = Brand<string, "Hex">;
/** Base64 with the standard alphabet (`+/`). Padding may be omitted. */
export type Base64 = Brand<string, "Base64">;
/** Base64 with the URL-safe alphabet (`-_`), `Uint8Array#toBase64()`'s `"base64url"`. Padding may be omitted. Not WebAuthn's `Base64URLString`, which never has padding. */
export type Base64Url = Brand<string, "Base64Url">;
/** Output of `JSON.stringify()`. */
export type Json = Brand<string, "Json">;
/** PEM-encoded data: one or more `-----BEGIN …-----` blocks. */
export type Pem = Brand<string, "Pem">;
/** A certificate fingerprint as uppercase hex pairs joined by colons: `AB:CD:…`. */
export type ColonHexFingerprint = Brand<string, "ColonHexFingerprint">;

// ## 🔗 URLs
// `url.toString()`, `canvas.toDataURL()`, `encodeURIComponent()`

/** The serialized form of a `URL` object. */
export type AbsoluteUrl = Brand<string, "AbsoluteUrl">;
/** A `data:` URL, as `HTMLCanvasElement#toDataURL()` returns. */
export type DataUrl = Brand<string, "AbsoluteUrl" | "DataUrl">;
/** A tuple origin as `URL#origin` serializes it: `https://example.com`, `http://localhost:8080`. Not a URL: it has no path. An opaque origin serializes as the string `"null"` instead, so `URL#origin` is `Origin | "null"`. */
export type Origin = Brand<string, "Origin">;
/** Output of `encodeURI()`. */
export type EncodedUri = Brand<string, "EncodedUri">;
/** Output of `encodeURIComponent()`. */
export type EncodedUriComponent = Brand<string, "EncodedUriComponent">;
/** Output of `URLSearchParams#toString()`: `application/x-www-form-urlencoded`, without a leading `?`. */
export type FormUrlEncoded = Brand<string, "FormUrlEncoded">;

// ## 📅 Dates
// `date.toISOString()`, `Temporal.PlainDate#toString()`, `date.toUTCString()`

/** Output of `Date#toISOString()`: `YYYY-MM-DDTHH:mm:ss.sssZ`, or `±YYYYYY-…` outside years 0–9999. Also an `IsoInstant`. */
export type IsoUtcString = Brand<string, "IsoInstant" | "IsoUtcString">;
/** An exact time in UTC that `Temporal.Instant.from()` accepts: `2026-01-01T12:00:00Z`. */
export type IsoInstant = Brand<string, "IsoInstant">;
/** A calendar date: `2026-01-01`, with a `[u-ca=…]` annotation for a non-ISO calendar. */
export type IsoDate = Brand<string, "IsoDate">;
/** A wall-clock time: `12:00:00`, with fractional seconds when nonzero. */
export type IsoTime = Brand<string, "IsoTime">;
/** A date and wall-clock time without a time zone: `2026-01-01T12:00:00`, with a `[u-ca=…]` annotation for a non-ISO calendar. */
export type IsoDateTime = Brand<string, "IsoDateTime">;
/** A date and time with its offset and time zone: `2026-01-01T12:00:00+01:00[Europe/Paris]`. */
export type IsoZonedDateTime = Brand<string, "IsoZonedDateTime">;
/** A year and month: `2026-01`. A non-ISO calendar adds a reference day and a `[u-ca=…]` annotation. */
export type IsoYearMonth = Brand<string, "IsoYearMonth">;
/** A month and day: `01-15`. A non-ISO calendar adds a reference year and a `[u-ca=…]` annotation. */
export type IsoMonthDay = Brand<string, "IsoMonthDay">;
/** An ISO 8601 duration: `P1Y2M3DT4H5M6S`, `PT0S`, `-P1D`. */
export type IsoDuration = Brand<string, "IsoDuration">;
/** Output of `Date#toUTCString()`: `Www, DD Mmm YYYY HH:mm:ss GMT`, the HTTP date format for years 0–9999. */
export type HttpDate = Brand<string, "HttpDate">;

// ## 📝 Text
// `String#toWellFormed()`, `String#normalize()`, `RegExp.escape()`

/** A string without lone surrogates, as `String#isWellFormed()` checks. */
export type WellFormedString = Brand<string, "WellFormedString">;
/** Output of `String#normalize("NFC")`. */
export type NfcString = Brand<string, "NfcString">;
/** Output of `String#normalize("NFD")`. */
export type NfdString = Brand<string, "NfdString">;
/** Output of `String#normalize("NFKC")`. */
export type NfkcString = Brand<string, "NfkcString">;
/** Output of `String#normalize("NFKD")`. */
export type NfkdString = Brand<string, "NfkdString">;
/** Output of `RegExp.escape()`: a pattern that matches the escaped string literally. */
export type RegExpSource = Brand<string, "RegExpSource">;
/** Output of `CSS.escape()`: an identifier that matches the escaped string literally in a selector. */
export type CssIdentifier = Brand<string, "CssIdentifier">;

// ## 🪪 Identity
// `crypto.randomUUID()`, `process.pid`, `requestAnimationFrame()`

/** A UUID in lowercase hex, as `crypto.randomUUID()` returns: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`. Node's `crypto.UUID`; the DOM's `BluetoothServiceUUID` also takes a 16- or 32-bit alias number or a name such as `"heart_rate"`. */
export type UUID = Brand<`${string}-${string}-${string}-${string}-${string}`, "UUID">;
/** A POSIX user id, as `process.getuid()` returns. */
export type Uid = Brand<number, "Uid">;
/** A POSIX group id, as `process.getgid()` returns. */
export type Gid = Brand<number, "Gid">;
/** An operating system process id: `process.pid`, `ChildProcess#pid`. */
export type Pid = Brand<number, "Finite" | "Integer" | "SafeInteger" | "Pid">;
/** An `async_hooks` execution or trigger id, as `async_hooks.executionAsyncId()` returns. */
export type AsyncId = Brand<number, "AsyncId">;
/** A `setTimeout()` or `setInterval()` handle; `clearTimeout()` and `clearInterval()` accept either. */
export type TimerId = Brand<number, "TimerId">;
/** A `requestAnimationFrame()` handle. */
export type AnimationFrameId = Brand<number, "AnimationFrameId">;
/** A `requestIdleCallback()` handle. */
export type IdleCallbackId = Brand<number, "IdleCallbackId">;
/** A worker thread's id: `worker_threads.threadId`, which is 0 on the main thread, and `Worker#threadId`. */
export type ThreadId = Brand<number, "ThreadId">;
/** A `node:cluster` worker's id, which is its key in `cluster.workers`. */
export type ClusterWorkerId = Brand<number, "ClusterWorkerId">;
/** An HTTP/2 stream identifier, as `Http2Stream#id` is. */
export type Http2StreamId = Brand<number, "Http2StreamId">;
/** A test's id in the events `node:test` gives a reporter, unique within the test file's process. */
export type TestId = Brand<number, "TestId">;
/** A user interaction's id, which the event timing entries of one interaction share. */
export type InteractionId = Brand<number, "InteractionId">;
/** A pointer's id, as `PointerEvent#pointerId` gives it, for `Element#setPointerCapture()`. */
export type PointerId = Brand<number, "PointerId">;
/** A `Geolocation#watchPosition()` handle, for `clearWatch()`. */
export type GeolocationWatchId = Brand<number, "GeolocationWatchId">;
/** A native memory address, as `node:ffi` returns. */
export type Pointer = Brand<bigint, "Pointer">;

// ## 🌍 Locales
// `Intl.getCanonicalLocales()`, `Temporal.Now.timeZoneId()`

/** A locale identifier in its canonical form, as `Intl.getCanonicalLocales()` returns: `en-US`, not `EN-us`. ECMA-402's name for it; not the lib's `Intl.UnicodeBCP47LocaleIdentifier`, which also takes any casing. One read from the host's configuration can be invalid. */
export type UnicodeCanonicalizedLocaleIdentifier = Brand<string, "UnicodeCanonicalizedLocaleIdentifier">;
/** A time zone identifier: an IANA name or a UTC offset. One read from the host's configuration can be invalid. */
export type TimeZoneId = Brand<string, "TimeZoneId">;
/** An ISO 4217 currency code in uppercase: `USD`. */
export type CurrencyCode = Brand<string, "CurrencyCode">;

// ## 🌐 Network
// `net.isIPv4()`, `dns.promises.resolve4()`, `server.address().port`

/** An IPv4 address in dotted-decimal form: `192.168.1.10`. */
export type IPv4 = Brand<string, "IPv4">;
/** An IPv6 address: `fe80::1`. Not necessarily in canonical form, since `net.isIPv6()` accepts any valid spelling. */
export type IPv6 = Brand<string, "IPv6">;
/** A TCP or UDP port: an integer from 0 to 65535. */
export type Port = Brand<number, "Finite" | "Integer" | "SafeInteger" | "Port">;
/** An IP address with a prefix length: `192.168.1.10/24`, `fe80::1/64`. */
export type Cidr = Brand<string, "Cidr">;
/** A MAC address as six lowercase hex pairs joined by colons: `00:1a:2b:3c:4d:5e`. */
export type MacAddress = Brand<string, "MacAddress">;
/** An HTTP header name: a token as RFC 9110 defines it. */
export type HeaderName = Brand<string, "HeaderName">;
/** An HTTP header name in lowercase. */
export type LowercaseHeaderName = Brand<string, "HeaderName" | "LowercaseHeaderName">;
/** A MIME type: a type and a subtype, then any parameters, `text/html;charset=utf-8`. */
export type MimeType = Brand<string, "MimeType">;
/** A MIME type's essence: its type and subtype in lowercase, without parameters, `text/html`. */
export type MimeEssence = Brand<string, "MimeType" | "MimeEssence">;
/** A pattern for MIME types, as an `Accept` header's media range writes one: a type and a subtype in lowercase without parameters, `image/png`, or with `*` for the whole subtype, `image/*`, or for both parts. A part is never partly `*`. No built-in returns one. */
export type MimeRange = Brand<string, "MimeRange">;
