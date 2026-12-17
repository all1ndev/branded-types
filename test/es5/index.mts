// The lowest lib: only the es5 copy loads, and it must not need a type from a later lib.
import type * as B from "@branded-types/builtins";

declare const raw: string;
Date.now() satisfies B.ValidEpochMilliseconds;
Date.parse(raw) satisfies B.ValidEpochMilliseconds | B.NaN;
new Date().toISOString() satisfies B.IsoUtcString;
JSON.stringify(raw) satisfies B.Json;
encodeURIComponent(raw) satisfies B.EncodedUriComponent;
NaN satisfies B.NaN;
Intl.Collator.supportedLocalesOf(raw) satisfies B.LanguageTag[];
Intl.DateTimeFormat.supportedLocalesOf([raw]) satisfies B.LanguageTag[];
// @ts-expect-error TS2550: no es2015 copy, so Number.isNaN isn't declared
Number.isNaN(raw);
