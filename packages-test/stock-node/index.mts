// The lib copies with upstream's @types/node, not the copy of it: a project can install either
// alone. With `skipLibCheck` off, this fails on a lib brand that upstream's declarations don't fit,
// as a branded Uint8Array#indexOf() would be for Buffer, which overrides it.
import fs from "node:fs";
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

const buffer = Buffer.from("abc");
expectTypeOf(buffer).toExtend<Uint8Array>();
fs.writeFileSync("a", buffer);
expectTypeOf(new TextDecoder().decode(buffer)).toEqualTypeOf<B.WellFormedString>();
expectTypeOf(buffer.byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(buffer.findIndex((byte) => byte > 1)).toEqualTypeOf<B.SafeInteger>();
// Upstream's own APIs are plain.
expectTypeOf(buffer.indexOf("b")).not.toExtend<B.SafeInteger>();
expectTypeOf(fs.statSync("a").size).not.toExtend<B.Bytes>();
expectTypeOf(new Blob([buffer]).size).toEqualTypeOf<B.Bytes>();
expectTypeOf(new URL("https://a").origin).toEqualTypeOf<B.Origin | "null">();
expectTypeOf(new URL("https://a").href).toEqualTypeOf<B.AbsoluteUrl>();
