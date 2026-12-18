// The lib copies with upstream's @types/node, not the copy of it: a project can install either
// alone. With `skipLibCheck` off, this fails on a lib brand that upstream's declarations don't fit,
// as a branded Uint8Array#indexOf() would be for Buffer, which overrides it.
import fs from "node:fs";
import type * as B from "@branded-types/builtins";

const buffer = Buffer.from("abc");
buffer satisfies Uint8Array;
fs.writeFileSync("a", buffer);
new TextDecoder().decode(buffer) satisfies B.WellFormedString;
buffer.byteLength satisfies B.Bytes;
buffer.findIndex((byte) => byte > 1) satisfies B.SafeInteger;
// Upstream's own APIs are plain.
// @ts-expect-error
buffer.indexOf("b") satisfies B.SafeInteger;
// @ts-expect-error
fs.statSync("a").size satisfies B.Bytes;
new Blob([buffer]).size satisfies B.Bytes;
new URL("https://a").origin satisfies B.Origin | "null";
new URL("https://a").href satisfies B.AbsoluteUrl;
