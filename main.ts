// Small Refactor, 214 Files, One Line — make.fun entry.
// Program: Node 22, standard library only.
// Writes the one-line commit message to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt), byte-exact, no trailing newline.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TextEncoder } from "node:util";

const ENTRY =
  "small refactor: 214 files changed; the one file I actually meant to touch has filed a restraining order against me";

// Gate checks, mirroring the kit rules for a one-line entry:
// 1–140 characters, not whitespace-only, single line, clean UTF-8.
const charCount = [...ENTRY].length;
if (charCount < 1 || charCount > 140) {
  throw new Error(
    `entry length ${charCount} chars is outside the 1-140 range`,
  );
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry must contain real text, not just whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error("entry must be a single line with no newline characters");
}

const entryBytes = new TextEncoder().encode(ENTRY);
if (Buffer.from(ENTRY, "utf8").length !== entryBytes.length) {
  throw new Error("entry is not clean UTF-8");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, ENTRY, "utf8");
chmodSync(outputPath, 0o644);

// Round-trip check: read the file back and compare byte-for-byte.
const written = readFileSync(outputPath);
if (!written.equals(Buffer.from(entryBytes))) {
  throw new Error("round-trip check failed: file bytes differ from entry");
}
console.log(
  `wrote ${charCount} characters (${entryBytes.length} bytes) to ${outputPath}`,
);
