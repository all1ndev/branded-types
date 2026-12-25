<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg" />
    <img src=".github/assets/banner-light.svg" alt="branded-types: nominal types for the built-in APIs you already use" width="720" />
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@branded-types/builtins"><img src="https://img.shields.io/npm/v/@branded-types/builtins?style=flat-square&color=3178c6&label=npm" alt="npm" /></a>
  <a href="https://github.com/all1ndev/branded-types/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/all1ndev/branded-types/test.yml?branch=main&style=flat-square&label=tests" alt="tests" /></a>
  <img src="https://img.shields.io/badge/TypeScript-7.1%2B-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7.1+" />
  <img src="https://img.shields.io/badge/Node.js-26-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 26" />
  <img src="https://img.shields.io/badge/runtime-0%20bytes-8250df?style=flat-square" alt="0 bytes of runtime" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/all1ndev/branded-types?style=flat-square&color=lightgrey" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#what-gets-branded"><b>What gets branded</b></a> ·
  <a href="packages-public/builtins/API.md"><b>API reference</b></a> ·
  <a href="#how-it-works"><b>How it works</b></a> ·
  <a href="#good-to-know"><b>Good to know</b></a>
</p>

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/demo-dark.svg" />
    <img src=".github/assets/demo-light.svg" alt="In an editor, readPost(&quot;posts/a.md&quot;) and isExpired(performance.now()) are underlined as errors: a string is not an AbsolutePath, and a PerformanceTimestamp is not an EpochMilliseconds." width="760" />
  </picture>
</p>

<br />

To TypeScript, `path.resolve()`, `Date.now()` and `performance.now()` return a plain `string` or `number`, so nothing stops you from mixing them up. **branded-types** makes JavaScript, DOM and Node.js built-ins return **branded types** instead, so those mix-ups become compile errors.

<table>
  <tr>
    <td width="25%" valign="top">
      <h3>🪶 Types only</h3>
      No runtime code, no wrappers, nothing in your bundle. Brands are erased at compile time.
    </td>
    <td width="25%" valign="top">
      <h3>✍️ Nothing to learn</h3>
      Keep writing <code>Date.now()</code> and <code>path.join()</code>. Their return types just say more.
    </td>
    <td width="25%" valign="top">
      <h3>🧩 Still a string</h3>
      A branded value is still a <code>string</code> or a <code>number</code>, and goes anywhere a plain one does.
    </td>
    <td width="25%" valign="top">
      <h3>🌐 Everywhere</h3>
      JavaScript from <code>es5</code> up, the DOM, web workers, and <code>@types/node</code> 26.
    </td>
  </tr>
</table>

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

> [!IMPORTANT]
> **Before 1.0.** A minor release of `@branded-types/builtins` (`0.9` → `0.10`) can rename or remove brand types, and any release of the copies (`@branded-types/node`, `@branded-types/lib`), a patch included, can brand more APIs, which can make code that compiled fail to type-check. Commit your lockfile and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading. See [Versioning](packages-public/builtins/README.md#-versioning).

You need TypeScript 7.1 or later.

**1. Install** the brand types, the branded lib files at your TypeScript's major and minor, and the branded `@types/node` at your Node.js major:

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1 @types/node@npm:@branded-types/node@26
npm i @branded-types/guards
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

**That's it.** `Date.now()` is now an `EpochMilliseconds`. ✨

**4. Fix what stops compiling.** APIs that take a duration, a size or a port take the brand, so `setTimeout(retry, 1000)` becomes `setTimeout(retry, Milliseconds(1000))`, with the guard from `@branded-types/guards`. And `JSON.parse()` gives `unknown` instead of `any`. [Adopting it](packages-public/builtins/README.md#-adopting-it) lists each kind of error and its fix.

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
pnpm add @branded-types/guards
```

</details>

Yarn Plug'n'Play, or a `@typescript/lib-*` package of your own? See the [full install guide](packages-public/builtins/README.md#-install). Writing a published library? Spell its API with [`@branded-types/shim`](packages-public/shim/README.md).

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

<p align="center">
  <a href="packages-public/builtins/README.md#%EF%B8%8F-brands"><b>Every brand →</b></a> ·
  <a href="packages-public/builtins/API.md"><b>Every branded API →</b></a>
</p>

## How it works

TypeScript already loads declarations for the built-ins: its own lib files for JavaScript and the DOM, and `@types/node` for Node.js. These packages are copies of those declarations with the brands written in place, installed under the names TypeScript looks for, so nothing in your code changes.

| Package                                                           | What                                                                                                        |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [`@branded-types/builtins`](packages-public/builtins/README.md)   | The brand types you import: `AbsolutePath`, `Bytes`, `UUID`, …                                              |
| [`@branded-types/lib`](packages-public-generated/lib/README.md)   | Installs every lib copy in one go                                                                           |
| [`@branded-types/lib-*`](templates/lib-copies/README.md)          | TypeScript's lib files with the ES and DOM brands in place, installed as `@typescript/lib-*`                |
| [`@branded-types/node`](packages-public-generated/node/README.md) | `@types/node` with the Node.js brands in place, installed as `@types/node`                                  |
| [`@branded-types/shim`](packages-public/shim/README.md)           | For a published library's API: a type per brand, the brand for users who opt in and plain for everyone else |
| [`@branded-types/guards`](packages-public/guards/README.md)       | Runtime guards: make a brand from a plain value (`Port(8080)`), test one or assert one                      |

A branded overload goes before the originals and replaces the one with the same parameters. Where a parameter takes a brand, a plain value no longer compiles, and every other signature stays.

## Good to know

- **Values you pass in take the brand.** `server.listen(Port(3000))`, not `server.listen(3000)`. See [Passing values in](packages-public/builtins/README.md#-passing-values-in).
- **`unknown` instead of `any`.** `JSON.parse()`, `response.json()` and a `catch`'s reason are `unknown`, as with ts-reset. See [`unknown` instead of `any`](packages-public/builtins/README.md#%EF%B8%8F-unknown-instead-of-any).
- **Arithmetic drops brands.** `performance.now() - start` is a plain `number`. Wrap it in its guard: `Milliseconds(deadline - Date.now())`.
- **Brands mark the unit, not validity.** A `Seconds` can still be `Infinity`. Where `NaN` can be typed, it is: `Date.parse("nope")` is `ValidEpochMilliseconds | NaN` until `Number.isNaN()` rules it out.
- **Stricter types can break inference.** `let p = path.resolve(x); p = "other"` stops compiling, because `p` is now an `AbsolutePath`.
- **Mocks and stubs take the brand.** `vi.spyOn(Date, "now").mockReturnValue(ValidEpochMilliseconds(0))`.
- **Update the lib copies with TypeScript.** Lib files change between TypeScript minors, so `@branded-types/lib` follows your TypeScript's minor.

[When to use it](packages-public/builtins/README.md#-when-to-use-it) says where the copies belong: apps and private monorepos, not a published library's API. A library spells its API with [`@branded-types/shim`](packages-public/shim/README.md) instead, and its users opt in to the brands with `@branded-types/builtins/augment`.

The [full list of caveats](packages-public/builtins/README.md#%EF%B8%8F-caveats) has the rest, and [Versioning](packages-public/builtins/README.md#-versioning) says what a release can change and how to depend on the packages.

## Learn more

- [Branded types in TypeScript](https://all1n.dev/posts/2026-09-25-typescript-branded-types/)
- [When to use branded types, and when not to](https://all1n.dev/posts/2026-09-25-branded-types-good-bad-use-cases/)
- [Overloading on a branded type](https://all1n.dev/posts/2026-09-25-overloading-on-a-branded-type/)
- [CONTRIBUTING.md](CONTRIBUTING.md): how the repo works, and how to add a brand

## License

[MIT](LICENSE). The lib copies are Apache-2.0, like TypeScript.

<p align="center"><sub>Made with 🏷️ for people who have mixed up seconds and milliseconds at least once.</sub></p>
