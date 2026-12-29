// The lib copies for es2025 and esnext APIs.
import type * as B from "@branded-types/builtins";
import { expectTypeOf } from "expect-type";

declare const raw: string;
declare const bytes: Uint8Array;

expectTypeOf(RegExp.escape(raw)).toEqualTypeOf<B.RegExpSource>();
expectTypeOf(raw).not.toExtend<B.RegExpSource>();

expectTypeOf(bytes.toBase64()).toEqualTypeOf<B.Base64>();
expectTypeOf(bytes.toBase64({ omitPadding: true })).toEqualTypeOf<B.Base64>();
expectTypeOf(bytes.toBase64({ alphabet: "base64url" })).toEqualTypeOf<B.Base64Url>();
expectTypeOf(bytes.toBase64({ alphabet: "base64url" })).not.toExtend<B.Base64>();
expectTypeOf(bytes.toHex()).toEqualTypeOf<B.Hex>();

declare const duration: Temporal.Duration;
expectTypeOf(duration.total("minutes")).toEqualTypeOf<B.Minutes>();
expectTypeOf(duration.total("second")).toEqualTypeOf<B.Seconds>();
expectTypeOf(duration.total({ unit: "milliseconds" })).toEqualTypeOf<B.Milliseconds>();
expectTypeOf(duration.total({ unit: "microsecond", relativeTo: "2026-01-01" })).toEqualTypeOf<B.Microseconds>();
expectTypeOf(duration.total("nanoseconds")).toEqualTypeOf<B.Nanoseconds>();
expectTypeOf(duration.total("hours")).toEqualTypeOf<B.Hours>();
expectTypeOf(duration.total({ unit: "hour" })).toEqualTypeOf<B.Hours>();
expectTypeOf(duration.total("hours")).not.toExtend<B.Minutes>();
// days can be calendar days
expectTypeOf(duration.total("days")).not.toExtend<B.Hours>();
expectTypeOf(duration.total("seconds")).not.toExtend<B.Milliseconds>();
expectTypeOf(Temporal.Now.timeZoneId()).toEqualTypeOf<B.TimeZoneId>();
expectTypeOf(new Intl.Locale(raw).getTimeZones()).toEqualTypeOf<B.TimeZoneId[] | undefined>();
expectTypeOf(Temporal.Now.instant().toString()).not.toExtend<B.TimeZoneId>();
expectTypeOf(Temporal.Now.instant().toString()).toEqualTypeOf<B.IsoInstant>();
expectTypeOf(Temporal.Now.instant().toJSON()).toEqualTypeOf<B.IsoInstant>();
expectTypeOf(Temporal.Now.plainDateISO().toString()).toEqualTypeOf<B.IsoDate>();
expectTypeOf(Temporal.Now.plainTimeISO().toJSON()).toEqualTypeOf<B.IsoTime>();
expectTypeOf(Temporal.Now.plainDateTimeISO().toString()).toEqualTypeOf<B.IsoDateTime>();
expectTypeOf(Temporal.Now.zonedDateTimeISO().toString()).toEqualTypeOf<B.IsoZonedDateTime>();
expectTypeOf(duration.toString()).toEqualTypeOf<B.IsoDuration>();
expectTypeOf(duration.toJSON()).toEqualTypeOf<B.IsoDuration>();
expectTypeOf(new Date().toISOString()).toExtend<B.IsoInstant>();
// options can drop the offset and time zone
expectTypeOf(
	Temporal.Now.zonedDateTimeISO().toString({ offset: "never", timeZoneName: "never" }),
).not.toExtend<B.IsoZonedDateTime>();
expectTypeOf(Temporal.Now.instant().toString()).not.toExtend<B.IsoUtcString>();
expectTypeOf(
	new Intl.DurationFormat().resolvedOptions().locale,
).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier>();
expectTypeOf(Intl.DurationFormat.supportedLocalesOf("en")).toEqualTypeOf<B.UnicodeCanonicalizedLocaleIdentifier[]>();

// Passed as a value or reflected, the original signatures apply.
expectTypeOf("").toEqualTypeOf<ReturnType<Temporal.Instant["toString"]>>();
expectTypeOf(0).toEqualTypeOf<ReturnType<Temporal.Duration["total"]>>();
expectTypeOf("").toEqualTypeOf<ReturnType<Uint8Array["toBase64"]>>();

declare const yearMonth: Temporal.PlainYearMonth;
declare const monthDay: Temporal.PlainMonthDay;
expectTypeOf(yearMonth.toString()).toEqualTypeOf<B.IsoYearMonth>();
expectTypeOf(yearMonth.toJSON()).toEqualTypeOf<B.IsoYearMonth>();
expectTypeOf(monthDay.toString()).toEqualTypeOf<B.IsoMonthDay>();
expectTypeOf(monthDay.toJSON()).toEqualTypeOf<B.IsoMonthDay>();
// options can add a calendar annotation
expectTypeOf(yearMonth.toString({ calendarName: "always" })).not.toExtend<B.IsoYearMonth>();
const instant = Temporal.Now.instant();
expectTypeOf(instant.epochMilliseconds).toExtend<B.EpochMilliseconds & B.SafeInteger>();
expectTypeOf(instant.epochNanoseconds).toEqualTypeOf<B.EpochNanoseconds>();
const zoned = Temporal.Now.zonedDateTimeISO();
expectTypeOf(zoned.epochMilliseconds).toExtend<B.EpochMilliseconds & B.SafeInteger>();
expectTypeOf(zoned.epochNanoseconds).toEqualTypeOf<B.EpochNanoseconds>();
expectTypeOf(zoned.timeZoneId).toEqualTypeOf<B.TimeZoneId>();
expectTypeOf(zoned.hoursInDay).toEqualTypeOf<B.Hours>();
expectTypeOf(zoned.offsetNanoseconds).toEqualTypeOf<B.Nanoseconds>();
// a duration, not an instant
expectTypeOf(zoned.offsetNanoseconds).not.toExtend<B.EpochNanoseconds>();
// a field of the duration, not all of it
expectTypeOf(duration.hours).not.toExtend<B.Hours>();
// a duration, not an instant
expectTypeOf(instant.epochNanoseconds).not.toExtend<B.BigIntNanoseconds>();

expectTypeOf(new Float16Array(8).byteLength).toEqualTypeOf<B.Bytes>();
expectTypeOf(new Float16Array(8).findIndex((item) => item > 1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float16Array(8).indexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(new Float16Array(8).lastIndexOf(1)).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(
	new Float16Array(8).findLastIndex((item, _index, array) => item > array.length),
).toEqualTypeOf<B.SafeInteger>();
expectTypeOf(JSON.rawJSON(raw).rawJSON).toEqualTypeOf<B.Json>();

declare const float16View: DataView;
declare const float16At: B.Bytes;
expectTypeOf(float16View.getFloat16(float16At, true)).toEqualTypeOf<number>();
float16View.setFloat16(float16At, 1.5);
// @ts-expect-error TS2345: takes Bytes
float16View.getFloat16(0);

declare const epochMs: B.EpochMilliseconds;
declare const epochNs: B.EpochNanoseconds;
expectTypeOf(Temporal.Instant.fromEpochMilliseconds(epochMs)).toEqualTypeOf<Temporal.Instant>();
expectTypeOf(Temporal.Instant.fromEpochNanoseconds(epochNs)).toEqualTypeOf<Temporal.Instant>();
expectTypeOf(
	Temporal.Instant.fromEpochMilliseconds(Temporal.Now.instant().epochMilliseconds),
).toEqualTypeOf<Temporal.Instant>();
// @ts-expect-error TS2345: takes EpochMilliseconds
Temporal.Instant.fromEpochMilliseconds(0);

// `unknown` where upstream says `any`.
declare const suppressed: SuppressedError;
expectTypeOf(suppressed.error).toEqualTypeOf<unknown>();
expectTypeOf(suppressed.suppressed).toEqualTypeOf<unknown>();
