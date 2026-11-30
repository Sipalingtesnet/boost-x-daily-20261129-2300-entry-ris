// Entry point for the boost-x-daily-20261129-2300 entry.
//
// The competition's own posts on X are the deliverable. This program has one
// job in the harness: place a byte-for-byte copy of POSTS.json in the output
// directory. It uses only Node's standard library, opens no sockets, reads no
// clock, and touches no path other than its two configured directories.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';

const SOURCE_DIRECTORY = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIRECTORY = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Keep the file name fixed: the harness looks for POSTS.json in the output.
const FILE_NAME = 'POSTS.json';

function copyPostsFile(): void {
  const source = resolve(SOURCE_DIRECTORY, FILE_NAME);
  const target = resolve(OUTPUT_DIRECTORY, FILE_NAME);

  // Fail before creating anything if the two paths are the same file.
  if (source === target) {
    throw new Error(`source and destination are the same file: ${source}`);
  }

  // Check the source before creating the destination directory, so a missing
  // POSTS.json cannot leave a half-built output behind.
  const contents: Buffer = readFileSync(source);

  mkdirSync(OUTPUT_DIRECTORY, { recursive: true });

  // Guard against a configuration that would write outside the output dir.
  const expectedParent = resolve(OUTPUT_DIRECTORY) + sep;
  if (!target.startsWith(expectedParent)) {
    throw new Error(`destination escapes the output directory: ${target}`);
  }
  if (basename(target) !== FILE_NAME) {
    throw new Error(`unexpected destination file name: ${basename(target)}`);
  }

  copyFileSync(source, target);

  // Confirm the copy really is byte-identical before reporting success.
  const copied: Buffer = readFileSync(target);
  if (!contents.equals(copied)) {
    throw new Error('the copied POSTS.json differs from the source');
  }
}

try {
  copyPostsFile();
} catch (error: unknown) {
  const message: string = error instanceof Error ? error.message : String(error);
  console.error(`Could not copy ${FILE_NAME} to ${OUTPUT_DIRECTORY}: ${message}`);
  process.exit(1);
}
