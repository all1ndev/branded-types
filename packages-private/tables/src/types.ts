// The format of a brand table. Each key names an API as code reaches it ("Math.floor",
// "fs.readFileSync"); packages-private/scripts/src/lib/generate.ts finds where each supported version declares it.

// The copies a table can be written into, as packages-private/scripts/src/lib/generate.ts names them in each target's `only`.
// "webworker" is the worker lib's copy, which the DOM and web tables are written into as well: an
// entry that doesn't fit it lists the others in `only`.
export type Target = "lib" | "node" | "webworker";

// An entry is one of these kinds, and never two: the generator reads only the first it finds.
type Kinds = {
	signatures: {
		// Branded overloads, written as they would appear after the API's name. They go before the
		// first original and replace the originals with the same parameters.
		signatures: string[];
		// Each overload that replaces an original goes where that original is, instead of before the
		// first: in a later lib's file, for one that names a type only that lib declares, which a lower
		// lib then doesn't load; after the overloads a call picks first, for a fallback that gives
		// `unknown` where upstream's gives `any` (`Object.assign(target, ...sources: any[])`).
		inPlace?: true;
		// The signatures' branded parameters are required: each signature replaces the original whose
		// parameters are its own with every brand read as its primitive, so a plain value no longer
		// compiles. Without it, a branded signature goes before the plain original, which still takes
		// a plain value (`path.join(AbsolutePath)` returns a brand, `path.join(string)` a string).
		strict?: true;
		// What the signatures say on purpose that upstream's types don't: they take an argument
		// upstream doesn't, or return a type its result doesn't include, as Date#toJSON returns null.
		// Without it the generator's check fails on the difference, and with it on an entry that has
		// none.
		corrects?: string;
	};
	returns: {
		// Copies every original overload whose return type is made of these types (and undefined),
		// with each one swapped for its branded alias.
		returns: Record<string, string>;
	};
	properties: {
		// For a key naming an interface or class: each property's branded type, which replaces the
		// declared one, for reading and, when it's writable, for assigning.
		properties: Record<string, string>;
		// Writable properties that read back what the runtime wrote, whatever was assigned to them
		// (`URL#href` is always the serialized URL): each one's branded type when read. The copy declares
		// a getter of that type and a setter of the declared one, so assigning a plain value still works.
		getters?: Record<string, string>;
		// Properties another copy's table brands on the type of the same name, which this copy's type
		// has too and leaves plain, each with why. Without it, the generator fails on the difference.
		plain?: Record<string, string>;
		// Each property the type declares as a function returning `any` (the `on*` event handlers)
		// returns `unknown`, unless `properties` says otherwise.
		unknownResults?: true;
	};
	results: {
		// The same, for a type with no other property to brand; for the key "globalThis", each global
		// variable declared as a function returning `any` (`onclick`).
		unknownResults: true;
	};
	constant: {
		// For a key naming a global constant (`NaN`) or one a module exports (`worker_threads.threadId`):
		// its branded type, which replaces the declared one.
		// Only for a constant the runtime makes read-only, whatever the declaration says, or for
		// `unknown`, which still takes whatever is assigned.
		constant: string;
	};
};
type Fields = { [K in keyof Kinds]: keyof Kinds[K] }[keyof Kinds];
type Only<K extends keyof Kinds> = Kinds[K] & { [F in Exclude<Fields, keyof Kinds[K]>]?: never };

export type Entry = (Only<"signatures"> | Only<"returns"> | Only<"properties"> | Only<"results"> | Only<"constant">) & {
	// What a user of the API should know about the brand: when it holds, what the other case is.
	// API.md shows it as the note of the entry's row, so it goes on the first entry of a family, and
	// the copies leave it out. What only an editor of the table needs is a comment in the code.
	comment?: string;
	// The targets that have the API, when not all of them do. On any other target the generator
	// fails when the API is missing.
	only?: Target[];
};

// A key can hold several entries with different `only` lists, when targets need different text.
export type Table = Record<string, Entry | Entry[]>;
