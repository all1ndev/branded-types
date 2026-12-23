import type * as B from "@branded-types/builtins";

crypto.randomUUID() satisfies B.UUID;
performance.now() satisfies B.PerformanceTimestamp;
performance.mark("a").startTime satisfies B.PerformanceTimestamp;
performance.measure("a", "b").duration satisfies B.Milliseconds;
// Node's global setTimeout still returns a Timeout object.
setTimeout(() => {}, 1) satisfies NodeJS.Timeout;
window.setTimeout(() => {}, 1) satisfies B.TimerId;

// Node's Blob and URL carry the same brands as the DOM's. (Node's Blob already differs from the DOM's
// in its stream() types upstream, so only URL is checked for assignability.)
new (await import("node:buffer")).Blob(["a"]).size satisfies B.Bytes;
const nodeUrl: URL = new (await import("node:url")).URL("https://a");
nodeUrl.origin satisfies B.Origin | "null";
nodeUrl.href satisfies B.AbsoluteUrl;
nodeUrl.href = "https://b";
location.href satisfies B.AbsoluteUrl;

// The DOM's Navigator and Node's merge, and both brand the languages.
navigator.language satisfies B.LanguageTag;
navigator.languages satisfies readonly B.LanguageTag[];
