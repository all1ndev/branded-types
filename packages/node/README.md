# @branded-types/node

**`@types/node` with the brands of [`@branded-types/builtins`](https://github.com/all1ndev/branded-types#readme) built in.**

This package is a copy of `@types/node` with every Node brand written in place, on functions, methods and properties:

```ts
import fs from "node:fs";
import path from "node:path";

path.resolve("a.txt"); // AbsolutePath
fs.statSync("a.txt").size; // Bytes, on the Stats type itself
import.meta.dirname; // AbsolutePath
performance.timeOrigin; // EpochMilliseconds
```

Versions follow DefinitelyTyped's scheme: the major and minor are `@types/node`'s, and the patch goes up with each release, for a new `@types/node` release or a brand change. The description names the `@types/node` release it copies.

## Install

Install it in place of `@types/node`, as an npm alias at your Node.js major, next to `@branded-types/builtins`:

```sh
npm i -D @branded-types/builtins @types/node@npm:@branded-types/node@26
```

Add an override so that dependencies get the same copy, in `package.json`:

```json
{
	"overrides": {
		"@types/node": "$@types/node"
	}
}
```

`"types": ["node"]` now loads this copy. For the ES and DOM brands, install the [lib copies](https://github.com/all1ndev/branded-types/tree/main/packages/lib-es5#readme) too and turn on `libReplacement`:

```json
{
	"compilerOptions": {
		"lib": ["es2024"],
		"types": ["node"],
		"libReplacement": true
	}
}
```

Requires TypeScript 7.1 or later, and `@types/node` 26 or later.

## Branded functions and methods

Everything [API.md](https://github.com/all1ndev/branded-types/blob/main/packages/builtins/API.md#nodejs-branded-typesnode) lists for Node.js. Written in place, a branded overload replaces the original with the same parameters instead of being added next to it.

## Branded properties

| Property                                                                                                                                                                   | Type                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `Stats#size`, `Stats#blksize`, `StatsFs#bsize`, `StatsFs#frsize`                                                                                                           | `Bytes`                                |
| `Stats#mode`                                                                                                                                                               | `FileMode`                             |
| `Stats#uid`, `Stats#gid`                                                                                                                                                   | `Uid`, `Gid`                           |
| `Stats#atimeMs`, `#mtimeMs`, `#ctimeMs`, `#birthtimeMs`                                                                                                                    | `EpochMilliseconds`                    |
| `import.meta.dirname`, `import.meta.filename`                                                                                                                              | `AbsolutePath`                         |
| `performance.timeOrigin`                                                                                                                                                   | `EpochMilliseconds`                    |
| `PerformanceResourceTiming#fetchStart`, `#responseEnd` and its other `…Start` and `…End` timestamps                                                                        | `PerformanceTimestamp`                 |
| `PerformanceEntry#duration`, `EventLoopUtilization#idle`, `#active`                                                                                                        | `Milliseconds`                         |
| `AddressInfo#address`, `AddressInfo#port`                                                                                                                                  | `IPv4 \| IPv6`, `Port`                 |
| `SoaRecord#refresh`, `#retry`, `#expire`, `#minttl`                                                                                                                        | `Seconds`                              |
| `PeerCertificate#fingerprint`, `#fingerprint256`, `#fingerprint512`                                                                                                        | `ColonHexFingerprint`                  |
| `StatementResultingChanges#changes`, `#lastInsertRowid` (`node:sqlite`)                                                                                                    | `Integer \| bigint`                    |
| `CallSiteObject#lineNumber`, `#columnNumber` (`util.getCallSites()`)                                                                                                       | `OneBased`                             |
| `process.pid`, `process.ppid`, `ChildProcess#pid`; `SpawnSyncReturns#pid`                                                                                                  | `Pid`; `Pid \| 0`                      |
| `process.getuid()`, `#geteuid()`, `#getgid()`, `#getegid()`, `#getgroups()`                                                                                                | `Uid`, `Gid`                           |
| `X509Certificate#fingerprint`, `#fingerprint256`, `#fingerprint512`                                                                                                        | `ColonHexFingerprint`                  |
| `Socket#remoteAddress`, `#remotePort`, `#localAddress`, `#localPort`; `SocketAddress#address`, `#port`; `dgram` `RemoteInfo#address`, `#port`                              | `IPv4 \| IPv6`, `Port`                 |
| `Socket#bytesRead`, `#bytesWritten`, `ReadStream#bytesRead`, `WriteStream#bytesWritten`, `Zlib#bytesWritten`, `RemoteInfo#size`, `Blob#size`, `KeyObject#symmetricKeySize` | `Bytes`                                |
| `RecordWithTtl#address`, `#ttl`; `SrvRecord#port`                                                                                                                          | `IPv4 \| IPv6`, `Seconds`; `Port`      |
| `FileHandle#fd`                                                                                                                                                            | `FileDescriptor`                       |
| `Socket#timeout` (`undefined` until set)                                                                                                                                   | `Milliseconds`                         |
| `Http2Session#localSettings`, `#remoteSettings` size settings; `SessionState` and `StreamState` window and table sizes                                                     | `Bytes`                                |
| `performance.nodeTiming`: `#nodeStart`, `#v8Start`, `#environment`, `#bootstrapComplete`; `#idleTime`                                                                      | `PerformanceTimestamp`; `Milliseconds` |
| `URL#origin`                                                                                                                                                               | `Origin \| "null"`                     |

`BigIntStats` and `BigIntStatsFs` stay unbranded.

## Caveats

- **Code that builds these objects needs branded values.** A hand-made `Stats`, such as memfs's or a test fake, no longer type-checks with a plain `number` for `size`. Cast the values, or build the object from a real one.
- **One copy per program.** A dependency that pins another `@types/node` major gets its own nested copy, and two copies in one program clash. The override above forces one.
- **No TypeScript 5.x support.** Upstream's `ts5.6` and `ts5.7` folders are left out.

## License

MIT, like `@types/node`, whose license this package keeps.
