<div align="center">

# 🛡️ @branded-types/guards

### Make a brand from a plain value, without `as`.

**`Milliseconds(250)`, `Port.is(value)`, `AbsoluteUrl.assert(input)`.**<br>
One guard per brand of [`@branded-types/builtins`](https://github.com/all1ndev/branded-types/tree/main/packages-public/builtins#readme), under the brand's own name.

[![npm](https://img.shields.io/npm/v/@branded-types/guards?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@branded-types/guards)
[![license](https://img.shields.io/npm/l/@branded-types/guards?style=flat-square&color=blue)](https://github.com/all1ndev/branded-types/blob/main/packages-public/guards/LICENSE)

</div>

---

## ✨ Why

With the copies installed, built-in APIs return brands, and the ones that take a duration, a port or an index take the brand too. A value from outside (a literal, a config file, user input) is a plain `number` or `string` until something checks it. A guard is that check: it returns the value as the brand when the value fits, and throws a `TypeError` when it doesn't.

```ts
import { AbsoluteUrl, Port } from "@branded-types/guards";

Port(8080); // Port

function open(input: string, port: number) {
	if (Port.is(port)) {
		port; // Port
	}
	AbsoluteUrl.assert(input);
	input; // AbsoluteUrl
}
```

## 📦 Install

```sh
npm i @branded-types/guards
```

It depends on `@branded-types/builtins` for the brand types, and has no other dependency. A bundler keeps only the guards you import.

## 📚 Usage

Each export is both a brand's type and its guard:

| Call                  | Does                                                          |
| --------------------- | ------------------------------------------------------------- |
| `Brand(value)`        | returns the value as the brand, or throws a `TypeError`       |
| `Brand.is(value)`     | whether the value is the brand, narrowing it when it is       |
| `Brand.assert(value)` | throws a `TypeError` unless the value is the brand, narrowing |

`is` and `assert` take any value and check its `typeof` first, so they work on parsed JSON as well. An error names the brand and the value it received, a string quoted, and says what's wrong with it: `Expected Port, received 70000: not a safe integer from 0 to 65535`, `Expected Port, received "8080": not a number`. A unit says nothing more than its name: `Expected Milliseconds, received NaN`. The error is a `BrandError`, a `TypeError` that carries the brand, the value and the reason as properties too, for code that acts on it, such as a form showing the reason next to its field:

```ts
import { BrandError, Port } from "@branded-types/guards";

try {
	Port(70000);
} catch (error) {
	if (error instanceof BrandError) {
		error.brand; // "Port"
		error.value; // 70000
		error.reason; // "not a safe integer from 0 to 65535", or "" when the brand's name says it all
	}
}
```

The brands that need Node.js to check are in `@branded-types/guards/node`: `AbsolutePath` (the platform's path rules), `IPv4`, `IPv6` and `Cidr` (`node:net`'s parser). The guard of the `NaN` brand is `NotANumber`, so that importing it doesn't shadow the global.

## 🧷 Literals checked while they're types

The guards of `MimeType`, `MimeEssence`, `MimeRange`, `DottedExtension` and `DotlessExtension` also check a string literal at compile time: a literal the guard would refuse is a type error, and the parameter's type is the error the call would throw.

```ts
import { MimeRange } from "@branded-types/guards";

MimeRange("image/*"); // MimeRange
MimeRange("Image/PNG"); // ❌ Expected MimeRange, received "Image/PNG": not a type and a subtype in lowercase …
```

A plain `string`, a template literal with holes (`` `image/${subtype}` ``) and a value already branded are checked when the call runs, as before. Their type is a `LiteralGuard`, which still fits where a `Guard<string, T>` goes.

For a literal check of your own, the reasons are exported as types (`MimeRangeProblem<V>` and one per guard above: the reason as a string literal, or `never`), and so is the parameter type, `LiteralArgument`:

```ts
import type { LiteralArgument } from "@branded-types/guards";

type Folder = string & { readonly folder: true };
type FolderProblem<V extends string> = V extends `/${string}` ? "starts with a slash" : never;
declare function folder<const V extends string>(value: LiteralArgument<"Folder", Folder, V, FolderProblem<V>>): Folder;

folder("uploads");
folder("/uploads"); // ❌ Expected Folder, received "/uploads": starts with a slash
```

## 🔍 What a guard checks

What a value can show, and nothing more:

- **A format or a range** is checked in full: `Port` is an integer from 0 to 65535, `Origin` is what `new URL(value).origin` gives back, `UnicodeCanonicalizedLocaleIdentifier` is what `Intl.getCanonicalLocales()` gives back for it, `UUID` is lowercase hex in 8-4-4-4-12.
- **A unit** is checked only for being a number: nothing in `250` says milliseconds, so `Milliseconds(250)` is your statement that it is.
- **An id the runtime hands out** (`Pid`, `FileDescriptor`, `TimerId`) is checked for its range: `Pid(1234)` doesn't ask the system whether that process exists.

The repo's tests run every guard on the values the branded APIs return, so a guard never rejects what the runtime gives.

## 🏷️ Your own brands

A route's name, a file's hash, a role's id: brand your own values the way the built-in ones are, with `Brand` from `@branded-types/builtins` for the type and `guard()` for its guard:

```ts
import type { Brand } from "@branded-types/builtins";
import { guard } from "@branded-types/guards";

export type RouteName = Brand<string, "RouteName">;
export const RouteName = guard<string, RouteName>(
	"RouteName",
	"string",
	(value) => /^[a-z][a-z0-9-]*$/.test(value) || "not lowercase letters, digits and dashes, such as public-images",
);

RouteName("public-images"); // RouteName
RouteName("Images"); // BrandError: Expected RouteName, received "Images": not lowercase letters, digits and dashes, such as public-images
```

`guard(name, type, test)` takes the brand's name for its errors, the `typeof` of its values, and a test of a value of that type. The test returns `true` for a brand, and otherwise `false` or a string that says what's wrong, which the error adds after the value. A test can work out the string from the value, as `Origin` does with `its origin is "https://example.com"`. Name both type arguments, the plain type and the brand: without them, the test's value is `string | number | bigint` and the guard returns no brand, so neither compiles where a brand goes. The test is the only thing that makes a value the brand, so check what a value can show, as the guards here do. A test that accepts every value, `() => true`, fits a unit only, where the brand is your statement.

The guard is where a brand gets made, so a lint rule can ban casts and hand-written type predicates everywhere else.

## 📤 In a published library

A library can call guards in its own code, like an app. What changes is its boundary:

- **`@branded-types/guards` goes in `dependencies`**, since a guard is code that runs. Your users don't need the copies or `@branded-types/builtins` for it.
- **Write your exported types with [`@branded-types/shim`](https://github.com/all1ndev/branded-types/tree/main/packages-public/shim#readme)'s.** A guard returns the brand of `@branded-types/builtins`, so an export whose type is inferred from a guard puts that brand in your declaration files, and a parameter typed with it makes your users without the copies cast. Shim's type is the brand for users who opt in and the plain type for everyone else, and a guard's result fits it either way:

```ts
import { Milliseconds } from "@branded-types/guards";
import type * as Public from "@branded-types/shim";

export const FORMAT_WAIT_MS: Public.Milliseconds = Milliseconds(60_000);

export function waitFor(ms: Public.Milliseconds) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
```

Watch the names: a guard's own type, `import { Milliseconds } from "@branded-types/guards"` used as `: Milliseconds`, is the brand of `@branded-types/builtins`, not shim's type of the same name. `isolatedDeclarations` makes you write every exported type out, but it takes either one. To catch it, check what you publish, in CI or before each publish:

```json
{
	"scripts": {
		"prepublishOnly": "! grep -rlE '@branded-types/(builtins|guards)' dist --include='*.d.ts'"
	}
}
```
