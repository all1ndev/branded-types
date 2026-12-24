<div align="center">

# 🟩 @branded-types/node

### `@types/node` with the brands of [`@branded-types/builtins`](https://github.com/all1ndev/branded-types/tree/main/packages-public/builtins#readme) built in.

**A drop-in copy of `@types/node`: same API, same overloads, sharper types.**

[![npm](https://img.shields.io/npm/v/@branded-types/node?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@branded-types/node)
[![downloads](https://img.shields.io/npm/dm/@branded-types/node?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@branded-types/node)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1%2B-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![license](https://img.shields.io/npm/l/@branded-types/node?style=flat-square&color=blue)](#-license)

[Install](#-install) · [Branded APIs](#%EF%B8%8F-branded-functions-and-methods) · [Caveats](#%EF%B8%8F-caveats) · [API reference](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md#nodejs-branded-typesnode)

</div>

---

This package is a copy of `@types/node` with every Node brand written in place, on functions, methods and properties:

```ts
import fs from "node:fs";
import path from "node:path";

path.resolve("a.txt"); // AbsolutePath
fs.statSync("a.txt").size; // Bytes, on the Stats type itself
import.meta.dirname; // AbsolutePath
performance.timeOrigin; // EpochMilliseconds
```

> **🔖 Versions** follow DefinitelyTyped's scheme: the major and minor are `@types/node`'s, and the patch goes up with each release, for a new `@types/node` release or a brand change. Any release, a patch included, can brand more APIs, which can make code that compiled fail to type-check: commit your lockfile, and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading. The description names the `@types/node` release it copies.

## 📦 Install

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

`"types": ["node"]` now loads this copy. For the ES and DOM brands, install the [lib copies](https://github.com/all1ndev/branded-types/tree/main/templates/lib-copies#readme) too and turn on `libReplacement`:

```json
{
	"compilerOptions": {
		"lib": ["es2024"],
		"types": ["node"],
		"libReplacement": true
	}
}
```

Requires TypeScript 7.1 or later. The package's major is `@types/node`'s, so `@26` types Node.js 26.

## 🏷️ Branded functions and methods

Everything [API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md#nodejs-branded-typesnode) lists for Node.js. Written in place, a branded overload replaces the original with the same parameters instead of being added next to it.

## 🧷 Branded properties

Read-only properties of objects Node.js creates are branded on the types themselves:

| Property              | Type               |
| --------------------- | ------------------ |
| `fs.Stats#size`       | `Bytes`            |
| `process.pid`         | `Pid`              |
| `import.meta.dirname` | `AbsolutePath`     |
| `URL#origin`          | `Origin \| "null"` |

[API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md#nodejs-branded-typesnode) lists every one, by module. `BigIntStats` brands only its nanosecond timestamps, as `EpochNanoseconds`, and `BigIntStatsFs` stays unbranded.

## ⚠️ Caveats

- **Code that builds these objects needs branded values.** A hand-made `Stats`, such as memfs's or a test fake, no longer type-checks with a plain `number` for `size`. Cast the values, or build the object from a real one.
- **One copy per program.** A dependency that pins another `@types/node` major gets its own nested copy, and two copies in one program clash. The override above forces one.
- **No TypeScript 5.x support.** Upstream's `ts5.6` and `ts5.7` folders are left out.

## 📄 License

MIT, like `@types/node`, whose license this package keeps.
