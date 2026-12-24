import type { Table } from "./types.ts";

// APIs added in TypeScript's "esnext" lib, written into the lib copies.

export const prelude = `
type TotalOf<T extends Temporal.TimeUnit> =
	Temporal.PluralizeUnit<T> | (Temporal.DurationTotalOptions & { unit: Temporal.PluralizeUnit<T> });
`;

const iso = (brand: string) => ({ signatures: [`(): ${brand}`] });
const total = (unit: string, brand: string) => `(totalOf: TotalOf<"${unit}">): ${brand}`;

export default {
	"Uint8Array#toBase64": {
		signatures: [
			// "base64" is the default alphabet.
			'(options?: { alphabet?: "base64" | undefined; omitPadding?: boolean | undefined }): Base64',
			'(options: { alphabet: "base64url"; omitPadding?: boolean | undefined }): Base64Url',
		],
	},
	"Uint8Array#toHex": { signatures: ["(): Hex"] },

	"Intl.Locale#getTimeZones": { signatures: ["(): TimeZoneId[] | undefined"] },

	"Temporal.PlainDate#toString": {
		comment: "Options can drop the offset, time zone or seconds, so only the plain calls are branded.",
		// Each original is restated last, as packages-private/tables/src/es2024.ts explains for Math.floor.
		...iso("IsoDate"),
	},
	"Temporal.PlainDate#toJSON": iso("IsoDate"),
	"Temporal.PlainTime#toString": iso("IsoTime"),
	"Temporal.PlainTime#toJSON": iso("IsoTime"),
	"Temporal.PlainDateTime#toString": iso("IsoDateTime"),
	"Temporal.PlainDateTime#toJSON": iso("IsoDateTime"),
	"Temporal.ZonedDateTime#toString": iso("IsoZonedDateTime"),
	"Temporal.ZonedDateTime#toJSON": iso("IsoZonedDateTime"),
	"Temporal.Instant#toString": iso("IsoInstant"),
	"Temporal.Instant#toJSON": iso("IsoInstant"),
	"Temporal.Duration#toString": iso("IsoDuration"),
	"Temporal.Duration#toJSON": iso("IsoDuration"),
	"Temporal.Duration#total": {
		signatures: [
			total("hour", "Hours"),
			total("minute", "Minutes"),
			total("second", "Seconds"),
			total("millisecond", "Milliseconds"),
			total("microsecond", "Microseconds"),
			total("nanosecond", "Nanoseconds"),
		],
	},
	"Temporal.Now.timeZoneId": { signatures: ["(): TimeZoneId"] },
	"Temporal.PlainYearMonth#toString": iso("IsoYearMonth"),
	"Temporal.PlainYearMonth#toJSON": iso("IsoYearMonth"),
	"Temporal.PlainMonthDay#toString": iso("IsoMonthDay"),
	"Temporal.PlainMonthDay#toJSON": iso("IsoMonthDay"),

	"RawJSON": {
		comment: "JSON.rawJSON() throws unless its text is the JSON of a string, number, boolean or null.",
		properties: { rawJSON: "Json" },
	},

	"Temporal.Instant": {
		comment: "An Instant is always within Date's range, so its milliseconds are a safe integer.",
		properties: { epochMilliseconds: "ValidEpochMilliseconds", epochNanoseconds: "EpochNanoseconds" },
	},
	"Temporal.ZonedDateTime": {
		comment: [
			"A day's length in hours varies around offset changes: 23, 24, 25 or 23.5.",
			"offsetNanoseconds is the offset from UTC: positive east of it, where Date#getTimezoneOffset() is negative.",
		].join("\n"),
		properties: {
			hoursInDay: "Hours",
			offsetNanoseconds: "Nanoseconds",
			epochMilliseconds: "ValidEpochMilliseconds",
			epochNanoseconds: "EpochNanoseconds",
			timeZoneId: "TimeZoneId",
		},
	},
	"DataView#getFloat16": { signatures: ["(byteOffset: Bytes, littleEndian?: boolean): number"], strict: true },
	"DataView#setFloat16": {
		signatures: ["(byteOffset: Bytes, value: number, littleEndian?: boolean): void"],
		strict: true,
	},
	"Temporal.Instant.fromEpochMilliseconds": {
		signatures: ["(epochMilliseconds: EpochMilliseconds): Instant"],
		strict: true,
	},
	"Temporal.Instant.fromEpochNanoseconds": {
		signatures: ["(epochNanoseconds: EpochNanoseconds): Instant"],
		strict: true,
	},
	"SuppressedError": {
		comment: "`unknown` rather than `any`: check the value before using it.",
		properties: { error: "unknown", suppressed: "unknown" },
	},
} satisfies Table;
