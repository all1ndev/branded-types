<div align="center">

# 📚 @branded-types/lib

### Every [`@branded-types/lib-*`](https://github.com/all1ndev/branded-types/tree/main/templates/lib-copies#readme) package in one install.

**The ES, DOM and worker brands of [`@branded-types/builtins`](https://github.com/all1ndev/branded-types/tree/main/packages-public/builtins#readme), without an alias per lib.**

[![npm](https://img.shields.io/npm/v/@branded-types/lib?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@branded-types/lib)
[![downloads](https://img.shields.io/npm/dm/@branded-types/lib?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@branded-types/lib)
[![license](https://img.shields.io/npm/l/@branded-types/lib?style=flat-square&color=blue)](#-license)

[Install](#-install) · [Caveats](#%EF%B8%8F-caveats) · [API reference](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/API.md)

</div>

---

TypeScript loads each lib's replacement from its own package (`@typescript/lib-es5`, `@typescript/lib-es2015`, …), so the ES and DOM brands take one package per lib. This package depends on all of them, each under the `@typescript/lib-*` name TypeScript looks for, so you install one package instead of an alias per lib.

> **📍 Where they land matters.** TypeScript looks for those packages only in the `node_modules` next to your `tsconfig.json`, not inside other packages. So this works only when your package manager puts the dependencies there: npm does, and pnpm does with the setting below.

## 📦 Install

At your TypeScript's major and minor, next to `@branded-types/builtins`.

**npm**

```sh
npm i -D @branded-types/builtins @branded-types/lib@7.1
```

**pnpm**: first hoist the lib packages to the top of `node_modules`, in `pnpm-workspace.yaml`:

```yaml
publicHoistPattern:
    - "@typescript/lib-*"
```

then:

```sh
pnpm add -D @branded-types/builtins @branded-types/lib@7.1
```

pnpm ignores `publicHoistPattern` when the same file sets `shamefullyHoist: false`, without an error, so leave that line out.

**Anything else**: check that `node_modules/@typescript/lib-es5` exists after installing. If it doesn't (Yarn Plug'n'Play has no `node_modules`), install each [lib package as its own alias](https://github.com/all1ndev/branded-types/tree/main/templates/lib-copies#-install) instead.

Then turn on `libReplacement`:

```json
{
	"compilerOptions": {
		"lib": ["es2024", "dom"],
		"libReplacement": true
	}
}
```

A worker's project sets `"lib": ["es2024", "webworker"]` instead, and gets the same brands for what a worker has: `performance.now()`, `crypto.randomUUID()`, `URL`, `Blob`, `self.location`.

Requires TypeScript 7.1. With Node.js, add [`@branded-types/node`](https://github.com/all1ndev/branded-types/tree/main/packages-public-generated/node#readme) as usual.

## ⚠️ Caveats

- **A lib that isn't hoisted keeps its plain types, without an error.** If your project already has a `@typescript/lib-*` package of its own at another version, the package manager can't put this package's copy at the top, and TypeScript loads yours. The same happens when pnpm ignores `publicHoistPattern` (see above). `tsc --explainFiles` shows where each lib file comes from.
- **One TypeScript minor per version.** Update this package with TypeScript, like the lib packages.
- **A patch can break your build.** Any release can brand more APIs, which can make code that compiled fail to type-check: commit your lockfile, and read the [release notes](https://github.com/all1ndev/branded-types/releases) before upgrading.

## 📄 License

[MIT](https://github.com/all1ndev/branded-types/blob/main/packages-public/builtins/LICENSE). The lib packages it installs are Apache-2.0, like TypeScript.
