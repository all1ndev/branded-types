// Brands that need the lib copies next to the @types/node copy, so the projects on TypeScript
// before 7.1 (test/typescript5) leave this file out.
import type http from "node:http";
import type * as B from "@branded-types/builtins";

declare const raw: string;
declare const res: http.ServerResponse;

// es2024
Date.now() satisfies B.EpochMilliseconds;
new Date().getTime() satisfies (B.EpochMilliseconds & B.SafeInteger) | B.NaN;
// @ts-expect-error
Date.now() satisfies B.PerformanceTimestamp;
JSON.stringify({}) satisfies B.Json;
encodeURIComponent(raw) satisfies B.EncodedUriComponent;

// The es2016 copy's includes() takes a plain string on an array of branded ones.
res.getHeaderNames().includes("content-type") satisfies boolean;
