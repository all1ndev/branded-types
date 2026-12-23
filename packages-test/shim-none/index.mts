// @branded-types/builtins/augment without the copies: no loaded file returns a brand, so it registers
// none, and the types of @branded-types/shim stay plain. It loads through a reference here, the other
// way to opt in, since typeRoots keeps the tsconfig.json entry from finding the package.
/// <reference types="@branded-types/builtins/augment" />
import type * as shim from "@branded-types/shim";
import { isExpired, load } from "test-library";

// True when A and B are the same type.
type Is<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

// The registration is loaded, and registers the plain type.
true satisfies Is<BrandedTypesRegistry["AbsolutePath"], string>;
load("posts");
isExpired(Date.now());

true satisfies Is<shim.AbsolutePath, string>;
true satisfies Is<shim.FileDescriptor, number>;
true satisfies Is<shim.FileMode, number>;
true satisfies Is<shim.EpochMilliseconds, number>;
true satisfies Is<shim.ValidEpochMilliseconds, number>;
true satisfies Is<shim.PerformanceTimestamp, number>;
true satisfies Is<shim.EpochNanoseconds, bigint>;
true satisfies Is<shim.Hours, number>;
true satisfies Is<shim.Minutes, number>;
true satisfies Is<shim.Seconds, number>;
true satisfies Is<shim.Milliseconds, number>;
true satisfies Is<shim.Microseconds, number>;
true satisfies Is<shim.Nanoseconds, number>;
true satisfies Is<shim.BigIntNanoseconds, bigint>;
true satisfies Is<shim.Bytes, number>;
true satisfies Is<shim.Kilobytes, number>;
true satisfies Is<shim.Finite, number>;
true satisfies Is<shim.Integer, number>;
true satisfies Is<shim.SafeInteger, number>;
true satisfies Is<shim.Uint32, number>;
true satisfies Is<shim.ZeroBased, number>;
true satisfies Is<shim.OneBased, number>;
true satisfies Is<shim.NaN, number>;
true satisfies Is<shim.Hex, string>;
true satisfies Is<shim.Base64, string>;
true satisfies Is<shim.Base64Url, string>;
true satisfies Is<shim.Json, string>;
true satisfies Is<shim.Pem, string>;
true satisfies Is<shim.ColonHexFingerprint, string>;
true satisfies Is<shim.AbsoluteUrl, string>;
true satisfies Is<shim.DataUrl, string>;
true satisfies Is<shim.Origin, string>;
true satisfies Is<shim.EncodedUri, string>;
true satisfies Is<shim.EncodedUriComponent, string>;
true satisfies Is<shim.FormUrlEncoded, string>;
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
true satisfies Is<shim.WellFormedString, string>;
true satisfies Is<shim.NfcString, string>;
true satisfies Is<shim.NfdString, string>;
true satisfies Is<shim.NfkcString, string>;
true satisfies Is<shim.NfkdString, string>;
true satisfies Is<shim.RegExpSource, string>;
true satisfies Is<shim.CssIdentifier, string>;
true satisfies Is<shim.UUID, `${string}-${string}-${string}-${string}-${string}`>;
true satisfies Is<shim.Uid, number>;
true satisfies Is<shim.Gid, number>;
true satisfies Is<shim.Pid, number>;
true satisfies Is<shim.AsyncId, number>;
true satisfies Is<shim.TimerId, number>;
true satisfies Is<shim.AnimationFrameId, number>;
true satisfies Is<shim.IdleCallbackId, number>;
true satisfies Is<shim.ThreadId, number>;
true satisfies Is<shim.ClusterWorkerId, number>;
true satisfies Is<shim.Http2StreamId, number>;
true satisfies Is<shim.TestId, number>;
true satisfies Is<shim.InteractionId, number>;
true satisfies Is<shim.Pointer, bigint>;
true satisfies Is<shim.LanguageTag, string>;
true satisfies Is<shim.TimeZoneId, string>;
true satisfies Is<shim.CurrencyCode, string>;
true satisfies Is<shim.IPv4, string>;
true satisfies Is<shim.IPv6, string>;
true satisfies Is<shim.Port, number>;
true satisfies Is<shim.Cidr, string>;
true satisfies Is<shim.MacAddress, string>;
true satisfies Is<shim.HeaderName, string>;
true satisfies Is<shim.LowercaseHeaderName, string>;
