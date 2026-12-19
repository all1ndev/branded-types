# @branded-types/builtins

**Nominal types for the built-in APIs you already use.**

[![npm](https://img.shields.io/npm/v/@branded-types/builtins)](https://www.npmjs.com/package/@branded-types/builtins)
[![test](https://github.com/all1ndev/branded-types/actions/workflows/test.yml/badge.svg)](https://github.com/all1ndev/branded-types/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/@branded-types/builtins)](LICENSE)

To TypeScript, `path.resolve()`, `Date.now()` and `performance.now()` return a plain `string` or `number`, so nothing stops you from mixing them up. This package makes JavaScript, DOM and Node.js built-ins return **branded types** instead, so those mix-ups become compile errors. It ships no runtime code.

```ts
import path from "node:path";
import type { AbsolutePath, EpochMilliseconds } from "@branded-types/builtins";

function readPost(file: AbsolutePath) {}

readPost(path.resolve("posts/a.md")); // ✅
readPost(path.join(process.cwd(), "posts/a.md")); // ✅ join keeps the brand of an absolute base
readPost("posts/a.md"); // ❌ string is not an AbsolutePath

function isExpired(at: EpochMilliseconds) {}

isExpired(Date.now()); // ✅
isExpired(performance.now()); // ❌ PerformanceTimestamp is a different clock
```

In the spirit of [`@total-typescript/ts-reset`](https://github.com/total-typescript/ts-reset), and it works alongside it.

## Install

This package holds the brand types. The brands themselves come with copies of the declarations you already load, each installed in place of the original:

- [`@branded-types/lib`](../lib/README.md) for JavaScript and the DOM, at your TypeScript's major and minor. It installs every [`@branded-types/lib-*`](../lib-es5/README.md) package, TypeScript's lib files with the brands written in, under the `@typescript/lib-*` name TypeScript loads it by.
- [`@branded-types/node`](../node/README.md) for Node.js: `@types/node` 26 with the brands written in. Override it so that dependencies get the same copy.

With Node.js, at your Node.js major and TypeScript minor:

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

TypeScript looks for the lib packages only at the top of the `node_modules` next to your `tsconfig.json`, where npm puts them. pnpm needs a setting for that, in `pnpm-workspace.yaml`:

```yaml
publicHoistPattern:
    - "@typescript/lib-*"
```

then:

```sh
pnpm add -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

With a package manager that doesn't put them there, such as Yarn Plug'n'Play, or when your project has a `@typescript/lib-*` package of its own, install each lib package as its own alias instead of `@branded-types/lib`:

```sh
npm i -D @branded-types/builtins \
  @types/node@npm:@branded-types/node@26 \
  @typescript/lib-es5@npm:@branded-types/lib-es5@7.1 \
  @typescript/lib-es2015@npm:@branded-types/lib-es2015@7.1 \
  @typescript/lib-es2016@npm:@branded-types/lib-es2016@7.1 \
  @typescript/lib-es2017@npm:@branded-types/lib-es2017@7.1 \
  @typescript/lib-es2018@npm:@branded-types/lib-es2018@7.1 \
  @typescript/lib-es2020@npm:@branded-types/lib-es2020@7.1 \
  @typescript/lib-es2021@npm:@branded-types/lib-es2021@7.1 \
  @typescript/lib-es2022@npm:@branded-types/lib-es2022@7.1 \
  @typescript/lib-es2023@npm:@branded-types/lib-es2023@7.1 \
  @typescript/lib-es2024@npm:@branded-types/lib-es2024@7.1 \
  @typescript/lib-es2025@npm:@branded-types/lib-es2025@7.1 \
  @typescript/lib-es2026@npm:@branded-types/lib-es2026@7.1 \
  @typescript/lib-esnext@npm:@branded-types/lib-esnext@7.1 \
  @typescript/lib-dom@npm:@branded-types/lib-dom@7.1 \
  @typescript/lib-webworker@npm:@branded-types/lib-webworker@7.1
```

Then point `@types/node` in your dependencies at the same copy, in `package.json`:

```json
{
	"overrides": {
		"@types/node": "$@types/node"
	}
}
```

With pnpm, in `pnpm-workspace.yaml`:

```yaml
overrides:
    "@types/node": "npm:@branded-types/node@26"
```

The [lib copies' README](../lib-es5/README.md#packages) explains why every lib package, though TypeScript loads only those for your `lib`. A library whose published declaration files infer branded types imports them from this package, so it needs it in `dependencies` instead.

## Setup

Turn on `libReplacement`, so that TypeScript loads the lib copies from `node_modules`. Nothing from this package goes in `tsconfig.json`:

```json
{
	"compilerOptions": {
		"lib": ["es2024", "dom"],
		"types": ["node"],
		"libReplacement": true
	}
}
```

A worker's project sets `"lib": ["es2024", "webworker"]` instead, and gets the same brands for what a worker has: `performance.now()`, `crypto.randomUUID()`, `URL`, `Blob`, `self.location`.

## Brands

<!-- generated: brand-groups -->

|                    | Brands                                                                                                                                                                        | From, for example                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 📁 Paths and files | `AbsolutePath`, `FileDescriptor`, `FileMode`                                                                                                                                  | `path.resolve()`, `process.cwd()`, `fs.openSync()`                            |
| ⏱️ Time            | `EpochMilliseconds`, `ValidEpochMilliseconds`, `PerformanceTimestamp`, `EpochNanoseconds`                                                                                     | `Date.now()`, `performance.now()`, `Temporal.Now.instant().epochNanoseconds`  |
| ⏳ Durations       | `Hours`, `Minutes`, `Seconds`, `Milliseconds`, `Microseconds`, `Nanoseconds`, `BigIntNanoseconds`                                                                             | `process.uptime()`, `process.cpuUsage().user`, `histogram.minBigInt`          |
| 📦 Sizes           | `Bytes`, `Kilobytes`                                                                                                                                                          | `fs.statSync().size`, `Buffer.byteLength()`, `process.resourceUsage().maxRSS` |
| 🔢 Numbers         | `Finite`, `Integer`, `SafeInteger`, `Uint32`, `ZeroBased`, `OneBased`, `NaN`                                                                                                  | `Number.isSafeInteger()`, `array.indexOf()`, `util.getCallSites()`            |
| 🔤 Encodings       | `Hex`, `Base64`, `Base64Url`, `Json`, `Pem`, `ColonHexFingerprint`                                                                                                            | `hash.digest("hex")`, `JSON.stringify()`, `x509.fingerprint256`               |
| 🔗 URLs            | `AbsoluteUrl`, `DataUrl`, `Origin`, `EncodedUri`, `EncodedUriComponent`, `FormUrlEncoded`                                                                                     | `url.toString()`, `canvas.toDataURL()`, `encodeURIComponent()`                |
| 📅 Dates           | `IsoUtcString`, `IsoInstant`, `IsoDate`, `IsoTime`, `IsoDateTime`, `IsoZonedDateTime`, `IsoYearMonth`, `IsoMonthDay`, `IsoDuration`, `HttpDate`                               | `date.toISOString()`, `Temporal.PlainDate#toString()`, `date.toUTCString()`   |
| 📝 Text            | `WellFormedString`, `NfcString`, `NfdString`, `NfkcString`, `NfkdString`, `RegExpSource`, `CssIdentifier`                                                                     | `String#toWellFormed()`, `String#normalize()`, `RegExp.escape()`              |
| 🪪 Identity        | `UUID`, `Uid`, `Gid`, `Pid`, `AsyncId`, `TimerId`, `AnimationFrameId`, `IdleCallbackId`, `ThreadId`, `ClusterWorkerId`, `Http2StreamId`, `TestId`, `InteractionId`, `Pointer` | `crypto.randomUUID()`, `process.pid`, `requestAnimationFrame()`               |
| 🌍 Locales         | `LanguageTag`, `TimeZoneId`, `CurrencyCode`                                                                                                                                   | `Intl.getCanonicalLocales()`, `Temporal.Now.timeZoneId()`                     |
| 🌐 Network         | `IPv4`, `IPv6`, `Port`, `Cidr`, `MacAddress`, `HeaderName`, `LowercaseHeaderName`                                                                                             | `net.isIPv4()`, `dns.promises.resolve4()`, `server.address().port`            |

<!-- /generated -->

See **[API.md](API.md)** for every branded API.

## How it works

The brands are written into copies of the declarations TypeScript already loads: its lib files for the ES and DOM brands, and `@types/node` for the Node ones. A branded overload goes before the originals, so calls try it first (see [Caveats](#caveats) for one exception), and replaces the original with the same parameters. Every other original signature stays, so plain arguments still type-check. The copies never type a call less than the originals do: whatever the originals accept, the copies accept, with a result at least as exact, and the build checks that for every branded API. In the `@types/node` copy, properties such as `fs.Stats#size` and `import.meta.dirname` are branded too.

Brands are erased at compile time.

## Caveats

- **New brands can break inference.** `let p = path.resolve(x); p = "other"` stops compiling, because `p` is now an `AbsolutePath`.
- **Arithmetic drops brands.** `performance.now() - start` is a plain `number`.
- **Brands mark the unit, not validity, except where `NaN` can be typed.** A value that can be `NaN` says so: `Date.parse("nope")` is `ValidEpochMilliseconds | NaN` and `HTMLMediaElement#duration` is `Seconds | NaN` until `Number.isNaN()` rules `NaN` out. `Infinity` has no type, so `duration` is still a `Seconds` for a live stream. An invalid date's strings are in the types too: `Date#toUTCString()` is `HttpDate | "Invalid Date"`.
- **An `any` argument isn't taken for a brand.** `any` fits every parameter, so an overload that keeps a brand doesn't take it: `path.dirname(value)` is a plain `string` when `value` is `any`. An options object typed `any` still gets the branded result of `performance.mark()` and `measure()`.
- **An original overload with a literal parameter wins.** TypeScript tries overloads whose parameters are literal types first, in declaration order, so the DOM's `crypto.subtle.exportKey("jwk")` stays plain.
- **Values from the host's configuration are only as valid as that configuration.** Node doesn't check `HOME`, `TMPDIR` or `NODE_PATH`, so `os.homedir()`, `os.tmpdir()` and `require.resolve.paths()` can be relative when they are. A default `resolvedOptions().timeZone` or `.locale`, and `Temporal.Now.timeZoneId()`, follow `TZ` and `LANG`: an unset or invalid `TZ` gives `Etc/Unknown`, which `Intl` and Temporal reject, or `undefined`.
- **`AbsolutePath` is absolute in the path flavor that made it.** `path.win32` on POSIX, or `path.posix` on Windows, gives paths the host's `path.isAbsolute()` rejects.
- **Replacing a branded method takes the brand.** A stub, override or polyfill must return the branded type, `Date.now = () => 1234 as EpochMilliseconds`, and so must a mock typed from the method: `vi.spyOn(Date, "now").mockReturnValue(0 as EpochMilliseconds)`.
- **Type predicates narrow through `every()` and `filter()`.** After `ids.every(Number.isInteger)`, `ids` is an `Integer[]` and won't take a plain number. An assertion such as `http.validateHeaderName()` must be called through a name with an explicit type, as TypeScript requires for every assertion function.
- **Code that builds platform objects needs branded values.** Read-only properties of objects the runtime creates are branded on the types themselves, such as `Blob#size`, `performance.timeOrigin`, `fs.Stats#size` and `process.pid`. A hand-made fake of one, such as a test's `fs.Stats` or `Event`, needs branded values or a cast. Writable properties and values the caller passes in stay plain.
- **One TypeScript minor per lib copy.** Lib files change between TypeScript minors, so update the `@branded-types/lib-*` aliases with TypeScript.
- **One `@types/node` per program.** A dependency that pins another `@types/node` gets its own copy unless the override above replaces it, and two copies in one program clash.

## Compatibility

- TypeScript 7.1.2 or later.
- Node.js types through `@branded-types/node`, a copy of `@types/node` 26.
- ES and DOM types through `@branded-types/lib-*`, copies of the lib files of the TypeScript minor in their version, for any `lib` from `es5` up.
- Both `fs` and `node:fs` style imports, in ES modules and CommonJS.

## Versioning

New brands ship in minor releases. Stricter types are the point of this package, so code that relied on a plain type may need an annotation after an upgrade (see [Caveats](#caveats)). Renaming or removing an exported brand type is a major release.

## Further reading

- [Branded types in TypeScript](https://all1n.dev/posts/2026-09-25-typescript-branded-types/)
- [When to use branded types, and when not to](https://all1n.dev/posts/2026-09-25-branded-types-good-bad-use-cases/)
- [Overloading on a branded type](https://all1n.dev/posts/2026-09-25-overloading-on-a-branded-type/)

## License

[MIT](LICENSE)
