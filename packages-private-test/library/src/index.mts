// A published library, built as its author would: with both copies and
// @branded-types/builtins/augment, so inside it each type of @branded-types/shim is the brand, and the
// built-ins give one. Its exported types are written out with the shim's, so the declaration files
// it emits import only the shim, and a user's program decides whether each one is a brand.
import path from "node:path";
import type { AbsolutePath, EpochMilliseconds, IsoUtcString, UUID } from "@branded-types/shim";

const loaded = new Map<UUID, AbsolutePath>();

export function load(file: AbsolutePath): AbsolutePath {
	// path.dirname() keeps the brand of an absolute path.
	return path.dirname(file);
}

export function isExpired(at: EpochMilliseconds): boolean {
	return at < Date.now();
}

export function stamp(at: IsoUtcString): string {
	return `[${at}]`;
}

export function find(id: UUID): AbsolutePath | undefined {
	return loaded.get(id);
}

export function root(): AbsolutePath {
	return process.cwd();
}

export function remember(file: AbsolutePath): UUID {
	const id = crypto.randomUUID();
	loaded.set(id, file);
	return id;
}

// Inside the library, the shim's types are the brands: a plain string isn't an AbsolutePath.
// @ts-expect-error TS2345: the library builds with the registration
load("posts");
