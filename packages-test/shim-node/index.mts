// @branded-types/builtins/augment with the @types/node copy alone: the brands it returns are
// registered, and those only the lib copies return aren't.
import fs from "node:fs";
import path from "node:path";
import type * as brands from "@branded-types/builtins";
import type * as shim from "@branded-types/shim";
import { isExpired, load, stamp } from "test-library";

// True when A and B are the same type.
type Is<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

load(path.resolve("posts"));
// @ts-expect-error TS2345: a plain string isn't an AbsolutePath once the program registers it
load("posts");
isExpired(fs.statSync("posts").mtimeMs);
// @ts-expect-error TS2345: fs.Stats#mtimeMs registers EpochMilliseconds, and upstream's Date.now() returns a plain number
isExpired(Date.now());
// Only the lib copies return an IsoUtcString, so it stays plain.
stamp(new Date().toISOString());
stamp("2026-01-01T00:00:00.000Z");

true satisfies Is<shim.AbsolutePath, brands.AbsolutePath>;
true satisfies Is<shim.FileDescriptor, brands.FileDescriptor>;
true satisfies Is<shim.FileMode, brands.FileMode>;
true satisfies Is<shim.EpochMilliseconds, brands.EpochMilliseconds>;
true satisfies Is<shim.ValidEpochMilliseconds, number>;
true satisfies Is<shim.PerformanceTimestamp, brands.PerformanceTimestamp>;
true satisfies Is<shim.EpochNanoseconds, brands.EpochNanoseconds>;
true satisfies Is<shim.Hours, number>;
true satisfies Is<shim.Minutes, number>;
true satisfies Is<shim.Seconds, brands.Seconds>;
true satisfies Is<shim.Milliseconds, brands.Milliseconds>;
true satisfies Is<shim.Microseconds, brands.Microseconds>;
true satisfies Is<shim.Nanoseconds, brands.Nanoseconds>;
true satisfies Is<shim.BigIntNanoseconds, brands.BigIntNanoseconds>;
true satisfies Is<shim.Bytes, brands.Bytes>;
true satisfies Is<shim.Kilobytes, brands.Kilobytes>;
true satisfies Is<shim.Finite, brands.Finite>;
true satisfies Is<shim.Integer, brands.Integer>;
true satisfies Is<shim.SafeInteger, brands.SafeInteger>;
true satisfies Is<shim.Uint32, brands.Uint32>;
true satisfies Is<shim.ZeroBased, brands.ZeroBased>;
true satisfies Is<shim.OneBased, brands.OneBased>;
true satisfies Is<shim.NaN, number>;
true satisfies Is<shim.Hex, brands.Hex>;
true satisfies Is<shim.Base64, brands.Base64>;
true satisfies Is<shim.Base64Url, brands.Base64Url>;
true satisfies Is<shim.Json, brands.Json>;
true satisfies Is<shim.Pem, brands.Pem>;
true satisfies Is<shim.ColonHexFingerprint, brands.ColonHexFingerprint>;
true satisfies Is<shim.AbsoluteUrl, brands.AbsoluteUrl>;
true satisfies Is<shim.DataUrl, string>;
true satisfies Is<shim.Origin, brands.Origin>;
true satisfies Is<shim.EncodedUri, string>;
true satisfies Is<shim.EncodedUriComponent, brands.EncodedUriComponent>;
true satisfies Is<shim.FormUrlEncoded, brands.FormUrlEncoded>;
true satisfies Is<shim.IsoUtcString, string>;
true satisfies Is<shim.IsoInstant, string>;
true satisfies Is<shim.IsoDate, string>;
true satisfies Is<shim.IsoTime, string>;
true satisfies Is<shim.IsoDateTime, string>;
true satisfies Is<shim.IsoZonedDateTime, string>;
true satisfies Is<shim.IsoYearMonth, string>;
true satisfies Is<shim.IsoMonthDay, string>;
true satisfies Is<shim.IsoDuration, string>;
true satisfies Is<shim.HttpDate, string>;
true satisfies Is<shim.WellFormedString, brands.WellFormedString>;
true satisfies Is<shim.NfcString, string>;
true satisfies Is<shim.NfdString, string>;
true satisfies Is<shim.NfkcString, string>;
true satisfies Is<shim.NfkdString, string>;
true satisfies Is<shim.RegExpSource, string>;
true satisfies Is<shim.CssIdentifier, string>;
true satisfies Is<shim.UUID, brands.UUID>;
true satisfies Is<shim.Uid, brands.Uid>;
true satisfies Is<shim.Gid, brands.Gid>;
true satisfies Is<shim.Pid, brands.Pid>;
true satisfies Is<shim.AsyncId, brands.AsyncId>;
true satisfies Is<shim.TimerId, number>;
true satisfies Is<shim.AnimationFrameId, number>;
true satisfies Is<shim.IdleCallbackId, number>;
true satisfies Is<shim.ThreadId, brands.ThreadId>;
true satisfies Is<shim.ClusterWorkerId, brands.ClusterWorkerId>;
true satisfies Is<shim.Http2StreamId, brands.Http2StreamId>;
true satisfies Is<shim.TestId, brands.TestId>;
true satisfies Is<shim.InteractionId, number>;
true satisfies Is<shim.Pointer, brands.Pointer>;
true satisfies Is<shim.LanguageTag, brands.LanguageTag>;
true satisfies Is<shim.TimeZoneId, string>;
true satisfies Is<shim.CurrencyCode, string>;
true satisfies Is<shim.IPv4, brands.IPv4>;
true satisfies Is<shim.IPv6, brands.IPv6>;
true satisfies Is<shim.Port, brands.Port>;
true satisfies Is<shim.Cidr, brands.Cidr>;
true satisfies Is<shim.MacAddress, brands.MacAddress>;
true satisfies Is<shim.HeaderName, brands.HeaderName>;
true satisfies Is<shim.LowercaseHeaderName, brands.LowercaseHeaderName>;
