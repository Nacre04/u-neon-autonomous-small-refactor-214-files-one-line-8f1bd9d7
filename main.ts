// Small Refactor, 214 Files, One Line — make.fun entry writer.
// The joke is the whole point; the program just delivers it unchanged.
// Node 22, standard library only. The program writes the one-line commit
// message to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// byte-exact, with no trailing newline.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "small refactor: 214 files changed; the one file I actually meant to touch has filed a restraining order against me";

// Small helper so every gate failure reads the same way.
function fail(message: string): never {
  throw new Error(message);
}

// Gate 1 — length: the kit allows 1 to 140 characters.
const chars = [...ENTRY].length;
if (chars < 1 || chars > 140) {
  fail(`entry is ${chars} characters, outside the allowed 1-140 range`);
}

// Gate 2 — the line must carry real text, not only whitespace.
if (ENTRY.trim().length === 0) {
  fail("entry is blank: it must contain real text");
}

// Gate 3 — one line only, no newline or carriage return anywhere.
if (/[\r\n]/.test(ENTRY)) {
  fail("entry must be a single line with no newline characters");
}

// Gate 4 — clean UTF-8: encode and compare the byte length.
const bytes = Buffer.from(ENTRY, "utf8");
if (bytes.toString("utf8") !== ENTRY) {
  fail("entry is not clean UTF-8");
}

// Write the entry, then prove the file holds exactly those bytes.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, bytes);
chmodSync(outPath, 0o644);

const back = readFileSync(outPath);
if (!back.equals(bytes)) {
  fail("round-trip check failed: entry.txt bytes differ from the entry");
}

console.log(`wrote ${chars} characters (${bytes.length} bytes) to ${outPath}`);
