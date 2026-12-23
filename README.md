<h1 align="center">branded-types</h1>

<p align="center">
  <strong>Nominal types for the built-in APIs you already use.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@branded-types/builtins"><img src="https://img.shields.io/npm/v/@branded-types/builtins" alt="npm" /></a>
  <a href="https://github.com/all1ndev/branded-types/actions/workflows/test.yml"><img src="https://github.com/all1ndev/branded-types/actions/workflows/test.yml/badge.svg" alt="test" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/all1ndev/branded-types" alt="license" /></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-gets-branded">What gets branded</a> ·
  <a href="packages/builtins/API.md">API reference</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#good-to-know">Good to know</a>
</p>

> [!WARNING]
> **Before 1.0.** `@branded-types/builtins` is at `0.x`, so a minor release (`0.9` → `0.10`) can rename or remove brand types. Any release of the copies (`@branded-types/node`, `@branded-types/lib`), a patch included, can brand more APIs, which can make code that compiled fail to type-check. Commit your lockfile and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading. [Versioning](packages/builtins/README.md#versioning) has the details.

To TypeScript, `path.resolve()`, `Date.now()` and `performance.now()` return a plain `string` or `number`, so nothing stops you from mixing them up. These packages make JavaScript, DOM and Node.js built-ins return **branded types** instead, so those mix-ups become compile errors.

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

```
error TS2345: Argument of type 'PerformanceTimestamp' is not assignable to parameter of type 'EpochMilliseconds'.
```

- **Types only.** No runtime code, no wrappers, nothing in your bundle. Brands are erased at compile time.
- **Nothing new to call.** You keep writing `Date.now()` and `path.join()`, and their return types say more.
- **Still a `string` or a `number`.** A branded value goes anywhere a plain one does.
- **JavaScript, DOM and Node.js.** Any `lib` from `es5` up, and `@types/node` 26.

In the spirit of [`@total-typescript/ts-reset`](https://github.com/total-typescript/ts-reset), and it works alongside it.

## More that it catches

```ts
import crypto from "node:crypto";
import net from "node:net";
import type { Base64, IPv4, Milliseconds } from "@branded-types/builtins";

// Units
function sleep(time: Milliseconds) {}

sleep(250 as Milliseconds); // ✅ your own values take a cast
sleep(process.uptime()); // ❌ Seconds are not Milliseconds

// Encodings
function verify(signature: Base64) {}

const hash = () => crypto.createHash("sha256").update("body");

verify(hash().digest("base64")); // ✅
verify(hash().digest("hex")); // ❌ Hex is not Base64

// Checks: the type remembers that the value passed one
function connect(host: IPv4) {}

function open(input: string) {
	connect(input); // ❌ string is not an IPv4
	if (net.isIPv4(input)) connect(input); // ✅
}
```

## Quick start

You need TypeScript 7.1 or later.

**1. Install** the brand types, the branded lib files at your TypeScript's major and minor, and the branded `@types/node` at your Node.js major:

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

Not using Node.js? Leave `@types/node` out, skip step 2, and drop `"types": ["node"]` from step 3.

**2. Point your dependencies' `@types/node`** at the same copy, in `package.json`:

```json
{
	"overrides": {
		"@types/node": "$@types/node"
	}
}
```

**3. Turn on `libReplacement`** in `tsconfig.json`, so that TypeScript loads the branded lib files:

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

That's all: `Date.now()` is now an `EpochMilliseconds`.

<details>
<summary><strong>With pnpm</strong></summary>

TypeScript looks for the lib files only at the top of `node_modules`, where pnpm puts them with a setting. Add it and the override to `pnpm-workspace.yaml`:

```yaml
publicHoistPattern:
    - "@typescript/lib-*"
overrides:
    "@types/node": "npm:@branded-types/node@26"
```

then install, and go on to step 3:

```sh
pnpm add -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
```

</details>

Yarn Plug'n'Play, a `@typescript/lib-*` package of your own, or a library that publishes branded types? See the [full install guide](packages/builtins/README.md#install).

## What gets branded

A sample of the brands, and where they come from:

|              | Call or read                                             | Get                             |
| ------------ | -------------------------------------------------------- | ------------------------------- |
| 📁 Paths     | `path.resolve()`, `process.cwd()`, `import.meta.dirname` | `AbsolutePath`                  |
| ⏱️ Time      | `Date.now()`                                             | `ValidEpochMilliseconds`        |
|              | `performance.now()`                                      | `PerformanceTimestamp`          |
| ⏳ Durations | `process.uptime()`                                       | `Seconds`                       |
| 📦 Sizes     | `fs.statSync().size`, `blob.size`, `Buffer.byteLength()` | `Bytes`                         |
| 🔢 Numbers   | `Number.isSafeInteger(x)`                                | `x` narrowed to a `SafeInteger` |
| 🔤 Encodings | `hash.digest("hex")`                                     | `Hex`                           |
|              | `JSON.stringify()`                                       | `Json`                          |
| 🔗 URLs      | `url.toString()`                                         | `AbsoluteUrl`                   |
|              | `encodeURIComponent()`                                   | `EncodedUriComponent`           |
|              | `canvas.toDataURL()`                                     | `DataUrl`                       |
| 📅 Dates     | `date.toISOString()`                                     | `IsoUtcString`                  |
| 📝 Text      | `string.normalize()`                                     | `NfcString`                     |
| 🪪 Identity  | `crypto.randomUUID()`                                    | `UUID`                          |
|              | `process.pid`                                            | `Pid`                           |
|              | `requestAnimationFrame()`                                | `AnimationFrameId`              |
| 🌍 Locales   | `Temporal.Now.timeZoneId()`                              | `TimeZoneId`                    |
| 🌐 Network   | `net.isIPv4(s)`                                          | `s` narrowed to an `IPv4`       |

Brands stack: a `ValidEpochMilliseconds` is also an `EpochMilliseconds` and a `SafeInteger`.

**[Every brand →](packages/builtins/README.md#brands)** · **[Every branded API →](packages/builtins/API.md)**

## How it works

TypeScript already loads declarations for the built-ins: its own lib files for JavaScript and the DOM, and `@types/node` for Node.js. These packages are copies of those declarations with the brands written in place, installed under the names TypeScript looks for, so nothing in your code changes.

| Package                                                  | What                                                                                         |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [`@branded-types/builtins`](packages/builtins/README.md) | The brand types you import: `AbsolutePath`, `Bytes`, `UUID`, …                               |
| [`@branded-types/lib`](packages/lib/README.md)           | Installs every lib copy in one go                                                            |
| [`@branded-types/lib-*`](packages/lib-es5/README.md)     | TypeScript's lib files with the ES and DOM brands in place, installed as `@typescript/lib-*` |
| [`@branded-types/node`](packages/node/README.md)         | `@types/node` with the Node.js brands in place, installed as `@types/node`                   |

A branded overload goes before the originals and replaces the one with the same parameters. Every other signature stays, so plain arguments still type-check.

## Good to know

- **Arithmetic drops brands.** `performance.now() - start` is a plain `number`.
- **Brands mark the unit, not validity.** A `Seconds` can still be `Infinity`. Where `NaN` can be typed, it is: `Date.parse("nope")` is `ValidEpochMilliseconds | NaN` until `Number.isNaN()` rules it out.
- **Stricter types can break inference.** `let p = path.resolve(x); p = "other"` stops compiling, because `p` is now an `AbsolutePath`.
- **Mocks and stubs take the brand.** `vi.spyOn(Date, "now").mockReturnValue(0 as EpochMilliseconds)`.
- **Update the lib copies with TypeScript.** Lib files change between TypeScript minors, so `@branded-types/lib` follows your TypeScript's minor.

The [full list of caveats](packages/builtins/README.md#caveats) has the rest, and [Versioning](packages/builtins/README.md#versioning) says what a release can change and how to depend on the packages.

## Learn more

- [Branded types in TypeScript](https://all1n.dev/posts/2026-09-25-typescript-branded-types/)
- [When to use branded types, and when not to](https://all1n.dev/posts/2026-09-25-branded-types-good-bad-use-cases/)
- [Overloading on a branded type](https://all1n.dev/posts/2026-09-25-overloading-on-a-branded-type/)
- [CONTRIBUTING.md](CONTRIBUTING.md): how the repo works, and how to add a brand

## License

[MIT](LICENSE). The lib copies are Apache-2.0, like TypeScript.
