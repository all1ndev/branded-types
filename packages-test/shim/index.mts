// @branded-types/builtins/augment with both copies: every brand a loaded file of theirs returns is
// registered, so the types of @branded-types/shim are the brands, and a library's API spelled with
// them takes only branded values.
import path from "node:path";
import type * as brands from "@branded-types/builtins";
import type * as shim from "@branded-types/shim";
import { find, isExpired, load, root } from "test-library";

// True when A and B are the same type.
type Is<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

load(path.resolve("posts"));
load(root());
// @ts-expect-error TS2345: a plain string isn't an AbsolutePath once the program registers it
load("posts");
isExpired(Date.now());
// @ts-expect-error TS2345: performance.now() is a different clock
isExpired(performance.now());
find(crypto.randomUUID());
root() satisfies brands.AbsolutePath;

true satisfies Is<shim.AbsolutePath, brands.AbsolutePath>;
true satisfies Is<shim.FileDescriptor, brands.FileDescriptor>;
true satisfies Is<shim.FileMode, brands.FileMode>;
true satisfies Is<shim.EpochMilliseconds, brands.EpochMilliseconds>;
true satisfies Is<shim.ValidEpochMilliseconds, brands.ValidEpochMilliseconds>;
true satisfies Is<shim.PerformanceTimestamp, brands.PerformanceTimestamp>;
true satisfies Is<shim.EpochNanoseconds, brands.EpochNanoseconds>;
true satisfies Is<shim.Hours, brands.Hours>;
true satisfies Is<shim.Minutes, brands.Minutes>;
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
true satisfies Is<shim.NaN, brands.NaN>;
true satisfies Is<shim.Hex, brands.Hex>;
true satisfies Is<shim.Base64, brands.Base64>;
true satisfies Is<shim.Base64Url, brands.Base64Url>;
true satisfies Is<shim.Json, brands.Json>;
true satisfies Is<shim.Pem, brands.Pem>;
true satisfies Is<shim.ColonHexFingerprint, brands.ColonHexFingerprint>;
true satisfies Is<shim.AbsoluteUrl, brands.AbsoluteUrl>;
true satisfies Is<shim.DataUrl, brands.DataUrl>;
true satisfies Is<shim.Origin, brands.Origin>;
true satisfies Is<shim.EncodedUri, brands.EncodedUri>;
true satisfies Is<shim.EncodedUriComponent, brands.EncodedUriComponent>;
true satisfies Is<shim.FormUrlEncoded, brands.FormUrlEncoded>;
true satisfies Is<shim.IsoUtcString, brands.IsoUtcString>;
true satisfies Is<shim.IsoInstant, brands.IsoInstant>;
true satisfies Is<shim.IsoDate, brands.IsoDate>;
true satisfies Is<shim.IsoTime, brands.IsoTime>;
true satisfies Is<shim.IsoDateTime, brands.IsoDateTime>;
true satisfies Is<shim.IsoZonedDateTime, brands.IsoZonedDateTime>;
true satisfies Is<shim.IsoYearMonth, brands.IsoYearMonth>;
true satisfies Is<shim.IsoMonthDay, brands.IsoMonthDay>;
true satisfies Is<shim.IsoDuration, brands.IsoDuration>;
true satisfies Is<shim.HttpDate, brands.HttpDate>;
true satisfies Is<shim.WellFormedString, brands.WellFormedString>;
true satisfies Is<shim.NfcString, brands.NfcString>;
true satisfies Is<shim.NfdString, brands.NfdString>;
true satisfies Is<shim.NfkcString, brands.NfkcString>;
true satisfies Is<shim.NfkdString, brands.NfkdString>;
true satisfies Is<shim.RegExpSource, brands.RegExpSource>;
true satisfies Is<shim.CssIdentifier, brands.CssIdentifier>;
true satisfies Is<shim.UUID, brands.UUID>;
true satisfies Is<shim.Uid, brands.Uid>;
true satisfies Is<shim.Gid, brands.Gid>;
true satisfies Is<shim.Pid, brands.Pid>;
true satisfies Is<shim.AsyncId, brands.AsyncId>;
true satisfies Is<shim.TimerId, brands.TimerId>;
true satisfies Is<shim.AnimationFrameId, brands.AnimationFrameId>;
true satisfies Is<shim.IdleCallbackId, brands.IdleCallbackId>;
true satisfies Is<shim.ThreadId, brands.ThreadId>;
true satisfies Is<shim.ClusterWorkerId, brands.ClusterWorkerId>;
true satisfies Is<shim.Http2StreamId, brands.Http2StreamId>;
true satisfies Is<shim.TestId, brands.TestId>;
true satisfies Is<shim.InteractionId, brands.InteractionId>;
true satisfies Is<shim.Pointer, brands.Pointer>;
true satisfies Is<shim.LanguageTag, brands.LanguageTag>;
true satisfies Is<shim.TimeZoneId, brands.TimeZoneId>;
true satisfies Is<shim.CurrencyCode, brands.CurrencyCode>;
true satisfies Is<shim.IPv4, brands.IPv4>;
true satisfies Is<shim.IPv6, brands.IPv6>;
true satisfies Is<shim.Port, brands.Port>;
true satisfies Is<shim.Cidr, brands.Cidr>;
true satisfies Is<shim.MacAddress, brands.MacAddress>;
true satisfies Is<shim.HeaderName, brands.HeaderName>;
true satisfies Is<shim.LowercaseHeaderName, brands.LowercaseHeaderName>;
