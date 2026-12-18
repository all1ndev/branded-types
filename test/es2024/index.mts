// The lib copies for es2024 on their own: no DOM, no @types/node.
import type * as B from "@branded-types/builtins";

declare const raw: string;
// NaN for an invalid date.
type TimeValue = B.ValidEpochMilliseconds | B.NaN;

Date.now() satisfies B.ValidEpochMilliseconds;
Date.now() satisfies B.EpochMilliseconds & B.SafeInteger;
Date.parse(raw) satisfies TimeValue;
// @ts-expect-error NaN for an unparsable string
Date.parse(raw) satisfies B.EpochMilliseconds;
Date.UTC(2026, 0) satisfies TimeValue;
new Date().getTime() satisfies TimeValue;
new Date().valueOf() satisfies TimeValue;
const parsed = Date.parse(raw);
if (!Number.isNaN(parsed)) parsed satisfies B.EpochMilliseconds & B.SafeInteger;
else parsed satisfies B.NaN;
if (!isNaN(parsed)) parsed satisfies B.EpochMilliseconds & B.SafeInteger;
if (Number.isFinite(parsed)) parsed satisfies B.EpochMilliseconds & B.SafeInteger;
Number.NaN satisfies B.NaN;
NaN satisfies B.NaN;
declare const plain: number;
// @ts-expect-error a plain number may or may not be NaN
plain satisfies B.NaN;
if (Number.isNaN(plain)) plain satisfies B.NaN;
JSON.stringify({ a: 1 }) satisfies B.Json;
JSON.stringify({ a: 1 }, null, 2) satisfies B.Json;
JSON.stringify({ a: 1 }, ["a"]) satisfies B.Json;
encodeURIComponent(raw) satisfies B.EncodedUriComponent;
encodeURI(raw) satisfies B.EncodedUri;
decodeURIComponent(encodeURIComponent(raw)) satisfies string;
// @ts-expect-error
encodeURI(raw) satisfies B.EncodedUriComponent;
// @ts-expect-error
raw satisfies B.Json;
// @ts-expect-error TS2304: no host APIs are declared
btoa(raw);

new Date().toISOString() satisfies B.IsoUtcString;
new Date().toJSON() satisfies B.IsoUtcString | null;
// @ts-expect-error null for an invalid date
new Date().toJSON() satisfies B.IsoUtcString;
raw.normalize() satisfies B.NfcString;
raw.normalize("NFC") satisfies B.NfcString;
raw.normalize("NFD") satisfies B.NfdString;
raw.normalize("NFKC") satisfies B.NfkcString;
raw.normalize("NFKD") satisfies B.NfkdString;
// @ts-expect-error
raw.normalize("NFD") satisfies B.NfcString;

declare const value: unknown;
if (Number.isSafeInteger(value)) {
	value satisfies B.SafeInteger;
	// Brands stack: a SafeInteger is also an Integer and Finite.
	value satisfies B.Integer;
	value satisfies B.Finite;
}
if (Number.isInteger(value)) {
	value satisfies B.Integer;
	// @ts-expect-error an Integer is not necessarily safe
	value satisfies B.SafeInteger;
}
if (Number.isFinite(value)) {
	// @ts-expect-error a Finite number is not necessarily an Integer
	value satisfies B.Integer;
}

new Date().getTimezoneOffset() satisfies B.Minutes | B.NaN;
// @ts-expect-error NaN for an invalid date
new Date().getTimezoneOffset() satisfies B.Minutes;
raw.toWellFormed() satisfies B.WellFormedString;
if (raw.isWellFormed()) {
	raw satisfies B.WellFormedString;
}
// @ts-expect-error
raw satisfies B.WellFormedString;

declare const finite: B.Finite;
declare const num: number;
Math.floor(finite) satisfies B.Integer;
Math.ceil(finite) satisfies B.Integer;
Math.round(finite) satisfies B.Integer;
Math.trunc(finite) satisfies B.Integer;
// @ts-expect-error Math.floor(Infinity) is Infinity
Math.floor(num) satisfies B.Integer;
// An `any` argument fits a Finite parameter as it fits any other, so it isn't taken for one.
declare const anyNumber: any;
Math.floor(anyNumber) satisfies number;
// @ts-expect-error
Math.floor(anyNumber) satisfies B.Integer;
// @ts-expect-error
Math.sign(anyNumber) satisfies B.Integer;
// Passed as a value, the original signature applies.
[num].map(Math.round) satisfies number[];
Array.from([num], Math.trunc) satisfies number[];

declare const date: Date;
// @ts-expect-error "Invalid Date" for an invalid date
date.toUTCString() satisfies B.HttpDate;
const utc = date.toUTCString();
if (utc !== "Invalid Date") utc satisfies B.HttpDate;
const time = date.getTime();
if (Number.isSafeInteger(time)) time satisfies ReturnType<typeof Date.now>;
// @ts-expect-error NaN for an invalid date
time satisfies B.EpochMilliseconds;
date.setTime(0) satisfies TimeValue;
date.setMilliseconds(0) satisfies TimeValue;
date.setUTCMilliseconds(0) satisfies TimeValue;
date.setSeconds(0, 0) satisfies TimeValue;
date.setUTCSeconds(0) satisfies TimeValue;
date.setMinutes(0) satisfies TimeValue;
date.setUTCMinutes(0, 0, 0) satisfies TimeValue;
date.setHours(0) satisfies TimeValue;
date.setUTCHours(0, 0, 0, 0) satisfies TimeValue;
date.setDate(1) satisfies TimeValue;
date.setUTCDate(1) satisfies TimeValue;
date.setMonth(0) satisfies TimeValue;
date.setUTCMonth(0, 1) satisfies TimeValue;
date.setFullYear(2026) satisfies TimeValue;
date.setUTCFullYear(2026, 0, 1) satisfies TimeValue;
// @ts-expect-error
date.toString() satisfies B.HttpDate;

Math.clz32(num) satisfies B.SafeInteger;
Math.imul(num, num) satisfies B.SafeInteger;
declare const view: DataView;
view.getInt8(0) satisfies B.SafeInteger;
view.getInt16(0) satisfies B.SafeInteger;
view.getInt32(0, true) satisfies B.SafeInteger;
view.getUint8(0) satisfies B.SafeInteger;
view.getUint16(0, true) satisfies B.SafeInteger;
view.getUint32(0) satisfies B.SafeInteger;
// @ts-expect-error getFloat64 can return NaN
view.getFloat64(0) satisfies B.Finite;

Intl.getCanonicalLocales(raw) satisfies B.LanguageTag[];
Intl.getCanonicalLocales() satisfies B.LanguageTag[];
new Intl.Locale(raw).toString() satisfies B.LanguageTag;
// @ts-expect-error
raw satisfies B.LanguageTag;
Intl.supportedValuesOf("timeZone") satisfies B.TimeZoneId[];
new Intl.DateTimeFormat().resolvedOptions().timeZone satisfies B.TimeZoneId;
new Intl.DateTimeFormat().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.Collator().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.NumberFormat().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.NumberFormat().resolvedOptions().currency satisfies B.CurrencyCode | undefined;
new Intl.PluralRules().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.RelativeTimeFormat().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.DisplayNames(raw, { type: "region" }).resolvedOptions().locale satisfies B.LanguageTag;
new Intl.ListFormat().resolvedOptions().locale satisfies B.LanguageTag;
new Intl.Segmenter().resolvedOptions().locale satisfies B.LanguageTag;
// @ts-expect-error
new Intl.NumberFormat().resolvedOptions().numberingSystem satisfies B.LanguageTag;
Intl.DateTimeFormat.supportedLocalesOf(raw) satisfies B.LanguageTag[];
Intl.Collator.supportedLocalesOf([raw]) satisfies B.LanguageTag[];
Intl.NumberFormat.supportedLocalesOf(raw, { style: "currency" }) satisfies B.LanguageTag[];
Intl.PluralRules.supportedLocalesOf(raw) satisfies B.LanguageTag[];
// es2020's overload, which es5's copy can't declare: LocalesArgument is es2020's.
Intl.Collator.supportedLocalesOf(new Intl.Locale(raw)) satisfies B.LanguageTag[];
Intl.PluralRules.supportedLocalesOf([new Intl.Locale(raw)]) satisfies B.LanguageTag[];
Intl.supportedValuesOf("currency") satisfies B.CurrencyCode[];
// @ts-expect-error
Intl.supportedValuesOf("unit") satisfies B.CurrencyCode[];
// @ts-expect-error
Intl.supportedValuesOf("currency") satisfies B.TimeZoneId[];

declare const items: number[];
declare const readonlyItems: readonly string[];
items.indexOf(1) satisfies B.SafeInteger;
items.lastIndexOf(1, 2) satisfies B.SafeInteger;
items.findIndex((item) => item > 1) satisfies B.SafeInteger;
items.findLastIndex((item) => item > 1) satisfies B.SafeInteger;
items.push(1, 2) satisfies B.SafeInteger;
items.unshift(1) satisfies B.SafeInteger;
readonlyItems.indexOf(raw) satisfies B.SafeInteger;
readonlyItems.lastIndexOf(raw) satisfies B.SafeInteger;
readonlyItems.findIndex((item) => item === raw) satisfies B.SafeInteger;
readonlyItems.findLastIndex((item) => item === raw) satisfies B.SafeInteger;
// The typed arrays' own findIndex() and findLastIndex().
new Int8Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Int8Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint8Array(8).findIndex((item, _index, array) => item > array.length) satisfies B.SafeInteger;
new Uint8Array(8).findLastIndex((item, _index, array) => item > array.length) satisfies B.SafeInteger;
new Uint8ClampedArray(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint8ClampedArray(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Int16Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Int16Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint16Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint16Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Int32Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Int32Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint32Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Uint32Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Float32Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Float32Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new Float64Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Float64Array(8).findLastIndex((item) => item > 1) satisfies B.SafeInteger;
new BigInt64Array(8).findIndex((item) => item > 1n) satisfies B.SafeInteger;
new BigInt64Array(8).findLastIndex((item) => item > 1n) satisfies B.SafeInteger;
new BigUint64Array(8).findIndex((item, _index, array) => item > array.length) satisfies B.SafeInteger;
new BigUint64Array(8).findLastIndex((item) => item > 1n) satisfies B.SafeInteger;
new Int8Array(8).indexOf(1) satisfies B.SafeInteger;
new Int8Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Uint8ClampedArray(8).indexOf(1) satisfies B.SafeInteger;
new Uint8ClampedArray(8).lastIndexOf(1, 2) satisfies B.SafeInteger;
new Int16Array(8).indexOf(1) satisfies B.SafeInteger;
new Int16Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Uint16Array(8).indexOf(1) satisfies B.SafeInteger;
new Uint16Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Int32Array(8).indexOf(1) satisfies B.SafeInteger;
new Int32Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Uint32Array(8).indexOf(1) satisfies B.SafeInteger;
new Uint32Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Float32Array(8).indexOf(1) satisfies B.SafeInteger;
new Float32Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Float64Array(8).indexOf(1) satisfies B.SafeInteger;
new Float64Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new BigInt64Array(8).indexOf(1n) satisfies B.SafeInteger;
new BigInt64Array(8).lastIndexOf(1n) satisfies B.SafeInteger;
new BigUint64Array(8).indexOf(1n) satisfies B.SafeInteger;
new BigUint64Array(8).lastIndexOf(1n) satisfies B.SafeInteger;
// @ts-expect-error plain, so that upstream's Buffer, which overrides it, is still a Uint8Array
new Uint8Array(8).indexOf(1) satisfies B.SafeInteger;
// @ts-expect-error
new Uint8Array(8).lastIndexOf(1) satisfies B.SafeInteger;
raw.indexOf("a") satisfies B.SafeInteger;
raw.lastIndexOf("a", 1) satisfies B.SafeInteger;
raw.search(/a/) satisfies B.SafeInteger;
raw.codePointAt(0) satisfies B.SafeInteger | undefined;
// @ts-expect-error NaN past the end
raw.charCodeAt(0) satisfies B.SafeInteger;
// @ts-expect-error -1 for a missing item
items.indexOf(1) satisfies B.Uint32;

// Arrays of branded values can be searched for plain ones.
Intl.supportedValuesOf("timeZone").includes(raw) satisfies boolean;
Intl.getCanonicalLocales(raw).indexOf(raw) satisfies B.SafeInteger;
declare const integers: readonly B.Integer[];
integers.lastIndexOf(1.5) satisfies B.SafeInteger;
declare const letters: ("a" | "b")[];
// @ts-expect-error TS2769: unbranded element types stay exact
letters.includes("c");

// A branded overload replaces the original with the same parameters, so a method reflected through
// its last overload keeps the brand.
raw.search.call(raw, /x/) satisfies B.SafeInteger;
({}) as ReturnType<typeof raw.search> satisfies B.SafeInteger;

Math.sign(1 as B.Finite) satisfies B.Integer;
// @ts-expect-error NaN in, NaN out
Math.sign(0) satisfies B.Integer;
for (const index of ["a"].keys()) index satisfies B.SafeInteger;
for (const [index] of (["a"] as readonly string[]).entries()) index satisfies B.SafeInteger;
/a/.exec(raw)?.index satisfies B.SafeInteger | undefined;
raw.match(/a/)?.index satisfies B.SafeInteger | undefined;
for (const match of raw.matchAll(/a/g)) match.index satisfies B.SafeInteger;
declare const matcher: { [Symbol.match](string: string): RegExpMatchArray | null };
// @ts-expect-error a custom matcher can return anything
raw.match(matcher)?.index satisfies B.SafeInteger | undefined;
new ArrayBuffer(8).byteLength satisfies B.Bytes;
new ArrayBuffer(8, { maxByteLength: 16 }).maxByteLength satisfies B.Bytes;
new SharedArrayBuffer(8).byteLength satisfies B.Bytes;
new Uint8Array(8).byteLength satisfies B.Bytes;
new Float64Array(8).byteOffset satisfies B.Bytes;
new BigInt64Array(8).byteLength satisfies B.Bytes;
new DataView(new ArrayBuffer(8)).byteOffset satisfies B.Bytes;
declare const anyView: ArrayBufferView;
anyView.byteLength satisfies B.Bytes;
// @ts-expect-error
new Uint8Array(8).length satisfies B.Bytes;
