import type { Table } from "./types.ts";

// Web APIs that both the DOM lib and @types/node declare, written into the lib copies and the
// @types/node copy. Anything DOM-only belongs in dom.ts.

export default {
	"URL#toString": { signatures: ["(): AbsoluteUrl"] },
	"URL#toJSON": { signatures: ["(): AbsoluteUrl"] },
	"URLSearchParams#toString": { signatures: ["(): FormUrlEncoded"] },
	"btoa": { signatures: ["(data: string): Base64"] },
	"atob": {
		comment: "Every code unit is at most 0xFF, so there are no lone surrogates.",
		signatures: ["(data: string): WellFormedString"],
	},
	"Storage": {
		comment:
			"A key read as a property (`localStorage.theme`) is `unknown` rather than `any`; `getItem()` gives `string | null`.",
		properties: { "[string]": "unknown" },
	},
} satisfies Table;
