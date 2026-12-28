// What the guards give TypeScript, through the package as a user imports it: each export is both
// the brand's type and its guard, the call returns the brand, is() and assert() narrow to it, and a
// guard takes only its brand's primitive. Only type-checked, never run.
import type * as B from "@branded-types/builtins";
import {
	type Guard,
	type LiteralArgument,
	type MimeRangeProblem,
	AbsoluteUrl,
	DotlessExtension,
	MimeRange,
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

// A string guard with a format a type can check refuses a bad literal at compile time, with the
// error the call would throw as the parameter's type. A plain string, one with holes, and a value
// already branded are left to the runtime check.
expectTypeOf(MimeRange("image/*")).toEqualTypeOf<B.MimeRange>();
expectTypeOf(MimeRange(text)).toEqualTypeOf<B.MimeRange>();
expectTypeOf(MimeRange(`image/${text}`)).toEqualTypeOf<B.MimeRange>();
expectTypeOf(MimeRange(MimeRange("image/png"))).toEqualTypeOf<B.MimeRange>();
expectTypeOf(["image/png"].map(MimeRange)).toEqualTypeOf<B.MimeRange[]>();
// @ts-expect-error TS2345: not lowercase
MimeRange("Image/PNG");
// @ts-expect-error TS2345: a union is refused when one of its members is
MimeRange(Math.random() < 0.5 ? "image/png" : "image/p*g");
// @ts-expect-error TS2345: a dot in a DotlessExtension
DotlessExtension("tar.gz");
expectTypeOf(MimeRange).toExtend<Guard<string, B.MimeRange>>();

// The problem types are exported for a literal check of your own, as is the parameter type.
expectTypeOf<MimeRangeProblem<"image/png">>().toBeNever();
expectTypeOf<MimeRangeProblem<string>>().toBeNever();
expectTypeOf<
	MimeRangeProblem<"image/p*g">
>().toEqualTypeOf<"not a type and a subtype in lowercase without parameters, type/* or */*, such as image/png or image/*">();
type Folder = string & { readonly folder: true };
type FolderProblem<V extends string> = V extends `/${string}` ? "starts with a slash" : never;
declare function folder<const V extends string>(value: LiteralArgument<"Folder", Folder, V, FolderProblem<V>>): Folder;
expectTypeOf(folder("uploads")).toEqualTypeOf<Folder>();
// @ts-expect-error TS2345: the parameter's type is `Expected Folder, received "/uploads": starts with a slash`
folder("/uploads");
