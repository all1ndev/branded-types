// A node of TypeScript's AST, read by the properties its kind has: a name, a type, parameters,
// members. The scripts ask for those as they go (`d.type && …`), which the AST's own types would have
// them do by narrowing to one kind of node at each use, so a node is typed as anything here. What a
// script makes of the nodes (strings, edits, table entries) has its types.
export type Declaration = any;
