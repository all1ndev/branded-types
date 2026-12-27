<div align="center">

# 🟦 @branded-types/lib-\*

### TypeScript's lib files with the brands of [`@branded-types/builtins`](https://github.com/all1ndev/branded-types/tree/main/packages-public/builtins#readme) built in.

**Drop-in replacements for `@typescript/lib-*`: same lib files, sharper types.**

[![TypeScript](https://img.shields.io/npm/v/@branded-types/lib?style=flat-square&label=TypeScript&color=3178c6&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![license](https://img.shields.io/badge/license-Apache--2.0-blue?style=flat-square)](#-license)

[Packages](#%EF%B8%8F-packages) · [Install](#-install) · [Branded APIs](#%EF%B8%8F-branded-apis) · [Caveats](#%EF%B8%8F-caveats)

</div>

---

Each package replaces one of TypeScript's `@typescript/lib-*` packages: it holds copies of the lib files where an ES, DOM or web brand lands, with the types rewritten in place. With `libReplacement` on, TypeScript loads them instead of its own files, and its own copy of every file a package doesn't hold:

```ts
Date.now(); // EpochMilliseconds
JSON.stringify({ ok: true }); // Json
new URL("https://example.com").toString(); // AbsoluteUrl, with the DOM lib or the worker lib
```

> **🔖 Versions** follow DefinitelyTyped's scheme: the major and minor are TypeScript's, and the patch goes up with each release, for a new TypeScript release or a brand change. Every lib package and `@branded-types/lib` share one version, so a release of any of them is a release of all of them. Any release, a patch included, can brand more APIs, which can make code that compiled fail to type-check: commit your lockfile, and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading. A package's description names the TypeScript release it copies.

## 🗂️ Packages

There's a package for each lib with a brand:

| ECMAScript                                                                                                                                                                                                                                                                                                                                                                           | Web                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| `@branded-types/lib-es5`, `@branded-types/lib-es2015`, `@branded-types/lib-es2016`, `@branded-types/lib-es2017`, `@branded-types/lib-es2018`, `@branded-types/lib-es2020`, `@branded-types/lib-es2021`, `@branded-types/lib-es2022`, `@branded-types/lib-es2023`, `@branded-types/lib-es2024`, `@branded-types/lib-es2025`, `@branded-types/lib-es2026`, `@branded-types/lib-esnext` | `@branded-types/lib-dom`, `@branded-types/lib-webworker` |

> **Install all of them, whatever your `lib` setting.** A `lib` loads every earlier one (`es2022` loads `es2021`, …, `es5`), and each brand is in the lib that declares its API: `Date`'s in es5, `Number.isSafeInteger`'s in es2015. TypeScript loads only the packages of the libs it uses, so the others cost nothing, and a lib whose package you leave out silently keeps its plain types.

## 📦 Install

[`@branded-types/lib`](https://github.com/all1ndev/branded-types/tree/main/packages-public-generated/lib#readme) installs them all, at your TypeScript's major and minor, next to `@branded-types/builtins`:

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1
```

<details>
<summary><b>pnpm</b></summary>

<br>

TypeScript looks for each package only at the top of the `node_modules` next to your `tsconfig.json`, where npm puts them. pnpm needs a setting for that, in `pnpm-workspace.yaml`:

```yaml
publicHoistPattern:
    - "@typescript/lib-*"
```

then:

```sh
pnpm add -D @branded-types/builtins @branded-types/lib@7.1
```

</details>

<details>
<summary><b>Yarn Plug'n'Play, or a project with its own <code>@typescript/lib-*</code></b></summary>

<br>

With a package manager that doesn't put them there, or when your project has a `@typescript/lib-*` package of its own, install each package as an npm alias instead:

```sh
npm i -D @branded-types/builtins \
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

</details>

Turn on `libReplacement`:

```json
{
	"compilerOptions": {
		"lib": ["es2024", "dom"],
		"libReplacement": true
	}
}
```

A worker's project sets `"lib": ["es2024", "webworker"]` instead, and gets the same brands for what a worker has: `performance.now()`, `crypto.randomUUID()`, `URL`, `Blob`, `self.location`.

With Node.js, add [`@branded-types/node`](https://github.com/all1ndev/branded-types/tree/main/packages-public-generated/node#readme) as usual. Requires TypeScript 7.1.

## 🏷️ Branded APIs

Everything [API.md](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md) lists for JavaScript and the DOM. Written in place, a branded overload replaces the original with the same parameters, so an overloaded method reflected through its last overload keeps the brand (`"".search.call(text, /x/)` is a `SafeInteger`), and hovers list each overload once. Properties of objects the runtime creates, such as `Blob#size` and `performance.timeOrigin`, are branded too, and so are the parameters and writable properties a brand fits: those take the brand, which [`@branded-types/guards`](https://github.com/all1ndev/branded-types/tree/main/packages-public/guards#readme) makes from a plain value.

## ⚠️ Caveats

- **One TypeScript minor per version.** Lib files change between minors, so each version names the TypeScript minor it was copied from in `engines.typescript`. Update them with TypeScript.
- **One package per lib.** TypeScript looks up one package per lib name, at the top of `node_modules`. `@branded-types/lib` only installs them there, so a lib the package manager can't put there (your project has its own `@typescript/lib-*` at another version) keeps its plain types.

## 📄 License

Apache-2.0, like TypeScript, whose lib files, license and notice each package keeps.
