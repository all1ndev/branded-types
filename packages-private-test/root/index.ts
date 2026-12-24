// The root entry only exports types: with upstream lib files and @types/node, every API stays plain.
import path from "node:path";
import type { AbsolutePath, Json } from "@branded-types/builtins";
import * as pkg from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

expectTypeOf(path.resolve("x")).not.toExtend<AbsolutePath>();
expectTypeOf(JSON.stringify({})).not.toExtend<Json>();
// @ts-expect-error TS2339: the brand symbol is not exported
pkg.brand;
