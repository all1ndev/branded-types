// The format of a brand table. Each key names an API as code reaches it ("Math.floor",
// "fs.readFileSync"); scripts/generate.mjs finds where each supported version declares it.

// The copies a table can be written into, as scripts/generate.mjs names them in each target's `only`.
export type Target = "lib" | "node26";

// An entry is one of these kinds, and never two: the generator reads only the first it finds.
type Kinds = {
	signatures: {
		// Branded overloads, written as they would appear after the API's name. They go before the
		// first original and replace the originals with the same parameters.
		signatures: string[];
		// Each overload that replaces an original in a later lib's file goes there instead, for one
		// that names a type only that lib declares. A lower lib then doesn't load it.
		inPlace?: true;
	};
	returns: {
		// Copies every original overload whose return type is made of these types (and undefined),
		// with each one swapped for its branded alias.
		returns: Record<string, string>;
	};
	properties: {
		// For a key naming an interface or class: each property's branded type, which replaces the
		// declared one. In the lib copies, only a property the lib marks `readonly`, or a getter.
		properties: Record<string, string>;
		// Properties another copy's table brands on the type of the same name, which this copy's type
		// has too and leaves plain, each with why. Without it, the generator fails on the difference.
		plain?: Record<string, string>;
	};
	constant: {
		// For a key naming a global constant (`NaN`): its branded type, which replaces the declared one.
		// Only for a constant the runtime makes read-only, whatever the declaration says.
		constant: string;
	};
};
type Fields = { [K in keyof Kinds]: keyof Kinds[K] }[keyof Kinds];
type Only<K extends keyof Kinds> = Kinds[K] & { [F in Exclude<Fields, keyof Kinds[K]>]?: never };

export type Entry = (Only<"signatures"> | Only<"returns"> | Only<"properties"> | Only<"constant">) & {
	// Why the entry brands what it does, for whoever edits the table. The copies leave it out.
	comment?: string;
	// The targets that have the API, when not all of them do. On any other target the generator
	// fails when the API is missing.
	only?: Target[];
};

// A key can hold several entries with different `only` lists, when targets need different text.
export type Table = Record<string, Entry | Entry[]>;
