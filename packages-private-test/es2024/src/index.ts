// The lib copies for es2024 on their own: no DOM, no @types/node.
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;
// NaN for an invalid date.
type TimeValue = B.ValidEpochMilliseconds | B.NaN;

expectTypeOf(Date.now()).toEqualTypeOf<B.ValidEpochMilliseconds>();
expectTypeOf(Date.now()).toExtend<B.EpochMilliseconds & B.SafeInteger>();
expectTypeOf(Date.parse(raw)).toEqualTypeOf<TimeValue>();
// NaN for an unparsable string
expectTypeOf(Date.parse(raw)).not.toExtend<B.EpochMilliseconds>();
expectTypeOf(Date.UTC(2026, 0)).toEqualTypeOf<TimeValue>();
expectTypeOf(new Date().getTime()).toEqualTypeOf<TimeValue>();
expectTypeOf(new Date().valueOf()).toEqualTypeOf<TimeValue>();
const parsed = Date.parse(raw);
if (!Number.isNaN(parsed)) expectTypeOf(parsed).toExtend<B.EpochMilliseconds & B.SafeInteger>();
else expectTypeOf(parsed).toEqualTypeOf<B.NaN>();
if (!isNaN(parsed)) expectTypeOf(parsed).toExtend<B.EpochMilliseconds & B.SafeInteger>();
if (Number.isFinite(parsed)) expectTypeOf(parsed).toExtend<B.EpochMilliseconds & B.SafeInteger>();
expectTypeOf(Number.NaN).toEqualTypeOf<B.NaN>();
expectTypeOf(NaN).toEqualTypeOf<B.NaN>();
declare const plain: number;
// a plain number may or may not be NaN
expectTypeOf(plain).not.toExtend<B.NaN>();
if (Number.isNaN(plain)) expectTypeOf(plain).toEqualTypeOf<B.NaN>();
expectTypeOf(JSON.stringify({ a: 1 })).toEqualTypeOf<B.Json>();
expectTypeOf(JSON.stringify({ a: 1 }, null, 2)).toEqualTypeOf<B.Json>();
expectTypeOf(JSON.stringify({ a: 1 }, ["a"])).toEqualTypeOf<B.Json>();
expectTypeOf(encodeURIComponent(raw)).toEqualTypeOf<B.EncodedUriComponent>();
expectTypeOf(encodeURI(raw)).toEqualTypeOf<B.EncodedUri>();
expectTypeOf(decodeURIComponent(encodeURIComponent(raw))).toEqualTypeOf<string>();
expectTypeOf(encodeURI(raw)).not.toExtend<B.EncodedUriComponent>();
expectTypeOf(raw).not.toExtend<B.Json>();
// @ts-expect-error TS2304: no host APIs are declared
btoa(raw);

expectTypeOf(new Date().toISOString()).toEqualTypeOf<B.IsoUtcString>();
expectTypeOf(new Date().toJSON()).toEqualTypeOf<B.IsoUtcString | null>();
// null for an invalid date
expectTypeOf(new Date().toJSON()).not.toExtend<B.IsoUtcString>();
expectTypeOf(raw.normalize()).toEqualTypeOf<B.NfcString>();
expectTypeOf(raw.normalize("NFC")).toEqualTypeOf<B.NfcString>();
expectTypeOf(raw.normalize("NFD")).toEqualTypeOf<B.NfdString>();
expectTypeOf(raw.normalize("NFKC")).toEqualTypeOf<B.NfkcString>();
expectTypeOf(raw.normalize("NFKD")).toEqualTypeOf<B.NfkdString>();
expectTypeOf(raw.normalize("NFD")).not.toExtend<B.NfcString>();

declare const value: unknown;
if (Number.isSafeInteger(value)) {
	expectTypeOf(value).toEqualTypeOf<B.SafeInteger>();
	// Brands stack: a SafeInteger is also an Integer and Finite.
	expectTypeOf(value).toExtend<B.Integer>();
	expectTypeOf(value).toExtend<B.Finite>();
}
if (Number.isInteger(value)) {
	expectTypeOf(value).toEqualTypeOf<B.Integer>();
	// an Integer is not necessarily safe
	expectTypeOf(value).not.toExtend<B.SafeInteger>();
}
if (Number.isFinite(value)) {
	// a Finite number is not necessarily an Integer
	expectTypeOf(value).not.toExtend<B.Integer>();
}

expectTypeOf(new Date().getTimezoneOffset()).toEqualTypeOf<B.Minutes | B.NaN>();
// NaN for an invalid date
expectTypeOf(new Date().getTimezoneOffset()).not.toExtend<B.Minutes>();
expectTypeOf(raw.toWellFormed()).toEqualTypeOf<B.WellFormedString>();
if (raw.isWellFormed()) {
	expectTypeOf(raw).toEqualTypeOf<B.WellFormedString>();
}
expectTypeOf(raw).not.toExtend<B.WellFormedString>();

declare const finite: B.Finite;
declare const num: number;
expectTypeOf(Math.floor(finite)).toEqualTypeOf<B.Integer>();
expectTypeOf(Math.ceil(finite)).toEqualTypeOf<B.Integer>();
expectTypeOf(Math.round(finite)).toEqualTypeOf<B.Integer>();
expectTypeOf(Math.trunc(finite)).toEqualTypeOf<B.Integer>();
// Math.floor(Infinity) is Infinity
expectTypeOf(Math.floor(num)).not.toExtend<B.Integer>();
// An `any` argument fits a Finite parameter as it fits any other, so it isn't taken for one.
declare const anyNumber: any;
expectTypeOf(Math.floor(anyNumber)).toEqualTypeOf<number>();
expectTypeOf(Math.floor(anyNumber)).not.toExtend<B.Integer>();
expectTypeOf(Math.sign(anyNumber)).not.toExtend<B.Integer>();
// Passed as a value, the original signature applies.
expectTypeOf([num].map(Math.round)).toEqualTypeOf<number[]>();
expectTypeOf(Array.from([num], Math.trunc)).toEqualTypeOf<number[]>();

declare const date: Date;
// "Invalid Date" for an invalid date
expectTypeOf(date.toUTCString()).not.toExtend<B.HttpDate>();
const utc = date.toUTCString();
if (utc !== "Invalid Date") expectTypeOf(utc).toEqualTypeOf<B.HttpDate>();
const time = date.getTime();
if (Number.isSafeInteger(time)) expectTypeOf(time).toEqualTypeOf<ReturnType<typeof Date.now>>();
// NaN for an invalid date
expectTypeOf(time).not.toExtend<B.EpochMilliseconds>();
expectTypeOf(date.setTime(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setMilliseconds(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCMilliseconds(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setSeconds(0, 0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCSeconds(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setMinutes(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCMinutes(0, 0, 0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setHours(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCHours(0, 0, 0, 0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setDate(1)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCDate(1)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setMonth(0)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCMonth(0, 1)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setFullYear(2026)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.setUTCFullYear(2026, 0, 1)).toEqualTypeOf<TimeValue>();
expectTypeOf(date.toString()).not.toExtend<B.HttpDate>();

expectTypeOf(Math.clz32(num)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(Math.imul(num, num)).toEqualTypeOf<B.SafeInteger>();
declare const view: DataView;
// Offsets and lengths in bytes.
declare const at: B.Bytes;
expectTypeOf(view.getInt8(at)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(view.getInt16(at)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(view.getInt32(at, true)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(view.getUint8(at)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(view.getUint16(at, true)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(view.getUint32(at)).toEqualTypeOf<B.SafeInteger>();
// getFloat64 can return NaN
expectTypeOf(view.getFloat64(at)).not.toExtend<B.Finite>();
expectTypeOf(view.getFloat32(at, true)).toEqualTypeOf<number>();
expectTypeOf(view.getBigInt64(at)).toEqualTypeOf<bigint>();
expectTypeOf(view.getBigUint64(at, true)).toEqualTypeOf<bigint>();
view.setInt8(at, 1);
view.setInt16(at, 1, true);
view.setInt32(at, 1);
view.setUint8(at, 1);
view.setUint16(at, 1);
view.setUint32(at, 1, true);
view.setFloat32(at, 1.5);
view.setFloat64(at, 1.5, true);
view.setBigInt64(at, 1n);
view.setBigUint64(at, 1n, true);
// @ts-expect-error TS2345: takes Bytes
view.getInt8(0);
// @ts-expect-error TS2345: takes Bytes
view.setUint8(0, 1);
declare const growable: ArrayBuffer;
growable.resize(at);
expectTypeOf(growable.transfer(at)).toEqualTypeOf<ArrayBuffer>();
expectTypeOf(growable.transferToFixedLength()).toEqualTypeOf<ArrayBuffer>();
// @ts-expect-error TS2345: takes Bytes
growable.resize(1024);
declare const shared: SharedArrayBuffer;
shared.grow(at);

expectTypeOf(Intl.getCanonicalLocales(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.getCanonicalLocales()).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(new Intl.Locale(raw).toString()).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(raw).not.toExtend<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(Intl.supportedValuesOf("timeZone")).toEqualTypeOf<B.TimeZoneId[]>();
expectTypeOf(new Intl.DateTimeFormat().resolvedOptions().timeZone).toEqualTypeOf<B.TimeZoneId>();
declare const zone: B.TimeZoneId;
new Intl.DateTimeFormat("en", { timeZone: zone });
new Date().toLocaleString("en", { timeZone: zone });
// @ts-expect-error TS2769: takes a TimeZoneId
new Intl.DateTimeFormat("en", { timeZone: raw });
expectTypeOf(
	new Intl.DateTimeFormat().resolvedOptions().locale,
).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new Intl.Collator().resolvedOptions().locale).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new Intl.NumberFormat().resolvedOptions().locale).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new Intl.NumberFormat().resolvedOptions().currency).toEqualTypeOf<B.CurrencyCode | undefined>();
expectTypeOf(new Intl.PluralRules().resolvedOptions().locale).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(
	new Intl.RelativeTimeFormat().resolvedOptions().locale,
).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(
	new Intl.DisplayNames(raw, { type: "region" }).resolvedOptions().locale,
).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new Intl.ListFormat().resolvedOptions().locale).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new Intl.Segmenter().resolvedOptions().locale).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(
	new Intl.NumberFormat().resolvedOptions().numberingSystem,
).not.toExtend<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(Intl.DateTimeFormat.supportedLocalesOf(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.Collator.supportedLocalesOf([raw])).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.NumberFormat.supportedLocalesOf(raw, { style: "currency" })).toEqualTypeOf<
	B.UnicodeCanonicalizedLocaleIdentifier[]
>();
expectTypeOf(Intl.PluralRules.supportedLocalesOf(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.RelativeTimeFormat.supportedLocalesOf(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.DisplayNames.supportedLocalesOf()).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.ListFormat.supportedLocalesOf([raw])).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
expectTypeOf(Intl.Segmenter.supportedLocalesOf(raw)).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();
// es2020's overload, which es5's copy can't declare: LocalesArgument is es2020's.
expectTypeOf(Intl.Collator.supportedLocalesOf(new Intl.Locale(raw))).toEqualTypeOf<
	B.UnicodeCanonicalizedLocaleIdentifier[]
>();
expectTypeOf(Intl.PluralRules.supportedLocalesOf([new Intl.Locale(raw)])).toEqualTypeOf<
	B.UnicodeCanonicalizedLocaleIdentifier[]
>();
expectTypeOf(Intl.supportedValuesOf("currency")).toEqualTypeOf<B.CurrencyCode[]>();
expectTypeOf(Intl.supportedValuesOf("unit")).not.toExtend<B.CurrencyCode[]>();
expectTypeOf(Intl.supportedValuesOf("currency")).not.toExtend<B.TimeZoneId[]>();

declare const items: number[];
declare const readonlyItems: readonly string[];
expectTypeOf(items.indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(items.lastIndexOf(1, 2)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(items.findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(items.findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(items.push(1, 2)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(items.unshift(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(readonlyItems.indexOf(raw)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(readonlyItems.lastIndexOf(raw)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(readonlyItems.findIndex((item) => item === raw)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(readonlyItems.findLastIndex((item) => item === raw)).toEqualTypeOf<B.SafeInteger>();
// The typed arrays' own findIndex() and findLastIndex().
expectTypeOf(new Int8Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int8Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint8Array(8).findIndex((item, _index, array) => item > array.length)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(
	new Uint8Array(8).findLastIndex((item, _index, array) => item > array.length),
).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint8ClampedArray(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint8ClampedArray(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int16Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int16Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint16Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint16Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int32Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int32Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint32Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint32Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float32Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float32Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float64Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float64Array(8).findLastIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigInt64Array(8).findIndex((item) => item > 1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigInt64Array(8).findLastIndex((item) => item > 1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(
	new BigUint64Array(8).findIndex((item, _index, array) => item > array.length),
).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigUint64Array(8).findLastIndex((item) => item > 1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int8Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int8Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint8ClampedArray(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint8ClampedArray(8).lastIndexOf(1, 2)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int16Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int16Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint16Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint16Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int32Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Int32Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint32Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Uint32Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float32Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float32Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float64Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float64Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigInt64Array(8).indexOf(1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigInt64Array(8).lastIndexOf(1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigUint64Array(8).indexOf(1n)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new BigUint64Array(8).lastIndexOf(1n)).toEqualTypeOf<B.SafeInteger>();
// plain, so that upstream's Buffer, which overrides it, is still a Uint8Array
expectTypeOf(new Uint8Array(8).indexOf(1)).not.toExtend<B.SafeInteger>();
expectTypeOf(new Uint8Array(8).lastIndexOf(1)).not.toExtend<B.SafeInteger>();
expectTypeOf(raw.indexOf("a")).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(raw.lastIndexOf("a", 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(raw.search(/a/)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(raw.codePointAt(0)).toEqualTypeOf<B.SafeInteger | undefined>();
// NaN past the end
expectTypeOf(raw.charCodeAt(0)).not.toExtend<B.SafeInteger>();
// -1 for a missing item
expectTypeOf(items.indexOf(1)).not.toExtend<B.Uint32>();

// Arrays of branded values can be searched for plain ones.
expectTypeOf(Intl.supportedValuesOf("timeZone").includes(raw)).toEqualTypeOf<boolean>();
expectTypeOf(Intl.getCanonicalLocales(raw).indexOf(raw)).toEqualTypeOf<B.SafeInteger>();
declare const integers: readonly B.Integer[];
expectTypeOf(integers.lastIndexOf(1.5)).toEqualTypeOf<B.SafeInteger>();
declare const letters: ("a" | "b")[];
// @ts-expect-error TS2769: unbranded element types stay exact
letters.includes("c");

// A branded overload replaces the original with the same parameters, so a method reflected through
// its last overload keeps the brand.
expectTypeOf(raw.search.call(raw, /x/)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf({} as ReturnType<typeof raw.search>).toEqualTypeOf<B.SafeInteger>();

expectTypeOf(Math.sign(1 as B.Finite)).toEqualTypeOf<B.Integer>();
// NaN in, NaN out
expectTypeOf(Math.sign(0)).not.toExtend<B.Integer>();
for (const index of ["a"].keys()) expectTypeOf(index).toEqualTypeOf<B.SafeInteger>();
for (const [index] of (["a"] as readonly string[]).entries()) expectTypeOf(index).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(/a/.exec(raw)?.index).toEqualTypeOf<B.ZeroBased | undefined>();
expectTypeOf(raw.match(/a/)?.index).toEqualTypeOf<B.ZeroBased | undefined>();
for (const match of raw.matchAll(/a/g)) expectTypeOf(match.index).toEqualTypeOf<B.ZeroBased>();
declare const matcher: { [Symbol.match](string: string): RegExpMatchArray | null };
// a custom matcher can return anything
expectTypeOf(raw.match(matcher)?.index).not.toExtend<B.SafeInteger | undefined>();
expectTypeOf(new ArrayBuffer(8).byteLength).toEqualTypeOf<B.Bytes>();
const sticky = /a/y;
expectTypeOf(sticky.lastIndex).toEqualTypeOf<B.ZeroBased>();
sticky.lastIndex = sticky.lastIndex;
// @ts-expect-error TS2322: assigning a writable branded property takes the brand
sticky.lastIndex = -1;
declare const execArray: RegExpExecArray;
expectTypeOf(execArray.index).toEqualTypeOf<B.ZeroBased>();
for (const segment of new Intl.Segmenter().segment(raw)) expectTypeOf(segment.index).toEqualTypeOf<B.ZeroBased>();
expectTypeOf(new Intl.Locale(raw).language).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(new ArrayBuffer(8, { maxByteLength: 16 }).maxByteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new SharedArrayBuffer(8).byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new Uint8Array(8).byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new Float64Array(8).byteOffset).toEqualTypeOf<B.Bytes>();
expectTypeOf(new BigInt64Array(8).byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new DataView(new ArrayBuffer(8)).byteOffset).toEqualTypeOf<B.Bytes>();
declare const anyView: ArrayBufferView;
expectTypeOf(anyView.byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new Uint8Array(8).length).not.toExtend<B.Bytes>();

declare const waitTimeout: B.Milliseconds;
const cells = new Int32Array(new SharedArrayBuffer(16));
expectTypeOf(Atomics.wait(cells, 0, 0, waitTimeout)).toEqualTypeOf<"ok" | "not-equal" | "timed-out">();
Atomics.wait(new BigInt64Array(new SharedArrayBuffer(16)), 0, 0n, waitTimeout);
Atomics.waitAsync(cells, 0, 0, waitTimeout);
Atomics.waitAsync(new BigInt64Array(new SharedArrayBuffer(16)), 0, 0n);
// @ts-expect-error TS2769: takes Milliseconds
Atomics.wait(cells, 0, 0, 100);

// `unknown` where upstream says `any`, as @total-typescript/ts-reset does.
declare const text: string;
expectTypeOf(JSON.parse(text)).toEqualTypeOf<unknown>();
// @ts-expect-error TS2571: JSON.parse returns unknown
JSON.parse(text).anything;
declare const oneOrMany: string | string[];
if (Array.isArray(oneOrMany)) expectTypeOf(oneOrMany).toEqualTypeOf<string[]>();
declare const anything: unknown;
if (Array.isArray(anything)) expectTypeOf(anything).toEqualTypeOf<unknown[]>();
expectTypeOf(new Map()).toEqualTypeOf<Map<unknown, unknown>>();
expectTypeOf(new Map<string, number>()).toEqualTypeOf<Map<string, number>>();
expectTypeOf(new Map([["a", 1]])).toEqualTypeOf<Map<string, number>>();
declare const pending: Promise<number>;
pending.catch((reason) => expectTypeOf(reason).toEqualTypeOf<unknown>());
pending.then(undefined, (reason) => expectTypeOf(reason).toEqualTypeOf<unknown>());
// Upstream's overloads stay, so a handler that names the reason's type still compiles.
pending.catch((error: Error) => error.message);
expectTypeOf([1, undefined, null].filter(Boolean)).toEqualTypeOf<number[]>();
declare const words: readonly (string | false)[];
expectTypeOf(words.filter(Boolean)).toEqualTypeOf<string[]>();
expectTypeOf([1, 2].filter((n) => n > 1)).toEqualTypeOf<number[]>();
expectTypeOf(eval(text)).toEqualTypeOf<unknown>();
declare const fn: Function;
expectTypeOf(fn.apply(undefined, [])).toEqualTypeOf<unknown>();
expectTypeOf(fn.call(undefined)).toEqualTypeOf<unknown>();
expectTypeOf(fn.bind(undefined)).toEqualTypeOf<unknown>();
expectTypeOf(fn.prototype).toEqualTypeOf<unknown>();
expectTypeOf(fn.arguments).toEqualTypeOf<unknown>();
// A typed function's call() still gives its result: CallableFunction's overloads come first.
expectTypeOf(((n: number) => n).call(undefined, 1)).toEqualTypeOf<number>();
expectTypeOf(Reflect.apply(fn, undefined, [])).toEqualTypeOf<unknown>();
expectTypeOf(Reflect.apply((n: number) => n, undefined, [1])).toEqualTypeOf<number>();
expectTypeOf(Reflect.construct(fn, [])).toEqualTypeOf<unknown>();
declare const point: { x: number };
expectTypeOf(Reflect.get(point, "x")).toEqualTypeOf<number>();
expectTypeOf(Reflect.get(point, "y")).toEqualTypeOf<unknown>();
expectTypeOf(Reflect.getOwnPropertyDescriptor(point, "y")).toEqualTypeOf<
	TypedPropertyDescriptor<unknown> | undefined
>();
expectTypeOf(Object.create(null)).toEqualTypeOf<unknown>();
expectTypeOf(Object.getPrototypeOf(point)).toEqualTypeOf<unknown>();
expectTypeOf(Object.setPrototypeOf(point, null)).toEqualTypeOf<unknown>();
// The generic overloads still come first; only the fallback gives unknown.
expectTypeOf(Object.assign(point, { y: 1 })).toEqualTypeOf<{ x: number } & { y: number }>();
declare const sources: object[];
expectTypeOf(Object.assign(point, ...sources)).toEqualTypeOf<unknown>();
// A type literal has an implicit index signature, which the generic overload reads; an interface doesn't.
interface Shape {
	a: number;
	b: string;
}
declare const shape: Shape;
expectTypeOf(Object.values(shape)).toEqualTypeOf<unknown[]>();
expectTypeOf(Object.entries(shape)).toEqualTypeOf<[string, unknown][]>();
expectTypeOf(Object.values({ a: 1, b: "" })).toEqualTypeOf<(string | number)[]>();
declare const aggregate: AggregateError;
expectTypeOf(aggregate.errors).toEqualTypeOf<unknown[]>();
declare const settled: PromiseRejectedResult;
expectTypeOf(settled.reason).toEqualTypeOf<unknown>();
declare const handler: Required<ProxyHandler<object>>;
expectTypeOf(handler.get({}, "key", undefined)).toEqualTypeOf<unknown>();
expectTypeOf(handler.apply({}, undefined, [])).toEqualTypeOf<unknown>();
expectTypeOf(Array.prototype).toEqualTypeOf<unknown[]>();
expectTypeOf(Map.prototype).toEqualTypeOf<Map<unknown, unknown>>();
expectTypeOf(Set.prototype).toEqualTypeOf<Set<unknown>>();
expectTypeOf(WeakMap.prototype).toEqualTypeOf<WeakMap<WeakKey, unknown>>();
expectTypeOf(Promise.prototype).toEqualTypeOf<Promise<unknown>>();
expectTypeOf(WeakRef.prototype).toEqualTypeOf<WeakRef<WeakKey>>();
expectTypeOf(FinalizationRegistry.prototype).toEqualTypeOf<FinalizationRegistry<unknown>>();
expectTypeOf(new Array(3)).toEqualTypeOf<unknown[]>();
expectTypeOf(Array(3)).toEqualTypeOf<unknown[]>();
expectTypeOf(new Array<number>(3)).toEqualTypeOf<number[]>();
expectTypeOf(new Array(1, 2)).toEqualTypeOf<number[]>();
expectTypeOf(Object(1)).toEqualTypeOf<unknown>();
expectTypeOf(Object()).toEqualTypeOf<unknown>();
