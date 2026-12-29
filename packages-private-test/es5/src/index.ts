// The lowest lib: only the es5 copy loads, and it must not need a type from a later lib.
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;
expectTypeOf(Date.now()).toEqualTypeOf<B.ValidEpochMilliseconds>();
expectTypeOf(Date.parse(raw)).toEqualTypeOf<B.ValidEpochMilliseconds | B.NaN>();
expectTypeOf(new Date().toISOString()).toEqualTypeOf<B.IsoUtcString>();
expectTypeOf(JSON.stringify(raw)).toEqualTypeOf<B.Json>();
expectTypeOf(encodeURIComponent(raw)).toEqualTypeOf<B.EncodedUriComponent>();
expectTypeOf(NaN).toEqualTypeOf<B.NaN>();
expectTypeOf(Intl.Collator.supportedLocalesOf(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.DateTimeFormat.supportedLocalesOf([raw])).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
// @ts-expect-error TS2550: no es2015 copy, so Number.isNaN isn't declared
Number.isNaN(raw);
