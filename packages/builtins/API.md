# API reference

Every API and property that returns a brand, grouped by the TypeScript lib or package that declares it. The [lib copies](../lib-es5/README.md) brand the `es2024`, `es2025`, `esnext` and `dom` sections, and the [`@types/node` copy](../node/README.md) the Node.js one. Other signatures are kept, so plain arguments work as before. Callback APIs are not branded; use the promise versions.

- [Brands](#brands)
- [`es2024`](#es2024)
- [`es2025`](#es2025)
- [`esnext`](#esnext)
- [`dom`](#dom)
- [Node.js (`@branded-types/node`)](#nodejs-branded-typesnode)

## Brands

All brands are exported from the package root: `import type { AbsolutePath } from "@branded-types/builtins"`.

| Group     | Brand                                                                                | Meaning                                                                    |
| --------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Paths     | `AbsolutePath`                                                                       | A path `path.isAbsolute()` accepts                                         |
| Files     | `FileDescriptor`                                                                     | A file descriptor                                                          |
|           | `FileMode`                                                                           | File type and permission bits                                              |
| Time      | `EpochMilliseconds`                                                                  | Milliseconds since the Unix epoch (wall clock)                             |
|           | `ValidEpochMilliseconds`                                                             | A valid date's time value: also an `EpochMilliseconds` and a `SafeInteger` |
|           | `PerformanceTimestamp`                                                               | Milliseconds since `performance.timeOrigin` (monotonic clock)              |
|           | `Hours`, `Minutes`, `Seconds`, `Milliseconds`, `Microseconds`, `Nanoseconds`         | Durations                                                                  |
|           | `BigIntNanoseconds`                                                                  | A duration in nanoseconds, as a `bigint`                                   |
|           | `EpochNanoseconds`                                                                   | Nanoseconds since the Unix epoch, as a `bigint`                            |
| Size      | `Bytes`, `Kilobytes`                                                                 | Amounts of memory or data                                                  |
| Numbers   | `Finite`, `Integer`, `SafeInteger`                                                   | Stacked: a `SafeInteger` is also an `Integer`, which is also `Finite`      |
|           | `NaN`                                                                                | `NaN`, as an invalid date's time value is                                  |
|           | `Uint32`                                                                             | An integer from 0 to 2³² − 1, also a `SafeInteger`                         |
|           | `ZeroBased`, `OneBased`                                                              | A line or column number counted from 0 or from 1, also a `SafeInteger`     |
| Encodings | `Hex`, `Base64`, `Base64Url`                                                         | Binary data as text                                                        |
|           | `Json`                                                                               | Output of `JSON.stringify`                                                 |
|           | `EncodedUriComponent`, `EncodedUri`                                                  | Output of `encodeURIComponent`, `encodeURI`                                |
|           | `AbsoluteUrl`                                                                        | A serialized `URL`                                                         |
|           | `DataUrl`                                                                            | A `data:` URL, also an `AbsoluteUrl`                                       |
|           | `Origin`                                                                             | `scheme://host[:port]`; an opaque origin is the string `"null"` instead    |
|           | `FormUrlEncoded`                                                                     | Output of `URLSearchParams#toString`                                       |
|           | `Pem`                                                                                | PEM-encoded keys or certificates                                           |
|           | `ColonHexFingerprint`                                                                | A certificate fingerprint: `AB:CD:…`                                       |
|           | `IsoUtcString`                                                                       | `YYYY-MM-DDTHH:mm:ss.sssZ`, also an `IsoInstant`                           |
|           | `IsoInstant`, `IsoDate`, `IsoTime`, `IsoDateTime`, `IsoZonedDateTime`, `IsoDuration` | Temporal's ISO 8601 strings: `2026-01-01T12:00:00Z`, `2026-01-01`, `PT1H`  |
|           | `IsoYearMonth`, `IsoMonthDay`                                                        | Temporal's `2026-01` and `01-15`                                           |
|           | `NfcString`, `NfdString`, `NfkcString`, `NfkdString`                                 | A Unicode-normalized string                                                |
|           | `WellFormedString`                                                                   | A string without lone surrogates                                           |
|           | `RegExpSource`                                                                       | A pattern that matches a string literally                                  |
|           | `HttpDate`                                                                           | `Www, DD Mmm YYYY HH:mm:ss GMT`                                            |
|           | `CssIdentifier`                                                                      | Output of `CSS.escape`                                                     |
| Identity  | `UUID`                                                                               | A random UUID                                                              |
|           | `Uid`, `Gid`                                                                         | A user or group id                                                         |
|           | `Pid`                                                                                | An operating system process id, also a `SafeInteger`                       |
|           | `AsyncId`                                                                            | An `async_hooks` id                                                        |
|           | `TimerId`, `AnimationFrameId`, `IdleCallbackId`                                      | A DOM timer, animation frame or idle callback handle                       |
|           | `Pointer`                                                                            | A native memory address from `node:ffi`, as a `bigint`                     |
| Locales   | `LanguageTag`                                                                        | A canonical BCP 47 locale identifier                                       |
|           | `TimeZoneId`                                                                         | An IANA time zone name or UTC offset                                       |
|           | `CurrencyCode`                                                                       | An uppercase ISO 4217 code: `USD`                                          |
| Network   | `IPv4`, `IPv6`                                                                       | An IP address                                                              |
|           | `Cidr`                                                                               | An IP address with a prefix length                                         |
|           | `MacAddress`                                                                         | `xx:xx:xx:xx:xx:xx`, lowercase                                             |
|           | `Port`                                                                               | A port from 0 to 65535, also a `SafeInteger`                               |
|           | `HeaderName`, `LowercaseHeaderName`                                                  | An HTTP header name; a `LowercaseHeaderName` is also a `HeaderName`        |

## `es2024`

APIs in the `es2024` lib and below, so every supported `lib` has them.

| API                                                                                                                                                             | Returns                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `Date.now()`                                                                                                                                                    | `ValidEpochMilliseconds`                             |
| `Date.parse()`, `Date.UTC()`                                                                                                                                    | `ValidEpochMilliseconds \| NaN`                      |
| `Date#getTime()`, `Date#valueOf()`                                                                                                                              | `ValidEpochMilliseconds \| NaN`                      |
| `Date#toISOString()`                                                                                                                                            | `IsoUtcString`                                       |
| `Date#toJSON()`                                                                                                                                                 | `IsoUtcString \| null`                               |
| `Date#getTimezoneOffset()`                                                                                                                                      | `Minutes \| NaN`                                     |
| `Date#setTime()` and every other `Date#set…()` method                                                                                                           | `ValidEpochMilliseconds \| NaN`                      |
| `Date#toUTCString()`                                                                                                                                            | `HttpDate \| "Invalid Date"`                         |
| `String#normalize()`, `normalize("NFC")`                                                                                                                        | `NfcString`                                          |
| `String#normalize("NFD" \| "NFKC" \| "NFKD")`                                                                                                                   | `NfdString`, `NfkcString`, `NfkdString`              |
| `String#toWellFormed()`                                                                                                                                         | `WellFormedString`                                   |
| `String#isWellFormed()`                                                                                                                                         | Type guard: `this is WellFormedString`               |
| `Number.isFinite(x)`, `Number.isInteger(x)`, `Number.isSafeInteger(x)`                                                                                          | Type guards: `x is Finite`, `Integer`, `SafeInteger` |
| `Number.isNaN(x)`, `isNaN(x)`                                                                                                                                   | Type guards: `x is NaN`                              |
| `Number.NaN`, the global `NaN`                                                                                                                                  | `NaN`                                                |
| `Math.floor()`, `Math.ceil()`, `Math.round()`, `Math.trunc()` given a `Finite`                                                                                  | `Integer`                                            |
| `Math.clz32()`, `Math.imul()`, `DataView#getInt8/16/32()`, `getUint8/16/32()`                                                                                   | `SafeInteger`                                        |
| `Intl.getCanonicalLocales()`, `Intl.Locale#toString()`                                                                                                          | `LanguageTag`                                        |
| `resolvedOptions().locale` of `Intl.Collator`, `DateTimeFormat`, `DisplayNames`, `ListFormat`, `NumberFormat`, `PluralRules`, `RelativeTimeFormat`, `Segmenter` | `LanguageTag`                                        |
| `Intl.Collator`, `DateTimeFormat`, `NumberFormat`, `PluralRules`: `.supportedLocalesOf()`                                                                       | `LanguageTag[]`                                      |
| `Intl.supportedValuesOf("currency")`, `Intl.NumberFormat#resolvedOptions().currency`                                                                            | `CurrencyCode`                                       |
| `Intl.supportedValuesOf("timeZone")`, `Intl.DateTimeFormat#resolvedOptions().timeZone`                                                                          | `TimeZoneId`                                         |
| `JSON.stringify()`                                                                                                                                              | `Json`                                               |
| `encodeURIComponent()`, `encodeURI()`                                                                                                                           | `EncodedUriComponent`, `EncodedUri`                  |
| `Array#indexOf()`, `lastIndexOf()`, `findIndex()`, `findLastIndex()`, `push()`, `unshift()`, and the same search methods on `ReadonlyArray`                     | `SafeInteger`                                        |
| `String#indexOf()`, `lastIndexOf()`, `search()` with a string or `RegExp`, `codePointAt()`                                                                      | `SafeInteger` (`\| undefined` for `codePointAt()`)   |
| `Math.sign()` given a `Finite`                                                                                                                                  | `Integer`                                            |
| `Array#keys()`, `entries()`, and the same on `ReadonlyArray`: indexes                                                                                           | `SafeInteger`                                        |
| `RegExp#exec()`, `String#match()` with a string or `RegExp`, `String#matchAll()`: `.index`                                                                      | `SafeInteger`                                        |
| `ArrayBuffer#byteLength`, `maxByteLength`, and the same on `SharedArrayBuffer`                                                                                  | `Bytes`                                              |
| `byteLength` and `byteOffset` of `DataView`, every typed array and `ArrayBufferView`                                                                            | `Bytes`                                              |

The other formatters' `supportedLocalesOf()` stay plain: their constructors are anonymous types, which a brand table can't name. Typed arrays and `Buffer` keep plain `indexOf()` results. `Array#includes()`, `indexOf()` and `lastIndexOf()` also take a plain value when the elements are branded, so `Intl.supportedValuesOf("timeZone").includes(zone)` accepts any string.

An invalid date's time value is `NaN`, so `Date.parse()`, `Date.UTC()`, `Date#getTime()`, `valueOf()` and the setters return `ValidEpochMilliseconds | NaN`: every valid time value is an integer within ±8.64 × 10¹⁵. The `NaN` side carries no unit, so the value is only an `EpochMilliseconds` after a check rules `NaN` out: `if (!Number.isNaN(time))`, `Number.isFinite()` or `Number.isSafeInteger()`. That gives `ValidEpochMilliseconds`, what `Date.now()` always returns, and the same type as `EpochMilliseconds & SafeInteger`. `Date#toUTCString()` returns `"Invalid Date"` and `Date#toJSON()` returns `null` for an invalid date, and their types say so too, so `utc !== "Invalid Date"` narrows to `HttpDate`. `Date#toISOString()` throws instead, so its brand always holds.

## `es2025`

With a `lib` of `es2025` or later.

| API                                            | Returns        |
| ---------------------------------------------- | -------------- |
| `RegExp.escape()`                              | `RegExpSource` |
| `Intl.DurationFormat#resolvedOptions().locale` | `LanguageTag`  |

## `esnext`

With `lib: ["esnext"]`. The `Uint8Array` methods come with `es2026` too.

| API                                                                                                                                   | Returns                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `Uint8Array#toBase64()`, `toBase64({ alphabet: "base64" })`                                                                           | `Base64`                                                                             |
| `Uint8Array#toBase64({ alphabet: "base64url" })`                                                                                      | `Base64Url`                                                                          |
| `Uint8Array#toHex()`                                                                                                                  | `Hex`                                                                                |
| `Temporal.Duration#total("minutes")`, and `"seconds"`, `"milliseconds"`, `"microseconds"`, `"nanoseconds"`, singular or as `{ unit }` | `Minutes`, `Seconds`, `Milliseconds`, `Microseconds`, `Nanoseconds`                  |
| `Temporal.Now.timeZoneId()`, `Intl.Locale#getTimeZones()`                                                                             | `TimeZoneId`                                                                         |
| `Temporal.Duration#total("hours")`, singular or as `{ unit }`                                                                         | `Hours`                                                                              |
| `toString()` and `toJSON()` of `Temporal.Instant`, `PlainDate`, `PlainTime`, `PlainDateTime`, `ZonedDateTime`, `Duration`             | `IsoInstant`, `IsoDate`, `IsoTime`, `IsoDateTime`, `IsoZonedDateTime`, `IsoDuration` |
| `toString()` and `toJSON()` of `Temporal.PlainYearMonth`, `PlainMonthDay`                                                             | `IsoYearMonth`, `IsoMonthDay`                                                        |
| `Temporal.Instant#epochMilliseconds`, `ZonedDateTime#epochMilliseconds`                                                               | `ValidEpochMilliseconds`                                                             |
| `Temporal.Instant#epochNanoseconds`, `ZonedDateTime#epochNanoseconds`                                                                 | `EpochNanoseconds`                                                                   |
| `Temporal.ZonedDateTime#timeZoneId`, `#hoursInDay`                                                                                    | `TimeZoneId`, `Hours`                                                                |

`toString()` with options stays plain, since options can drop the offset, time zone or seconds.

## `dom`

With `lib: ["dom"]`.

| API                                                                                                                                                                                                                                   | Returns                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `performance.now()`                                                                                                                                                                                                                   | `PerformanceTimestamp`                         |
| `performance.mark().startTime`, `performance.measure().startTime`                                                                                                                                                                     | `PerformanceTimestamp`                         |
| `performance.measure().duration`                                                                                                                                                                                                      | `Milliseconds`                                 |
| `performance.getEntries…()`, `PerformanceObserverEntryList#getEntries…()`, `PerformanceObserver#takeRecords()`: `.duration`, and `.startTime` of resource entries                                                                     | `Milliseconds`, `PerformanceTimestamp`         |
| `IdleDeadline#timeRemaining()`                                                                                                                                                                                                        | `Milliseconds`                                 |
| `TimeRanges#start()`, `end()` (`media.buffered`, `.played`, `.seekable`), `SVGAnimationElement#getCurrentTime()`, `getStartTime()`, `getSimpleDuration()`, `SVGSVGElement#getCurrentTime()`                                           | `Seconds`                                      |
| `performance.getEntriesByType("resource")`, `PerformanceObserverEntryList#getEntriesByType("resource")`: `.transferSize`, `.encodedBodySize`, `.decodedBodySize`                                                                      | `Bytes`                                        |
| `PerformanceResourceTiming` timestamps: `fetchStart`, `responseEnd`, `connectStart` and the other `…Start` and `…End` (0 for a phase that didn't happen)                                                                              | `PerformanceTimestamp`                         |
| `AudioContext#getOutputTimestamp()`: `.contextTime`, `.performanceTime`                                                                                                                                                               | `Seconds`, `PerformanceTimestamp`              |
| `AudioData#allocationSize()`, `VideoFrame#allocationSize()`, `TextEncoder#encodeInto().written`, `navigator.storage.estimate()`: `.usage`, `.quota`                                                                                   | `Bytes`                                        |
| `TextDecoder#decode()`, `Blob#text()`, `Response#text()`, `Request#text()`                                                                                                                                                            | `WellFormedString`                             |
| `window.setTimeout()`, `setInterval()`, and the same worker methods                                                                                                                                                                   | `TimerId`                                      |
| `requestAnimationFrame()`                                                                                                                                                                                                             | `AnimationFrameId`                             |
| `requestIdleCallback()`                                                                                                                                                                                                               | `IdleCallbackId`                               |
| `HTMLCanvasElement#toDataURL()`                                                                                                                                                                                                       | `DataUrl`                                      |
| `Headers` iteration, `Headers#entries()`: names; `Headers#keys()`                                                                                                                                                                     | `LowercaseHeaderName`                          |
| `CSS.escape()`                                                                                                                                                                                                                        | `CssIdentifier`                                |
| `crypto.randomUUID()`                                                                                                                                                                                                                 | `UUID`                                         |
| `btoa()`                                                                                                                                                                                                                              | `Base64`                                       |
| `atob()`                                                                                                                                                                                                                              | `WellFormedString`                             |
| `URL#toString()`, `URL#toJSON()`, `location.toString()`, `import.meta.resolve()`                                                                                                                                                      | `AbsoluteUrl`                                  |
| `URLSearchParams#toString()`                                                                                                                                                                                                          | `FormUrlEncoded`                               |
| `performance.timeOrigin`, `RTCCertificate#expires`, `PushSubscription#expirationTime`                                                                                                                                                 | `EpochMilliseconds`                            |
| `Event#timeStamp`, `PerformanceEventTiming#processingStart`, `processingEnd`, `VideoPlaybackQuality#creationTime`                                                                                                                     | `PerformanceTimestamp`                         |
| `PerformanceEntry#duration`, `PerformanceServerTiming#duration`, `DeviceMotionEvent#interval`                                                                                                                                         | `Milliseconds`                                 |
| `Blob#size` (and `File`), `EncodedAudioChunk#byteLength`, `EncodedVideoChunk#byteLength`, `RTCDataChannel#bufferedAmount`                                                                                                             | `Bytes`                                        |
| `RTCIceCandidate#port`, `relatedPort`, `RTCPeerConnectionIceErrorEvent#port`                                                                                                                                                          | `Port \| null`                                 |
| `document.URL`, `documentURI`, `Node#baseURI`, `PerformanceResourceTiming#name`, `PushSubscription#endpoint`, `ServiceWorker#scriptURL`, `ServiceWorkerRegistration#scope`, `NavigationDestination#url`, `NavigationHistoryEntry#url` | `AbsoluteUrl` (`\| null` for a history entry)  |
| `URL#origin`, `location.origin`                                                                                                                                                                                                       | `Origin \| "null"`                             |
| `PublicKeyCredential#id`                                                                                                                                                                                                              | `Base64Url`                                    |
| `BaseAudioContext#currentTime`, `AudioContext#baseLatency`, `outputLatency`, `AudioBuffer#duration`                                                                                                                                   | `Seconds`                                      |
| `HTMLMediaElement#duration`                                                                                                                                                                                                           | `Seconds \| NaN`                               |
| `document.referrer`, `HTMLMediaElement#currentSrc`                                                                                                                                                                                    | `AbsoluteUrl \| ""`                            |
| `AudioData#duration`; `EncodedAudioChunk#duration`, `EncodedVideoChunk#duration`, `VideoFrame#duration`                                                                                                                               | `Microseconds` (`\| null` but for `AudioData`) |

`mark()` keeps `startTime` branded only when a start time you pass is a `PerformanceTimestamp`, and `measure()` only when it starts at the time origin or at such a start time. Given a plain number, `startTime` is that number, and a mark name can carry one, so `getEntries…()` brand `startTime` only for resource entries and `measure()` otherwise brands only `duration`.

The global `setTimeout()` and `setInterval()` stay plain: in a project that also loads `@types/node`, they may be Node's, which return a `Timeout` object. `crypto.subtle.exportKey("jwk")` stays plain, in the DOM and in Node, because its original overload has a literal parameter. `URL.createObjectURL()` stays plain because it's a static method.

Only read-only properties of objects the browser creates are branded. Writable ones such as `HTMLMediaElement#currentTime`, and values the caller passes in such as `File#lastModified` or a mark's `name`, stay plain. Node backs the global `Request`, `WebSocket` and `EventSource` with undici, which the `@types/node` copy can't rewrite, so their `url` stays plain too. `HTMLMediaElement#duration` is `NaN` before the metadata loads, which its type says, and `Infinity` for a live stream, which no type can rule out.

## Node.js (`@branded-types/node`)

The [`@types/node` copy](../node/README.md) has these brands written in place, for `@types/node` 26. Both import names work: `fs` and `node:fs`, `path` and `node:path`, and so on. A branded overload replaces the original with the same parameters, and [some properties](../node/README.md#branded-properties) are branded on the types themselves.

### Paths

| API                                                                                                                                      | Returns                         |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `path.resolve()`, `process.cwd()`, `import.meta.dirname`, `import.meta.filename`, `os.homedir()`, `os.tmpdir()`, `os.userInfo().homedir` | `AbsolutePath`                  |
| `url.fileURLToPath()`, `module.findPackageJSON()`, `module.getCompileCacheDir()`, `require.resolve.paths()`                              | `AbsolutePath`                  |
| `module.enableCompileCache().directory`                                                                                                  | `AbsolutePath \| undefined`     |
| `fs.realpathSync()`, `fs.realpathSync.native()`, `fs/promises.realpath()`                                                                | `AbsolutePath`                  |
| `sqlite` `DatabaseSync#location()`                                                                                                       | `AbsolutePath \| null`          |
| `path.isAbsolute(p)`                                                                                                                     | Type guard: `p is AbsolutePath` |

Given an `AbsolutePath`, these keep the brand: `path.join()`, `path.normalize()`, `path.dirname()`, `path.toNamespacedPath()`, `path.parse().dir` and `.root`, `fs.mkdtempSync()`, `fs.mkdirSync(…, { recursive: true })`, `fs/promises.mkdtemp()`, `fs/promises.mkdir(…, { recursive: true })`, `fs.mkdtempDisposableSync().path` and `fs/promises.mkdtempDisposable().path`. `path.posix` and `path.win32` get the same overloads.

The fs path APIs are branded only with no encoding or a text one (`"utf8"`, `"latin1"`, `"ascii"`): `realpathSync(p, "hex")` is a hex string, not a path.

### Files

| API                                                                                                                                  | Returns                  |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| `fs.openSync()`, `fs/promises.open().fd`                                                                                             | `FileDescriptor`         |
| `fs.readSync()`, `fs.writeSync()`, `fs.readvSync()`, `fs.writevSync()`                                                               | `Bytes`                  |
| `FileHandle#read().bytesRead`, `FileHandle#write().bytesWritten`, `FileHandle#readv().bytesRead`, `FileHandle#writev().bytesWritten` | `Bytes`                  |
| `fs.statSync()`, `fs.lstatSync()`, `fs.fstatSync()`, `fs/promises.stat()`, `lstat()`, `FileHandle#stat()`: `.size`, `.blksize`       | `Bytes`                  |
| The same stats: `.atimeMs`, `.mtimeMs`, `.ctimeMs`, `.birthtimeMs`                                                                   | `EpochMilliseconds`      |
| The same stats: `.mode`, `.uid`, `.gid`                                                                                              | `FileMode`, `Uid`, `Gid` |
| `fs.statfsSync()`, `fs/promises.statfs()`: `.bsize`, `.frsize`                                                                       | `Bytes`                  |
| `fs.openAsBlob().size`, `buffer.resolveObjectURL().size`                                                                             | `Bytes`                  |
| `process.umask()`                                                                                                                    | `FileMode`               |

Stats with `bigint: true` stay unbranded.

### Text and encodings

| API                                                                                                                                                                                                                              | Returns                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `Buffer#toString("hex" \| "base64" \| "base64url")`                                                                                                                                                                              | `Hex`, `Base64`, `Base64Url`                     |
| `Buffer#toString()`, and with `"utf8"`, `"latin1"`, `"binary"` or `"ascii"`                                                                                                                                                      | `WellFormedString`                               |
| `fs.readFileSync()`, `fs/promises.readFile()`, `FileHandle#readFile()` with one of those encodings                                                                                                                               | `Hex`, `Base64`, `Base64Url`, `WellFormedString` |
| `Hash#digest(…)`, `Hmac#digest(…)`, `crypto.hash(…)` with the same encodings                                                                                                                                                     | `Hex`, `Base64`, `Base64Url`                     |
| `Sign#sign(…)`, `Cipheriv#update(…)`, `#final(…)`, `Decipheriv#update(…)`, `#final(…)`, and the `ECDH` and `DiffieHellman` key getters, `generateKeys()` and `computeSecret()`, with `"hex"`, `"base64"` or `"base64url"` output | `Hex`, `Base64`, `Base64Url`                     |
| `KeyObject#export({ format: "pem" })`, `X509Certificate#toString()`, `#toJSON()`, `tls.getCACertificates()`                                                                                                                      | `Pem`, `Pem[]`                                   |
| `KeyObject#export({ format: "jwk" })`: `.k`, `.n`, `.e`, `.d`, `.p`, `.q`, `.dp`, `.dq`, `.qi`, `.x`, `.y`                                                                                                                       | `Base64Url`                                      |
| `X509Certificate#toLegacyObject()`, `TLSSocket#getCertificate()`: `.fingerprint`, `.fingerprint256`, `.fingerprint512`                                                                                                           | `ColonHexFingerprint`                            |
| `TextDecoder#decode()`, `util.toUSVString()`, `Blob#text()`, `fetch()` responses' `text()`, `Blob#textStream()` chunks                                                                                                           | `WellFormedString`                               |
| `btoa()`                                                                                                                                                                                                                         | `Base64`                                         |
| `atob()`                                                                                                                                                                                                                         | `WellFormedString`                               |
| `child_process.execSync()`, `execFileSync()`, and `spawnSync()` `.stdout` / `.stderr`, with one of those encodings                                                                                                               | `Hex`, `Base64`, `Base64Url`, `WellFormedString` |
| `querystring.escape()`                                                                                                                                                                                                           | `EncodedUriComponent`                            |
| `URL#toString()`, `URL#toJSON()`, `url.format(url)` without options, `import.meta.resolve()`                                                                                                                                     | `AbsoluteUrl`                                    |
| `URLSearchParams#toString()`                                                                                                                                                                                                     | `FormUrlEncoded`                                 |
| `v8.startCpuProfile().stop()`, `HeapProfileHandle#stop()`, `v8.startHeapProfile().stop()`                                                                                                                                        | `Json`                                           |

`utf16le` and `ucs2` can decode to lone surrogates, so those stay plain. `crypto.generateKeyPairSync()` with PEM encodings stays plain because its original overloads have literal parameters, and `ECDH.convertKey()` because it's a static method. In Node, undici declares `text` as a property, so the global `Response` and `Request` stay plain and only `fetch()`'s result is branded.

### Time and resources

| API                                                                                                                                                                                                                | Returns                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| `perf_hooks` `performance.now()`, `.mark().startTime`, `.measure().startTime`                                                                                                                                      | `PerformanceTimestamp`                 |
| `perf_hooks` `performance.measure().duration`                                                                                                                                                                      | `Milliseconds`                         |
| `perf_hooks` `performance.getEntries…()`, `PerformanceObserverEntryList#getEntries…()`, `PerformanceObserver#takeRecords()`: `.duration`, and `.startTime` of resource entries                                     | `Milliseconds`, `PerformanceTimestamp` |
| The same with `"resource"`: `.transferSize`, `.encodedBodySize`, `.decodedBodySize`                                                                                                                                | `Bytes`                                |
| `perf_hooks` `PerformanceResourceTiming` timestamps: `fetchStart`, `responseEnd`, `connectStart` and the other `…Start` and `…End`                                                                                 | `PerformanceTimestamp`                 |
| `perf_hooks.eventLoopUtilization()`, `performance.eventLoopUtilization()`: `.idle`, `.active`                                                                                                                      | `Milliseconds`                         |
| `process.uptime()`, `os.uptime()`, `process.hrtime(time)[0]`                                                                                                                                                       | `Seconds`                              |
| `process.hrtime(time)[1]`                                                                                                                                                                                          | `Nanoseconds`                          |
| `os.cpus()[i].times` fields, `net.getDefaultAutoSelectFamilyAttemptTimeout()`, `net.Socket#timeout` (`\| undefined` until set)                                                                                     | `Milliseconds`                         |
| `process.cpuUsage()`, `process.threadCpuUsage()`, `Worker#cpuUsage()`: `.user` / `.system`, `process.resourceUsage().userCPUTime` / `.systemCPUTime`                                                               | `Microseconds`                         |
| `v8.GCProfiler#stop()`: `.startTime`, `.endTime`                                                                                                                                                                   | `EpochMilliseconds`                    |
| `monitorEventLoopDelay()`: `.min`, `.max`, `.mean`, `.stddev`, `.percentile()`                                                                                                                                     | `Nanoseconds`                          |
| `monitorEventLoopDelay()`: `.minBigInt`, `.percentileBigInt()`                                                                                                                                                     | `BigIntNanoseconds`                    |
| `os.totalmem()`, `os.freemem()`, `Buffer.byteLength()`, `process.memoryUsage()` fields, `process.memoryUsage.rss()`, `process.availableMemory()`, `process.constrainedMemory()`, `Buffer#write()`, `Buffer#copy()` | `Bytes`                                |
| `v8.getHeapStatistics()`, `getHeapSpaceStatistics()`, `getHeapCodeStatistics()`, `Worker#getHeapStatistics()`, `GCProfiler#stop()` heap statistics: size fields                                                    | `Bytes`                                |
| `vm.measureMemory().total`, `crypto.getCipherInfo()` key, IV and block lengths, `crypto.secureHeapUsed()` `.total`, `.min`, `.used`                                                                                | `Bytes`                                |
| `dgram.Socket#getRecvBufferSize()`, `getSendBufferSize()`, `getSendQueueSize()`, `http2.getDefaultSettings()` and `getUnpackedSettings()` size settings                                                            | `Bytes`                                |
| `process.resourceUsage().maxRSS`                                                                                                                                                                                   | `Kilobytes`                            |
| `stream.getDefaultHighWaterMark(false)`, `getDefaultHighWaterMark(true)`                                                                                                                                           | `Bytes`, `Integer` (an object count)   |
| `net.Socket#bytesRead`, `bytesWritten`, `zlib` streams' `bytesWritten`, `fs.ReadStream#bytesRead`, `fs.WriteStream#bytesWritten`, `buffer.Blob#size`, `KeyObject#symmetricKeySize`                                 | `Bytes`                                |
| `Http2Session#localSettings`, `remoteSettings` size settings, `session.state` and `stream.state` window and table sizes                                                                                            | `Bytes`                                |
| `performance.nodeTiming`: `.nodeStart`, `.v8Start`, `.environment`, `.bootstrapComplete`; `.idleTime`                                                                                                              | `PerformanceTimestamp`; `Milliseconds` |

`mark()`, `measure()` and `getEntries…()` brand `startTime` as in `dom`.

### Numbers and identity

| API                                                                                                                                                  | Returns                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `crypto.randomInt()`, `os.availableParallelism()`, `Buffer#readInt…()` / `readUInt…()`, `ffi.getInt8/16/32()`, `getUint8/16()`                       | `SafeInteger`                                           |
| `zlib.crc32()`, `v8.cachedDataVersionTag()`, `ffi.getUint32()`                                                                                       | `Uint32`                                                |
| `sqlite` `StatementSync#run()` and `SQLTagStore#run()`: `.changes`, `.lastInsertRowid`                                                               | `Integer \| bigint`                                     |
| `tty.WriteStream#getWindowSize()`, `node:test` `callCount()`, `accessCount()`, `dgram.Socket#getSendQueueCount()`, the `number_of_…` heap statistics | `Integer`                                               |
| `readline.Interface#getCursorPos()`, `module.SourceMap#findEntry()` line and column fields                                                           | `ZeroBased`                                             |
| `module.SourceMap#findOrigin()`, `util.getCallSites()`: `.lineNumber`, `.columnNumber`                                                               | `OneBased`                                              |
| `crypto.randomUUID()`, `crypto.webcrypto.randomUUID()`, global `crypto.randomUUID()`, `crypto.randomUUIDv7()`                                        | `UUID`                                                  |
| `os.userInfo().uid` / `.gid`                                                                                                                         | `Uid`, `Gid`                                            |
| `process.getuid()`, `geteuid()` / `getgid()`, `getegid()`, `getgroups()`                                                                             | `Uid` / `Gid`, `Gid[]`                                  |
| `process.pid`, `process.ppid`, `ChildProcess#pid`                                                                                                    | `Pid` (`\| undefined` for a child that failed to spawn) |
| `spawnSync()`'s `.pid`                                                                                                                               | `Pid \| 0` (0 for a child that failed to spawn)         |
| `crypto.X509Certificate#fingerprint`, `fingerprint256`, `fingerprint512`                                                                             | `ColonHexFingerprint`                                   |
| `fs/promises.FileHandle#fd`                                                                                                                          | `FileDescriptor`                                        |
| `async_hooks.executionAsyncId()`, `triggerAsyncId()`, `AsyncResource#asyncId()`, `AsyncResource#triggerAsyncId()`, `Timeout[Symbol.toPrimitive]()`   | `AsyncId`                                               |
| `ffi.dlsym()`, `DynamicLibrary#getSymbol()`, `getSymbols()`, `registerCallback()`, `ffi.getRawPointer()`, `getCurrentEventLoop()`                    | `Pointer`                                               |

### Network

| API                                                                                                                                                                                   | Returns                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `net.isIPv4(s)`, `net.isIPv6(s)`                                                                                                                                                      | Type guards: `s is IPv4`, `s is IPv6` |
| `dns/promises.resolve4()`, `resolve6()`, `resolve(…, "A" \| "AAAA")`, and `Resolver` methods                                                                                          | `IPv4[]`, `IPv6[]`                    |
| `dns/promises.resolve4/6(…, { ttl: true })[i]`: `.address`, `.ttl`                                                                                                                    | `IPv4`, `IPv6`, `Seconds`             |
| `dns/promises.resolveSoa()`: `.refresh`, `.retry`, `.expire`, `.minttl`                                                                                                               | `Seconds`                             |
| `dns/promises.resolveSrv()[i].port`                                                                                                                                                   | `Port`                                |
| `dns/promises.lookup().address`                                                                                                                                                       | `IPv4 \| IPv6`                        |
| `os.networkInterfaces()[name][i]`: `.address`, `.netmask`                                                                                                                             | `IPv4` or `IPv6`, by `family`         |
| `os.networkInterfaces()[name][i]`: `.mac`, `.cidr`                                                                                                                                    | `MacAddress`, `Cidr \| null`          |
| `net.Server#address()`, `net.Socket#address()`, `dgram.Socket#address()`, `dgram.Socket#remoteAddress()`, `net.BoundSocket#address()`, `dgram.Socket#bindSync()`: `.address`, `.port` | `IPv4 \| IPv6`, `Port`                |
| `net.Socket#remoteAddress`, `remotePort`, `localAddress`, `localPort`; `net.SocketAddress#address`, `port`; the `dgram` `'message'` `rinfo`: `.address`, `.port`, `.size`             | `IPv4 \| IPv6`, `Port`, `Bytes`       |
| `dns` records with a TTL: `.address`, `.ttl`; SRV records: `.port`, including from `resolve(…, "SRV")` and `resolveAny()`                                                             | `IPv4 \| IPv6`, `Seconds`, `Port`     |
| `url.URL#origin` and the global `URL#origin`                                                                                                                                          | `Origin \| "null"`                    |
| `X509Certificate#checkIP()`                                                                                                                                                           | `IPv4 \| IPv6 \| undefined`           |
| `OutgoingMessage#getHeaderNames()` (`ServerResponse`, `ClientRequest`)                                                                                                                | `LowercaseHeaderName[]`               |
| `ClientRequest#getRawHeaderNames()`                                                                                                                                                   | `HeaderName[]`                        |
| `http.validateHeaderName(name)`                                                                                                                                                       | Assertion: `name is HeaderName`       |

`node:vfs` methods are picked from `node:fs`, so they inherit its brands: `vfs.openSync()` returns a `FileDescriptor` that only that virtual file system accepts.
