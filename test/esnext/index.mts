// The lib copies for es2025 and esnext APIs.
import type * as B from "@branded-types/builtins";

declare const raw: string;
declare const bytes: Uint8Array;

RegExp.escape(raw) satisfies B.RegExpSource;
// @ts-expect-error
raw satisfies B.RegExpSource;

bytes.toBase64() satisfies B.Base64;
bytes.toBase64({ omitPadding: true }) satisfies B.Base64;
bytes.toBase64({ alphabet: "base64url" }) satisfies B.Base64Url;
// @ts-expect-error
bytes.toBase64({ alphabet: "base64url" }) satisfies B.Base64;
bytes.toHex() satisfies B.Hex;

declare const duration: Temporal.Duration;
duration.total("minutes") satisfies B.Minutes;
duration.total("second") satisfies B.Seconds;
duration.total({ unit: "milliseconds" }) satisfies B.Milliseconds;
duration.total({ unit: "microsecond", relativeTo: "2026-01-01" }) satisfies B.Microseconds;
duration.total("nanoseconds") satisfies B.Nanoseconds;
duration.total("hours") satisfies B.Hours;
duration.total({ unit: "hour" }) satisfies B.Hours;
// @ts-expect-error
duration.total("hours") satisfies B.Minutes;
// @ts-expect-error days can be calendar days
duration.total("days") satisfies B.Hours;
// @ts-expect-error
duration.total("seconds") satisfies B.Milliseconds;
Temporal.Now.timeZoneId() satisfies B.TimeZoneId;
new Intl.Locale(raw).getTimeZones() satisfies B.TimeZoneId[] | undefined;
// @ts-expect-error
Temporal.Now.instant().toString() satisfies B.TimeZoneId;
Temporal.Now.instant().toString() satisfies B.IsoInstant;
Temporal.Now.instant().toJSON() satisfies B.IsoInstant;
Temporal.Now.plainDateISO().toString() satisfies B.IsoDate;
Temporal.Now.plainTimeISO().toJSON() satisfies B.IsoTime;
Temporal.Now.plainDateTimeISO().toString() satisfies B.IsoDateTime;
Temporal.Now.zonedDateTimeISO().toString() satisfies B.IsoZonedDateTime;
duration.toString() satisfies B.IsoDuration;
duration.toJSON() satisfies B.IsoDuration;
new Date().toISOString() satisfies B.IsoInstant;
// @ts-expect-error options can drop the offset and time zone
Temporal.Now.zonedDateTimeISO().toString({ offset: "never", timeZoneName: "never" }) satisfies B.IsoZonedDateTime;
// @ts-expect-error
Temporal.Now.instant().toString() satisfies B.IsoUtcString;
new Intl.DurationFormat().resolvedOptions().locale satisfies B.LanguageTag;

// Passed as a value or reflected, the original signatures apply.
"" satisfies ReturnType<Temporal.Instant["toString"]>;
0 satisfies ReturnType<Temporal.Duration["total"]>;
"" satisfies ReturnType<Uint8Array["toBase64"]>;

declare const yearMonth: Temporal.PlainYearMonth;
declare const monthDay: Temporal.PlainMonthDay;
yearMonth.toString() satisfies B.IsoYearMonth;
yearMonth.toJSON() satisfies B.IsoYearMonth;
monthDay.toString() satisfies B.IsoMonthDay;
monthDay.toJSON() satisfies B.IsoMonthDay;
// @ts-expect-error options can add a calendar annotation
yearMonth.toString({ calendarName: "always" }) satisfies B.IsoYearMonth;
const instant = Temporal.Now.instant();
instant.epochMilliseconds satisfies B.EpochMilliseconds & B.SafeInteger;
instant.epochNanoseconds satisfies B.EpochNanoseconds;
const zoned = Temporal.Now.zonedDateTimeISO();
zoned.epochMilliseconds satisfies B.EpochMilliseconds & B.SafeInteger;
zoned.epochNanoseconds satisfies B.EpochNanoseconds;
zoned.timeZoneId satisfies B.TimeZoneId;
zoned.hoursInDay satisfies B.Hours;
zoned.offsetNanoseconds satisfies B.Nanoseconds;
// @ts-expect-error a duration, not an instant
zoned.offsetNanoseconds satisfies B.EpochNanoseconds;
// @ts-expect-error a field of the duration, not all of it
duration.hours satisfies B.Hours;
// @ts-expect-error a duration, not an instant
instant.epochNanoseconds satisfies B.BigIntNanoseconds;

new Float16Array(8).byteLength satisfies B.Bytes;
new Float16Array(8).findIndex((item) => item > 1) satisfies B.SafeInteger;
new Float16Array(8).indexOf(1) satisfies B.SafeInteger;
new Float16Array(8).lastIndexOf(1) satisfies B.SafeInteger;
new Float16Array(8).findLastIndex((item, _index, array) => item > array.length) satisfies B.SafeInteger;
JSON.rawJSON(raw).rawJSON satisfies B.Json;
