// What the guards give TypeScript, through the package as a user imports it: each export is both
// the brand's type and its guard, the call returns the brand, is() and assert() narrow to it, and a
// guard takes only its brand's primitive. Only type-checked, never run.
import type * as B from "@branded-types/builtins";
import {
	type Guard,
	AbsoluteUrl,
	BigIntNanoseconds,
	Bytes,
	Milliseconds,
	NotANumber,
	Port,
	SafeInteger,
	UUID,
	ZeroBased,
} from "@branded-types/guards";
import { AbsolutePath, Cidr } from "@branded-types/guards/node";
import { expectTypeOf } from "expect-type";

declare const unknown: unknown;
declare const number: number;
declare const text: string;

// The call returns the brand.
expectTypeOf(Milliseconds(250)).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(Port(8080)).toEqualTypeOf<B.Port>();
expectTypeOf(NotANumber(NaN)).toEqualTypeOf<B.NaN>();
expectTypeOf(BigIntNanoseconds(1n)).toEqualTypeOf<B.BigIntNanoseconds>();
expectTypeOf(AbsoluteUrl(text)).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf(AbsolutePath(text)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(Cidr(text)).toEqualTypeOf<B.Cidr>();
expectTypeOf(UUID(text)).toEqualTypeOf<B.UUID>();

// The export's type is the brand's.
expectTypeOf<Milliseconds>().toEqualTypeOf<B.Milliseconds>();
expectTypeOf<ZeroBased>().toEqualTypeOf<B.ZeroBased>();
expectTypeOf<NotANumber>().toEqualTypeOf<B.NaN>();
expectTypeOf<AbsolutePath>().toEqualTypeOf<B.AbsolutePath>();
const delay: Milliseconds = Milliseconds(250);
expectTypeOf(delay).toEqualTypeOf<B.Milliseconds>();

// is() narrows a value of any type, and leaves the rest as it was.
if (Port.is(unknown)) expectTypeOf(unknown).toEqualTypeOf<B.Port>();
if (Port.is(number)) expectTypeOf(number).toEqualTypeOf<B.Port>();
else expectTypeOf(number).toEqualTypeOf<number>();
if (AbsoluteUrl.is(text)) expectTypeOf(text).toEqualTypeOf<B.AbsoluteUrl>();
expectTypeOf([1, 2].filter(SafeInteger.is)).toEqualTypeOf<B.SafeInteger[]>();
const mixed: (string | number)[] = [];
expectTypeOf(mixed.filter(Bytes.is)).toEqualTypeOf<B.Bytes[]>();

// assert() narrows what follows.
function narrows(value: unknown, port: number) {
	ZeroBased.assert(value);
	expectTypeOf(value).toEqualTypeOf<B.ZeroBased>();
	Port.assert(port);
	expectTypeOf(port).toEqualTypeOf<B.Port>();
}
narrows(0, 0);

// A brand that stacks keeps its tags: a ZeroBased is a SafeInteger.
expectTypeOf(ZeroBased(0)).toExtend<B.SafeInteger>();
expectTypeOf(SafeInteger(0)).not.toExtend<B.ZeroBased>();

// Brands don't mix.
expectTypeOf(Milliseconds(1)).not.toExtend<B.Seconds>();
expectTypeOf(Port(1)).not.toExtend<B.Milliseconds>();

// A guard takes only its brand's primitive.
// @ts-expect-error TS2345: a number guard doesn't take a string
Milliseconds("250");
// @ts-expect-error TS2345: a string guard doesn't take a number
AbsoluteUrl(1);
// @ts-expect-error TS2345: a bigint guard doesn't take a number
BigIntNanoseconds(1);
// @ts-expect-error TS2345: nor unknown
Port(unknown);

// The guards' type is exported for a guard of your own.
expectTypeOf(Port).toExtend<Guard<number, B.Port>>();
expectTypeOf<Guard<string, B.UUID>>().toEqualTypeOf<typeof UUID>();
