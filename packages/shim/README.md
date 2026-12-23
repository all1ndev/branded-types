# @branded-types/shim

**Brands in a published library's API, for the users who opt in.**

[![npm](https://img.shields.io/npm/v/@branded-types/shim)](https://www.npmjs.com/package/@branded-types/shim)
[![license](https://img.shields.io/npm/l/@branded-types/shim)](LICENSE)

A library that takes an [`@branded-types/builtins`](../builtins/README.md) brand as a parameter, `load(file: AbsolutePath)`, makes every user without the copies write `as AbsolutePath` to call it. This package has a type for every brand that is the brand in a program that opts in, and the plain type everywhere else. A library spells its API with these types, and each user decides what it takes:

| The user's project                                     | `load(file: AbsolutePath)` takes | `load("posts")` |
| ------------------------------------------------------ | -------------------------------- | --------------- |
| Without the copies, or with them but without opting in | `string`                         | ✅              |
| With the copies and `@branded-types/builtins/augment`  | `AbsolutePath`                   | ❌              |

It ships no runtime code, depends on nothing, and has no TypeScript peer, so it doesn't change what a library's users install.

## For library authors

Install it as a dependency, since your published declaration files import it:

```sh
npm i @branded-types/shim
```

Spell your exported types with it:

```ts
import path from "node:path";
import type { AbsolutePath } from "@branded-types/shim";

export function load(file: AbsolutePath) {
	return path.dirname(file);
}
```

Build with the copies and the registration (see [Setup](#setup)), so that inside your library each of these types is the brand, and `path.resolve()` gives one.

- **Write the exported types out.** A type inferred from a built-in, such as a function's result that comes from `path.resolve()`, is the brand of `@branded-types/builtins`, and your declaration files import that package. Annotate it with this package's type instead. To check, nothing should print here: `grep -rl "@branded-types/builtins" dist`.
- **Keep `@branded-types/builtins` and the copies in `devDependencies`.** Your users don't need them.
- **Turning a parameter into one of these types doesn't break anyone**: it stays the plain type for every user who hasn't opted in. A user who has gets the brand, which they asked for.

## For users

Nothing changes until you opt in. To get the brands of the libraries that use this package, install the copies (see [`@branded-types/builtins`](../builtins/README.md#install)) and load the registration, next to what you already list in `types`:

```json
{
	"compilerOptions": {
		"types": ["node", "@branded-types/builtins/augment"],
		"libReplacement": true
	}
}
```

A `types` list stops TypeScript loading every `@types/*` package by itself, so list the ones you use. Or reference it from any `.d.ts` file of your project, which leaves `types` alone:

```ts
/// <reference types="@branded-types/builtins/augment" />
import path from "node:path";
import type { AbsolutePath } from "@branded-types/shim";

declare function load(file: AbsolutePath): void; // a library's, from its declaration files

load(path.resolve("posts/a.md")); // ✅
load("posts/a.md"); // ❌ string is not an AbsolutePath
```

The registration only registers a brand that something your project loads returns. Each file of the copies lists the brands its APIs return, so:

- With only the `@types/node` copy, `EpochMilliseconds` is registered, since `fs.Stats#mtimeMs` returns one, and `IsoUtcString` isn't, since only the lib copy's `Date#toISOString()` does.
- With `"lib": ["es2020"]`, the brands of later lib files stay plain, and in a worker's project, those of the DOM's own APIs.
- Without the copies, it registers nothing, and every type here stays plain.

So you're never asked for a brand that your built-ins can't give you.

## Setup

A library's own build, or a user who opts in:

1. Install `@branded-types/builtins` and the copies, as its [Install](../builtins/README.md#install) says.
2. Turn on `libReplacement`, and load `@branded-types/builtins/augment` as above.

## How it works

A global interface merges across a program, without an import, so this package and the registration never depend on each other. In three files:

```typescript
// @branded-types/shim
declare global {
	interface BrandedTypesRegistry {}
}
type Resolve<K extends string, Plain> = BrandedTypesRegistry extends { [P in K]: infer T } ? T : Plain;
export type AbsolutePath = Resolve<"AbsolutePath", string>;

// A file of the @types/node copy
interface BrandedTypesReturned {
	AbsolutePath: true;
}

// @branded-types/builtins/augment
interface BrandedTypesRegistry {
	AbsolutePath: BrandedTypesReturned extends { AbsolutePath: true } ? AbsolutePath : string;
}
```

## Compatibility

- One version of `@branded-types/builtins` per program, as for the copies: two versions' registrations conflict. This package can be installed more than once, at any versions, since what it declares is global and the same in each.
- A brand that a newer version of this package has, and your `@branded-types/builtins` doesn't, stays plain, as does one that your `@branded-types/builtins` renamed.
- Its version's major and minor are those of the `@branded-types/builtins` whose brands it lists, and its patch counts its releases in that minor.

## License

[MIT](LICENSE)
