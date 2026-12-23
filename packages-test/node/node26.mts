// APIs added in Node 26.
import ffi from "node:ffi";
import v8 from "node:v8";
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const lib: ffi.DynamicLibrary;
declare const pointer: B.Pointer;
expectTypeOf(lib.getSymbol("f")).toEqualTypeOf<B.Pointer>();
expectTypeOf(lib.getSymbols()["f"]).toEqualTypeOf<B.Pointer | undefined>();
expectTypeOf(lib.registerCallback(() => {})).toEqualTypeOf<B.Pointer>();
expectTypeOf(ffi.dlsym(lib, "f")).toEqualTypeOf<B.Pointer>();
expectTypeOf(ffi.getRawPointer(new ArrayBuffer(8))).toEqualTypeOf<B.Pointer>();
expectTypeOf(ffi.getCurrentEventLoop()).toEqualTypeOf<B.Pointer>();
expectTypeOf(ffi.getUint32(pointer)).toEqualTypeOf<B.Uint32>();
expectTypeOf(ffi.getInt8(pointer)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(ffi.getUint8(pointer)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(ffi.getInt16(pointer, 2)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(ffi.getUint16(pointer)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(ffi.getInt32(pointer)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(ffi.getFloat64(pointer)).not.toExtend<B.SafeInteger>();
expectTypeOf(pointer).toExtend<bigint>();
expectTypeOf(v8.startHeapProfile().stop()).toEqualTypeOf<B.Json>();
