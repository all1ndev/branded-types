// Works alongside @total-typescript/ts-reset: both packages' overloads apply.
import "@total-typescript/ts-reset";
import path from "node:path";
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;

expectTypeOf(JSON.parse(raw)).toEqualTypeOf<unknown>();
// @ts-expect-error TS2571: ts-reset makes JSON.parse return unknown
JSON.parse(raw).anything;
expectTypeOf(JSON.stringify({})).toEqualTypeOf<B.Json>();
expectTypeOf([1, undefined].filter(Boolean)).toEqualTypeOf<number[]>();
expectTypeOf(path.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(Date.now()).toExtend<B.EpochMilliseconds>();
