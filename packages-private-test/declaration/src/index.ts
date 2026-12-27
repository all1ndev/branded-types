// Inferred branded types must stay nameable in a library's declaration files.
// In the workspace the copies link @branded-types/builtins outside any node_modules, so declaration
// emit can name it only through a link the program resolved: this one. An installed copy needs none
// (install.js emits declarations from real installs).
/// <reference types="@branded-types/builtins" />
import fs from "node:fs";
import os from "node:os";
import v8 from "node:v8";

export const stats = fs.statSync("x");
export const size = fs.statSync("x").size;
export const uid = os.userInfo().uid;
export const heap = v8.getHeapStatistics();
export const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
