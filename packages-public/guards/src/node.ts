// The guards of the brands that only Node.js can check: an absolute path depends on the platform's
// path rules, and an IP address on node:net's parser.
import type * as B from "@branded-types/builtins";
import net from "node:net";
import path from "node:path";
import { guard, type Guard } from "./index.ts";

// ## Paths and files

export type AbsolutePath = B.AbsolutePath;
export const AbsolutePath: Guard<string, B.AbsolutePath> = guard("AbsolutePath", "string", (value: string) =>
	path.isAbsolute(value),
);

// ## Network

export type IPv4 = B.IPv4;
export const IPv4: Guard<string, B.IPv4> = guard("IPv4", "string", (value: string) => net.isIPv4(value));
export type IPv6 = B.IPv6;
export const IPv6: Guard<string, B.IPv6> = guard("IPv6", "string", (value: string) => net.isIPv6(value));
export type Cidr = B.Cidr;
export const Cidr: Guard<string, B.Cidr> = guard(
	"Cidr",
	"string",
	(value: string) => /^[^/]+\/\d{1,3}$/.test(value) && net.isIP(value.slice(0, value.indexOf("/"))) > 0,
);
