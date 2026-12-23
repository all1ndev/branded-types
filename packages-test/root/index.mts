// The root entry only exports types: with upstream lib files and @types/node, every API stays plain.
import path from "node:path";
import type { AbsolutePath, Json } from "@branded-types/builtins";
import * as pkg from "@branded-types/builtins";

// @ts-expect-error
path.resolve("x") satisfies AbsolutePath;
// @ts-expect-error
JSON.stringify({}) satisfies Json;
// @ts-expect-error TS2339: the brand symbol is not exported
pkg.brand;
