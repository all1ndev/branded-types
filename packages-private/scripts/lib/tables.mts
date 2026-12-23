// The brand tables, from the @branded-types/tables package: the scripts reach them by its name, as
// `@branded-types/tables/<name>.mts`, never by where the workspace keeps its files.
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Entry } from "@branded-types/tables/types.mts";

export type LoadedTable = { default: Record<string, Entry | Entry[]>; prelude?: string };

const root = path.resolve(import.meta.dirname, "../../..");

// A table's file, by its name: `node` for the Node.js table.
export const tableFile = (name: string): string =>
	fileURLToPath(import.meta.resolve(`@branded-types/tables/${name}.mts`));
// The folder the tables are in, types.mts included.
export const tablesFolder: string = path.dirname(tableFile("types"));
// How a message names a table: its file from the repo's root, which an editor opens.
export const tablePath = (name: string): string => path.relative(root, tableFile(name));
// A table, by its name: from the package, or from `folder`, a copy of the tables.
export const loadTable = (name: string, folder?: string): Promise<LoadedTable> =>
	import(folder === undefined ? tableFile(name) : path.resolve(folder, `${name}.mts`));
