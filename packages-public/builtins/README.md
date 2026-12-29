<div align="center">

# 🏷️ @branded-types/builtins

### Nominal types for the built-in APIs you already use.

**`path.resolve()` returns an `AbsolutePath`. `Date.now()` returns `EpochMilliseconds`. `performance.now()` returns a `PerformanceTimestamp`.**<br>
Mix them up, and it's a compile error — with zero runtime code.

[![npm](https://img.shields.io/npm/v/@branded-types/builtins?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@branded-types/builtins)
[![downloads](https://img.shields.io/npm/dm/@branded-types/builtins?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@branded-types/builtins)
[![test](https://img.shields.io/github/actions/workflow/status/all1ndev/branded-types/test.yml?branch=main&style=flat-square&label=test&logo=github)](https://github.com/all1ndev/branded-types/actions/workflows/test.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1%2B-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![runtime](https://img.shields.io/badge/runtime-0%20bytes-2ea44f?style=flat-square)](#-how-it-works)
[![license](https://img.shields.io/npm/l/@branded-types/builtins?style=flat-square&color=blue)](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/LICENSE)

[Install](#-install) · [Setup](#%EF%B8%8F-setup) · [Adopting it](#-adopting-it) · [Brands](#%EF%B8%8F-brands) · [Passing values in](#-passing-values-in) · [`unknown` for `any`](#%EF%B8%8F-unknown-instead-of-any) · [API reference](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md) · [Caveats](#%EF%B8%8F-caveats) · [When to use it](#-when-to-use-it) · [Versioning](#-versioning)

</div>

---

## ✨ Why

To TypeScript, `path.resolve()`, `Date.now()` and `performance.now()` return a plain `string` or `number`, so nothing stops you from mixing them up. This package makes JavaScript, DOM and Node.js built-ins return **branded types** instead, so those mix-ups become compile errors.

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

<table>
<tr>
<td width="33%" valign="top">

**🎯 Brands at the source**<br>
The built-ins themselves return brands. No wrappers, no constructors, no `as`.

</td>
<td width="33%" valign="top">

**🪶 Zero runtime**<br>
Types only. Brands are erased at compile time, and nothing ships to your bundle.

</td>
<td width="33%" valign="top">

**🛡️ Never less typed**<br>
The copies never diverge from the originals: a type only gets stricter. The build checks every branded API.

</td>
</tr>
</table>

In the spirit of [`@total-typescript/ts-reset`](https://github.com/total-typescript/ts-reset), and it works alongside it.

> **🚧 Before 1.0.** This package is at `0.x`, so a minor release (`0.9` → `0.10`) can rename or remove brand types. Any release of the copies (`@branded-types/node`, `@branded-types/lib`), a patch included, can brand more APIs, which can make code that compiled fail to type-check. Commit your lockfile and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading. See [Versioning](#-versioning).

## 📦 Install

This package holds the brand types. The brands themselves come with copies of the declarations you already load, each installed in place of the original:

| Package                                                                                                            | Replaces               | Brands                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`@branded-types/builtins`**                                                                                      | —                      | The brand types themselves                                                                                                                                                                                                                               |
| [`@branded-types/lib`](https://github.com/all1ndev/branded-types/tree/main/packages-public-generated/lib#readme)   | TypeScript's lib files | JavaScript and the DOM, at your TypeScript's major and minor. Installs every [`@branded-types/lib-*`](https://github.com/all1ndev/branded-types/tree/main/templates/lib-copies#readme) package under the `@typescript/lib-*` name TypeScript loads it by |
| [`@branded-types/node`](https://github.com/all1ndev/branded-types/tree/main/packages-public-generated/node#readme) | `@types/node`          | Node.js: `@types/node` 26 with the brands written in. Override it so that dependencies get the same copy                                                                                                                                                 |

With Node.js, at your Node.js major and TypeScript minor:

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

<details>
<summary><b>pnpm</b></summary>

<br>

TypeScript looks for the lib packages only at the top of the `node_modules` next to your `tsconfig.json`, where npm puts them. pnpm needs a setting for that, in `pnpm-workspace.yaml`:

```yaml
publicHoistPattern:
    - "@typescript/lib-*"
```

then:

```sh
pnpm add -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

</details>

<details>
<summary><b>Yarn Plug'n'Play, or a project with its own <code>@typescript/lib-*</code></b></summary>

<br>

With a package manager that doesn't put the lib packages at the top of `node_modules`, or when your project has a `@typescript/lib-*` package of its own, install each lib package as its own alias instead of `@branded-types/lib`:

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

The [lib copies' README](https://github.com/all1ndev/branded-types/tree/main/templates/lib-copies#%EF%B8%8F-packages) explains why every lib package, though TypeScript loads only those for your `lib`.

</details>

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

> **📚 Publishing a library?** One whose published declaration files infer branded types imports them from this package, so it needs it in `dependencies` instead. Better yet, see [`@branded-types/shim`](https://github.com/all1ndev/branded-types/tree/main/packages-public/shim#readme).

## ⚙️ Setup

Turn on `libReplacement`, so that TypeScript loads the lib copies from `node_modules`:

```json
{
	"compilerOptions": {
		"lib": ["es2024", "dom"],
		"types": ["node"],
		"libReplacement": true
	}
}
```

That's it. Nothing from this package goes in `tsconfig.json`, unless you opt in to the brands of libraries that use [`@branded-types/shim`](https://github.com/all1ndev/branded-types/tree/main/packages-public/shim#-for-users), which adds `@branded-types/builtins/augment` to `types`.

A worker's project sets `"lib": ["es2024", "webworker"]` instead, and gets the same brands for what a worker has: `performance.now()`, `crypto.randomUUID()`, `URL`, `Blob`, `self.location`.

## 🚚 Adopting it

In an existing codebase the copies turn up errors all at once. They fall into a few kinds, each with one fix:

| Error                                                                             | From                                           | Fix                                                                                                                                                              |
| --------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Argument of type 'number' is not assignable to parameter of type 'Milliseconds'` | a literal or computed value where a brand goes | wrap it in its guard, `Milliseconds(1000)`, and name constants once (see [Passing values in](#-passing-values-in))                                               |
| `'data' is of type 'unknown'` (TS18046)                                           | `JSON.parse()`, `response.json()`, a `catch`   | check it with a guard or a schema library, or name its type: `.catch((error: Error) => …)` (see [`unknown` instead of `any`](#%EF%B8%8F-unknown-instead-of-any)) |
| `Type 'string' is not assignable to type 'AbsolutePath'`                          | a `let` inferred from a branded result         | annotate the variable with the plain type: `let file: string = path.resolve(x)`                                                                                  |
| `Type 'number' is not assignable to type 'ValidEpochMilliseconds'`                | a mock, stub or hand-made fake                 | return the brand: `vi.spyOn(Date, "now").mockReturnValue(ValidEpochMilliseconds(0))`                                                                             |
| errors inside a second `@types/node`                                              | two `@types/node` in one program               | add the `overrides` from [Install](#-install)                                                                                                                    |

To see how many of each, before fixing any:

```sh
npx tsc --noEmit | grep -o 'error TS[0-9]*' | sort | uniq -c | sort -rn
```

Fix them in your own code rather than casting at the call: a cast says nothing a guard doesn't, and a guard also checks the range. Code you can't fix yet can keep its plain types for a while with `// @ts-expect-error`, which fails once the line compiles.

#### 🔁 Instead of a cast

Each cast or hand-written type predicate an upgrade tempts you into has a form the compiler checks:

| Instead of                                           | Write                                                                                                                                                                      |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `1000 as Milliseconds`                               | the brand's guard, `Milliseconds(1000)`, from [`@branded-types/guards`](https://github.com/all1ndev/branded-types/tree/main/packages-public/guards#readme)                 |
| `.filter((v): v is string => typeof v === "string")` | `.filter((v) => typeof v === "string")`: TypeScript infers the predicate, and an inferred one can't be wrong                                                               |
| `isRecord(v): v is Record<string, unknown>`          | `(v: unknown) => typeof v === "object" && v !== null`, which TypeScript infers as `v is object`; then `"key" in v` to read a key, and `Object.entries(v)` to read them all |
| `JSON.parse(text) as Manifest`                       | check what you read, as below, or parse it with a schema library                                                                                                           |
| `id as string` for an id of your own                 | a brand of your own and its guard (see [`guard()`](https://github.com/all1ndev/branded-types/tree/main/packages-public/guards#%EF%B8%8F-your-own-brands))                  |

```ts
const parsed = JSON.parse('{"version":"1.2.0"}');
if (typeof parsed === "object" && parsed !== null && "version" in parsed && typeof parsed.version === "string") {
	parsed.version.split("."); // a string, with no cast
}
```

## 🏷️ Brands

<!-- generated: brand-groups -->

|                    | Brands                                                                                                                                                                                                           | From, for example                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 📁 Paths and files | `AbsolutePath`, `FileDescriptor`, `FileMode`, `DottedExtension`, `DotlessExtension`                                                                                                                              | `path.resolve()`, `process.cwd()`, `fs.openSync()`                            |
| ⏱️ Time            | `EpochMilliseconds`, `ValidEpochMilliseconds`, `PerformanceTimestamp`, `EpochNanoseconds`                                                                                                                        | `Date.now()`, `performance.now()`, `Temporal.Now.instant().epochNanoseconds`  |
| ⏳ Durations       | `Hours`, `Minutes`, `Seconds`, `Milliseconds`, `Microseconds`, `Nanoseconds`, `BigIntNanoseconds`                                                                                                                | `process.uptime()`, `process.cpuUsage().user`, `histogram.minBigInt`          |
| 📦 Sizes           | `Bytes`, `Kilobytes`                                                                                                                                                                                             | `fs.statSync().size`, `Buffer.byteLength()`, `process.resourceUsage().maxRSS` |
| 🔢 Numbers         | `Finite`, `Integer`, `SafeInteger`, `Uint32`, `ZeroBased`, `OneBased`, `NaN`                                                                                                                                     | `Number.isSafeInteger()`, `array.indexOf()`, `util.getCallSites()`            |
| 🔤 Encodings       | `Hex`, `Base64`, `Base64Url`, `Json`, `Pem`, `ColonHexFingerprint`                                                                                                                                               | `hash.digest("hex")`, `JSON.stringify()`, `x509.fingerprint256`               |
| 🔗 URLs            | `AbsoluteUrl`, `DataUrl`, `Origin`, `EncodedUri`, `EncodedUriComponent`, `FormUrlEncoded`                                                                                                                        | `url.toString()`, `canvas.toDataURL()`, `encodeURIComponent()`                |
| 📅 Dates           | `IsoUtcString`, `IsoInstant`, `IsoDate`, `IsoTime`, `IsoDateTime`, `IsoZonedDateTime`, `IsoYearMonth`, `IsoMonthDay`, `IsoDuration`, `HttpDate`                                                                  | `date.toISOString()`, `Temporal.PlainDate#toString()`, `date.toUTCString()`   |
| 📝 Text            | `WellFormedString`, `NfcString`, `NfdString`, `NfkcString`, `NfkdString`, `RegExpSource`, `CssIdentifier`                                                                                                        | `String#toWellFormed()`, `String#normalize()`, `RegExp.escape()`              |
| 🪪 Identity        | `UUID`, `Uid`, `Gid`, `Pid`, `AsyncId`, `TimerId`, `AnimationFrameId`, `IdleCallbackId`, `ThreadId`, `ClusterWorkerId`, `Http2StreamId`, `TestId`, `InteractionId`, `PointerId`, `GeolocationWatchId`, `Pointer` | `crypto.randomUUID()`, `process.pid`, `requestAnimationFrame()`               |
| 🌍 Locales         | `UnicodeCanonicalizedLocaleIdentifier`, `TimeZoneId`, `CurrencyCode`                                                                                                                                             | `Intl.getCanonicalLocales()`, `Temporal.Now.timeZoneId()`                     |
| 🌐 Network         | `IPv4`, `IPv6`, `Port`, `Cidr`, `MacAddress`, `HeaderName`, `LowercaseHeaderName`, `MimeType`, `MimeEssence`, `MimeRange`                                                                                        | `net.isIPv4()`, `dns.promises.resolve4()`, `server.address().port`            |

<!-- /generated -->

<div align="center">

**→ [API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md) lists every branded API, per lib and per Node.js module. ←**

</div>

## 📥 Passing values in

The copies are strict. Where an API takes a duration, a size, a port or an id, it takes the brand, so a plain `number` no longer compiles:

| This stops compiling                            | Because it takes | Write                                                    |
| ----------------------------------------------- | ---------------- | -------------------------------------------------------- |
| `setTimeout(retry, 1000)`                       | `Milliseconds`   | `setTimeout(retry, Milliseconds(1000))`                  |
| `AbortSignal.timeout(5000)`                     | `Milliseconds`   | `AbortSignal.timeout(Milliseconds(5000))`                |
| `server.listen(3000)`                           | `Port`           | `server.listen(Port(3000))`                              |
| `Buffer.alloc(8)`                               | `Bytes`          | `Buffer.alloc(Bytes(8))`                                 |
| `gain.setValueAtTime(1, ctx.currentTime + 0.5)` | `Seconds`        | `gain.setValueAtTime(1, Seconds(ctx.currentTime + 0.5))` |
| `fs.fstatSync(3)`                               | `FileDescriptor` | the `fd` that `fs.openSync()` returned                   |

```ts
import { Bytes, Milliseconds } from "@branded-types/guards";

setTimeout(() => {}, 1000); // ❌ takes Milliseconds
setTimeout(() => {}, Milliseconds(1000));
const retryDelay = Milliseconds(1000);
AbortSignal.timeout(retryDelay);
Buffer.alloc(8); // ❌ takes Bytes
Buffer.alloc(Bytes(8));
```

There are three ways to get a branded value:

1. **Pass on a value an API returned.** It already carries the brand: the `fd` from `fs.openSync()`, the id from `setTimeout()`, the port from `server.address()`.
2. **Make one with a guard from [`@branded-types/guards`](https://github.com/all1ndev/branded-types/tree/main/packages-public/guards#readme).** A guard checks what it can, such as a port's range, and returns the value as the brand. Name constants once, as in `const retryDelay = Milliseconds(1000)`, rather than guarding each literal at the call.
3. **Check input from outside** with `is` or `assert`: `Port.assert(Number(process.env.PORT))`.

Arithmetic drops brands, so wrap a computed value in its guard: `Milliseconds(deadline - Date.now())`. Each API's parameters are in [API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md).

## 🛡️ `unknown` instead of `any`

The copies also give `unknown` where TypeScript's own lib files give `any`, as [`@total-typescript/ts-reset`](https://github.com/total-typescript/ts-reset) does, so a value from outside is checked before it's used:

| API                                       | Upstream gives            | The copies give                                |
| ----------------------------------------- | ------------------------- | ---------------------------------------------- |
| `JSON.parse(text)`                        | `any`                     | `unknown`                                      |
| `response.json()`                         | `Promise<any>`            | `Promise<unknown>`                             |
| `Array.isArray(value)`                    | `value is any[]`          | `value is unknown[]`                           |
| `new Map()`                               | `Map<any, any>`           | `Map<unknown, unknown>`                        |
| `promise.catch((reason) => …)`, `.then()` | `reason: any`             | `reason: unknown`                              |
| `localStorage["key"]`                     | `any`                     | `unknown` (`getItem()` gives `string \| null`) |
| `[1, undefined].filter(Boolean)`          | `(number \| undefined)[]` | `number[]`                                     |

Beyond ts-reset's rules, every other value a caller reads as `any` is `unknown` too: `Object.create()`, `Object.values()` and `Object.entries()` of an interface, `Reflect.get()` of an unknown key, `eval()`, an `AbortSignal`'s or a rejected `Promise.allSettled()` result's `reason`, `history.state`, IndexedDB's `get()` and cursor values, `xhr.response`, `ErrorEvent#error`, the `toJSON()` methods, WebGL's `get*Parameter()`, `Array(n)` and `new Array(n)` without a type argument (`unknown[]`), and in Node.js `require()` and `module.exports`, `vm`'s `run*()`, `v8.deserialize()`, `workerData`, `events.once()` and `readable.toArray()`. The copies are for ES module code, where TypeScript types an `import` itself; `require(id) as typeof import("id")` says a required module's type. [API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md) lists them all. Where upstream has a more specific overload it still comes first: `Object.assign(a, b)` still gives `A & B`, and `gl.getExtension("OES_vertex_array_object")` its extension's type. Reading an event handler property (`element.onclick`, `window.onerror`) gives a function whose result is `unknown`, and any function can still be assigned to one. What an event passes its listener stays `any`, so a listener that names its argument's type (`.on("data", (chunk: Buffer) => …)`) still compiles.

A handler that names the reason's type, `.catch((error: Error) => …)`, still compiles, and so does `new Map<string, number>()`. Check a parsed value with a guard or a schema library before reading it. ts-reset can still be loaded beside the copies; its `includes`, `indexOf` and `has` rules, which widen what a call takes, are left to it. The `@types/node` copy gives the same `localStorage`, and undici already types Node's `response.json()` as `Promise<unknown>`.

## 🔧 How it works

The brands are written into copies of the declarations TypeScript already loads: its lib files for the ES and DOM brands, and `@types/node` for the Node ones.

```text
 your code ──▶ tsc ──┬──▶ @typescript/lib-*  ◀── @branded-types/lib-*   (ES, DOM, worker brands)
                     └──▶ @types/node        ◀── @branded-types/node    (Node.js brands)
                                    │
                                    └── brand types from @branded-types/builtins
```

- **Branded overloads go first.** A branded overload goes before the originals, so calls try it first (see [Caveats](#%EF%B8%8F-caveats) for one exception), and replaces the original with the same parameters.
- **Where a parameter takes a brand, the plain overload is gone.** `setTimeout(retry, 1000)` stops compiling, since the copies are [strict](#-passing-values-in). Every other original signature stays.
- **Never less typed.** The copies don't diverge from the originals: a type can only get stricter. A parameter can take a brand where the original takes a plain value, and a result can be a brand of the original's type or `unknown` for its `any`, but no call the originals refuse compiles, and no result falls outside the original's. The build checks that for every branded API.
- **Properties too.** In the `@types/node` copy, properties such as `fs.Stats#size` and `import.meta.dirname` are branded.
- **Erased at compile time.** No runtime code, ever.

## ⚠️ Caveats

- **New brands can break inference.** `let p = path.resolve(x); p = "other"` stops compiling, because `p` is now an `AbsolutePath`.
- **Arithmetic drops brands.** `performance.now() - start` is a plain `number`.
- **Brands mark the unit, not validity, except where `NaN` can be typed.** A value that can be `NaN` says so: `Date.parse("nope")` is `ValidEpochMilliseconds | NaN` and `HTMLMediaElement#duration` is `Seconds | NaN` until `Number.isNaN()` rules `NaN` out. `Infinity` has no type, so `duration` is still a `Seconds` for a live stream. An invalid date's strings are in the types too: `Date#toUTCString()` is `HttpDate | "Invalid Date"`.
- **An `any` argument isn't taken for a brand.** `any` fits every parameter, so an overload that keeps a brand doesn't take it: `path.dirname(value)` is a plain `string` when `value` is `any`. An options object typed `any` still gets the branded result of `performance.mark()` and `measure()`.
- **An original overload with a literal parameter wins.** TypeScript tries overloads whose parameters are literal types first, in declaration order, so the DOM's `crypto.subtle.exportKey("jwk")` stays plain.

<details>
<summary><b>More caveats</b>: host configuration, path flavors, mocks, type predicates, fakes, versions</summary>

<br>

- **Values from the host's configuration are only as valid as that configuration.** Node doesn't check `HOME`, `TMPDIR` or `NODE_PATH`, so `os.homedir()`, `os.tmpdir()` and `require.resolve.paths()` can be relative when they are. A default `resolvedOptions().timeZone` or `.locale`, and `Temporal.Now.timeZoneId()`, follow `TZ` and `LANG`: an unset or invalid `TZ` gives `Etc/Unknown`, which `Intl` and Temporal reject, or `undefined`.
- **`AbsolutePath` is absolute in the path flavor that made it.** `path.win32` on POSIX, or `path.posix` on Windows, gives paths the host's `path.isAbsolute()` rejects.
- **Replacing a branded method takes the brand.** A stub, override or polyfill must return the branded type, `Date.now = () => ValidEpochMilliseconds(1234)`, with the guard, and so must a mock typed from the method: `vi.spyOn(Date, "now").mockReturnValue(ValidEpochMilliseconds(0))`.
- **Type predicates narrow through `every()` and `filter()`.** After `ids.every(Number.isInteger)`, `ids` is an `Integer[]` and won't take a plain number. An assertion such as `http.validateHeaderName()` must be called through a name with an explicit type, as TypeScript requires for every assertion function.
- **Values you pass in need brands too.** A parameter or writable property that takes a duration, a port or an index takes the brand: see [Passing values in](#-passing-values-in).
- **Code that builds platform objects needs branded values.** Properties of objects the runtime creates are branded on the types themselves, such as `Blob#size`, `performance.timeOrigin`, `fs.Stats#size` and `process.pid`. A hand-made fake of one, such as a test's `fs.Stats` or `Event`, needs branded values, from the guards or a cast.
- **One TypeScript minor per lib copy.** Lib files change between TypeScript minors, so update the `@branded-types/lib-*` aliases with TypeScript.
- **One `@types/node` per program.** A dependency that pins another `@types/node` gets its own copy unless the override above replaces it, and two copies in one program clash.

</details>

## 🧭 When to use it

The copies replace `@types/node` and TypeScript's lib files for a whole compilation, so they belong to whoever owns the final `tsconfig.json`.

|                                   | Brands in its own code | Brands in its public API                                                                                                                                                 |
| --------------------------------- | :--------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **App**                           |           ✅           | — (nobody downstream)                                                                                                                                                    |
| **Private package in a monorepo** |           ✅           | ✅ with [the conditions below](#private-packages-in-a-monorepo)                                                                                                          |
| **Published library**             |           ✅           | ✅ through [`@branded-types/shim`](https://github.com/all1ndev/branded-types/tree/main/packages-public/shim#readme) · ⚠️ returned brands · ❌ parameters of this package |

### ✅ Best for

- **Apps.** Brands follow runtime values (`os.tmpdir()`, `stats.size`, `performance.now()`) through the app's own code, and nobody downstream has to opt in.
- **A published library's own development.** Use the copies in its build to catch bugs in its code.

#### Private packages in a monorepo

Every consumer is one of your own projects, so brands can cross package boundaries, as parameters too (`load(file: AbsolutePath)`), as long as:

- every package compiles against the copies: override `@types/node` for the whole workspace (pnpm's `overrides`) and set `libReplacement` in the shared base `tsconfig.json`. A package that lists `@types/node` itself otherwise gets upstream's, and its values are plain;
- every package uses brand names that the copies' `@branded-types/builtins` still has. Brands are keyed by a string, so two versions of it make `AbsolutePath`s that fit each other, but a brand one of them renamed doesn't;
- a package whose emitted `.d.ts` files infer brands lists `@branded-types/builtins` in its own `dependencies`;
- tools that type-check with their own config (`ts-jest`, `vue-tsc`) extend the shared `tsconfig.json`.

A package that starts private and is later published goes back to the library rules, so decide at its boundary up front.

### 🧩 With `@branded-types/shim`

A published library's public API, parameters included. Spell its types with the [shim](https://github.com/all1ndev/branded-types/tree/main/packages-public/shim#readme)'s (`load(file: AbsolutePath)`), and each is the brand only for users who opt in with `@branded-types/builtins/augment`, and the plain type for everyone else. The shim has no dependencies and no TypeScript peer, so your users install nothing they didn't have.

### ⚠️ Use with care

Returning brands of this package from a published library. A brand still fits wherever a plain `string` or `number` does, but declaration files that infer brands import `@branded-types/builtins`, so it goes in `dependencies` (see [Install](#-install)), and your users install it whatever TypeScript they have. The shim's types avoid the dependency.

### ❌ Never

- **Branded parameters of this package in a published library's API.** Users without the copies can't make a brand except with `as`. Use the shim's types, take the plain type and check it at runtime, or export a guard or constructor (below).
- **Requiring your users to install the copies.** A library can't choose its users' `@types/node` or lib files, and shouldn't try.
- **A workspace where only some packages load the copies.** Calls between packages break unpredictably. Brand the whole workspace or none of it.
- **A workspace with more than one installed version of `@branded-types/builtins`.** The brands silently stop matching each other.

A library can still use brands inside: its exported functions take the plain type and check it, and it can export the check too, for users who want the brand:

```ts
import path from "node:path";
import type { AbsolutePath } from "@branded-types/builtins";

export function absolute(file: string): AbsolutePath {
	if (!path.isAbsolute(file)) throw new TypeError(`Not an absolute path: ${file}`);
	return file;
}

export function load(file: string) {
	readPost(absolute(file)); // ✅
	readPost(file); // ❌ string is not an AbsolutePath
}

function readPost(file: AbsolutePath) {}
```

## 🧪 Compatibility

|                  | Supported                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **TypeScript**   | 7.1.2 or later, in each package's `engines.typescript`: a record, not a peer, which package managers don't check              |
| **Node.js**      | Through `@branded-types/node`, a copy of `@types/node` 26                                                                     |
| **ES and DOM**   | Through `@branded-types/lib-*`, copies of the lib files of the TypeScript minor in their version, for any `lib` from `es5` up |
| **Module style** | ES modules, with `fs` and `node:fs` style imports. `require()` and `module.exports` are `unknown`                             |

## 🔖 Versioning

Stricter types are the point of these packages, so code that relied on a plain type may need an annotation after an upgrade (see [Caveats](#%EF%B8%8F-caveats)). What each release can change:

| Package                                                | Scheme                                                                                  | A patch                                                     | A minor                                      |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------- |
| **`@branded-types/builtins`**                          | [`0.x` semver](https://semver.org/#spec-item-4): its API isn't stable yet               | adds brand types and fixes, renames or removes none         | can rename or remove brand types             |
| **The copies** (`@branded-types/node`, `lib`, `lib-*`) | DefinitelyTyped's: major and minor are upstream's, the patch counts the copy's releases | can brand more APIs, which can make code that compiled fail | follows upstream                             |
| **`@branded-types/shim`**                              | `@branded-types/builtins`'s version: the two release together                           | adds the types of new brands                                | follows a builtins minor, and can rename too |

- **`@branded-types/builtins`**: npm's default range, `^0.9.4`, takes only `0.9.x`, so it keeps out a release that can rename a brand. From 1.0, renaming or removing a brand type will take a major release.
- **The copies**: a patch comes with a new upstream release or a brand change. npm's `^` and `~` ranges both take a patch. Each copy depends on the `@branded-types/builtins` minor it was built against (`^0.9.4`), so it brings the brands it names, whichever version your project installs: brands from two versions fit each other wherever the name is the same.
- **`@branded-types/shim`**: its types stay plain for every user who hasn't opted in, whatever the release.

So:

1. **Commit your lockfile.** A copy's release then arrives only when you update, not on a fresh install.
2. **Pin exact versions** (`npm i -D -E`) if you want every upgrade to be one you make on purpose, or depend on `~0.9.4` for `@branded-types/builtins`, which takes only its patches.
3. **Read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading.** Each package has its own GitHub releases, and the same notes in the `CHANGELOG.md` it publishes, with renamed or removed brands under "⚠ BREAKING CHANGES" with what to write instead.

## 📖 Further reading

- [Branded types in TypeScript](https://all1n.dev/posts/2026-09-25-typescript-branded-types/)
- [When to use branded types, and when not to](https://all1n.dev/posts/2026-09-25-branded-types-good-bad-use-cases/)
- [Overloading on a branded type](https://all1n.dev/posts/2026-09-25-overloading-on-a-branded-type/)

## 📄 License

[MIT](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/LICENSE)
