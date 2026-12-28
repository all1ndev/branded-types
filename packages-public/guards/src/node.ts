// The guards of the brands that only Node.js can check: an absolute path depends on the platform's
// path rules, and an IP address on node:net's parser.
import type * as B from "@branded-types/builtins";
import net from "node:net";
import path from "node:path";
import { guard, type Guard } from "./index.ts";

// ## Paths and files

export type AbsolutePath = B.AbsolutePath;
export const AbsolutePath: Guard<string, B.AbsolutePath> = /* @__PURE__ */ guard(
	"AbsolutePath",
	"string",
	(value: string) => path.isAbsolute(value) || "not absolute on this platform",
);

// ## Network

export type IPv4 = B.IPv4;
export const IPv4: Guard<string, B.IPv4> = /* @__PURE__ */ guard(
	"IPv4",
	"string",
	(value: string) => net.isIPv4(value) || "not an IPv4 address such as 192.0.2.1",
);
export type IPv6 = B.IPv6;
export const IPv6: Guard<string, B.IPv6> = /* @__PURE__ */ guard(
	"IPv6",
	"string",
	(value: string) => net.isIPv6(value) || "not an IPv6 address such as 2001:db8::1",
);
export type Cidr = B.Cidr;
// An address and a prefix length that fits it: at most 32 bits for IPv4, 128 for IPv6.
export const Cidr: Guard<string, B.Cidr> = /* @__PURE__ */ guard("Cidr", "string", (value: string) => {
	const [, address = "", prefix = ""] = /^([^/]+)\/(0|[1-9]\d{0,2})$/.exec(value) ?? [];
	const version = net.isIP(address);
	return (
		(version > 0 && Number(prefix) <= (version === 4 ? 32 : 128)) ||
		"not an address and a prefix length that fits it, such as 192.0.2.0/24"
	);
});
