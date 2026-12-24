import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

expectTypeOf(crypto.randomUUID()).toEqualTypeOf<B.UUID>();
expectTypeOf(performance.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.mark("a").startTime).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(performance.measure("a", "b").duration).toEqualTypeOf<B.Milliseconds>();
// Node's global setTimeout still returns a Timeout object.
expectTypeOf(setTimeout(() => {}, 1)).toEqualTypeOf<NodeJS.Timeout>();
declare const delay: B.Milliseconds;
expectTypeOf(window.setTimeout(() => {}, delay)).toEqualTypeOf<B.TimerId>();

// Node's Blob and URL carry the same brands as the DOM's. (Node's Blob already differs from the DOM's
// in its stream() types upstream, so only URL is checked for assignability.)
expectTypeOf(new (await import("node:buffer")).Blob(["a"]).size).toEqualTypeOf<B.Bytes>();
const nodeUrl: URL = new (await import("node:url")).URL("https://a");
expectTypeOf(nodeUrl.origin).toEqualTypeOf<B.Origin | "null">();
expectTypeOf(nodeUrl.href).toEqualTypeOf<B.AbsoluteUrl>();
nodeUrl.href = "https://b";
expectTypeOf(location.href).toEqualTypeOf<B.AbsoluteUrl>();

// The DOM's Navigator and Node's merge, and both brand the languages.
expectTypeOf(navigator.language).toEqualTypeOf<B.LanguageTag>();
expectTypeOf(navigator.languages).toEqualTypeOf<readonly B.LanguageTag[]>();
