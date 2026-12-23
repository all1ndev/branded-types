// Both import names see the brands, whichever one @types/node declares the module under.
import fs1 from "fs";
import fs2 from "node:fs";
import fsp1 from "fs/promises";
import fsp2 from "node:fs/promises";
import os1 from "os";
import os2 from "node:os";
import path1 from "path";
import path2 from "node:path";
import { randomUUID as uuid1 } from "crypto";
import { randomUUID as uuid2 } from "node:crypto";
import type * as B from "@branded-types/builtins";

declare const raw: string;

expectTypeOf(fs1.realpathSync(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs2.realpathSync(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(fs1.realpathSync(raw, "buffer")).toExtend<Buffer>();
expectTypeOf(fs2.realpathSync(raw, "buffer")).toExtend<Buffer>();
expectTypeOf(fs1.statSync(raw).size).toEqualTypeOf<B.Bytes>();
expectTypeOf(fs2.statSync(raw).size).toEqualTypeOf<B.Bytes>();
(async () => {
	expectTypeOf(await fsp1.realpath(raw)).toEqualTypeOf<B.AbsolutePath>();
	expectTypeOf(await fsp2.realpath(raw)).toEqualTypeOf<B.AbsolutePath>();
})();
expectTypeOf(os1.homedir()).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(os2.homedir()).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path1.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(path2.resolve(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(uuid1()).toEqualTypeOf<B.UUID>();
expectTypeOf(uuid2()).toEqualTypeOf<B.UUID>();

import { fileURLToPath as f1 } from "url";
import { fileURLToPath as f2 } from "node:url";
import { findPackageJSON as m1 } from "module";
import { findPackageJSON as m2 } from "node:module";
import { performance as p1 } from "perf_hooks";
import { performance as p2 } from "node:perf_hooks";
import { isIPv4 as n1 } from "net";
import { isIPv4 as n2 } from "node:net";
import { resolve4 as d1 } from "dns/promises";
import { resolve4 as d2 } from "node:dns/promises";
import { executionAsyncId as a1 } from "async_hooks";
import { executionAsyncId as a2 } from "node:async_hooks";
import dgram1 from "dgram";
import dgram2 from "node:dgram";
import { expectTypeOf } from "expect-type";

expectTypeOf(f1(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(f2(raw)).toEqualTypeOf<B.AbsolutePath>();
expectTypeOf(m1(raw)).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(m2(raw)).toEqualTypeOf<B.AbsolutePath | undefined>();
expectTypeOf(p1.now()).toEqualTypeOf<B.PerformanceTimestamp>();
expectTypeOf(p2.now()).toEqualTypeOf<B.PerformanceTimestamp>();
if (n1(raw)) expectTypeOf(raw).toEqualTypeOf<B.IPv4>();
if (n2(raw)) expectTypeOf(raw).toEqualTypeOf<B.IPv4>();
(async () => {
	expectTypeOf(await d1(raw)).toEqualTypeOf<B.IPv4[]>();
	expectTypeOf(await d2(raw)).toEqualTypeOf<B.IPv4[]>();
})();
expectTypeOf(a1()).toEqualTypeOf<B.AsyncId>();
expectTypeOf(a2()).toEqualTypeOf<B.AsyncId>();

expectTypeOf(dgram1.createSocket("udp4").address().address).toEqualTypeOf<B.IPv4 | B.IPv6>();
expectTypeOf(dgram2.createSocket("udp4").address().address).toEqualTypeOf<B.IPv4 | B.IPv6>();
