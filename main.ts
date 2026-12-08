import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One sentence that makes a stranger smile.
// A small true-feeling mix-up on a morning street: a wave meant for family
// lands on a stranger, and instead of awkwardness it turns into shared laughter.
const SENTENCE =
  "At 9:41 AM I waved at a stranger I mistook for my uncle, and he waved back with both hands, spilled his coffee, and we laughed like old friends.";

// The bounty gate: UTF-8 text, 1 to 280 characters, not only whitespace.
const MAX_CHARS = 280;

function fail(message: string): never {
  throw new Error(message);
}

// Whitespace must be exactly as written: no leading or trailing space, no
// doubled spaces, no tabs or newlines hiding inside the sentence.
function checkWhitespace(text: string): void {
  if (text !== text.trim()) {
    fail("entry has leading or trailing whitespace");
  }
  if (/[ \t]{2,}/.test(text) || /[\r\n\t]/.test(text)) {
    fail("entry has doubled spaces or control whitespace");
  }
}

// One sentence only: a single full stop, sitting at the very end, and no
// other sentence-ending mark anywhere else in the line.
function checkOneSentence(text: string): void {
  const stops = text.match(/[.!?]/g) ?? [];
  if (stops.length !== 1 || !text.endsWith(".")) {
    fail(`entry must be exactly one sentence (found ${stops.length} stops)`);
  }
}

function checkSentence(text: string): void {
  if (text.trim().length === 0) {
    fail("entry is empty or only whitespace");
  }
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (/https?:\/\//i.test(text) || /www\./i.test(text)) {
    fail("entry must not contain a link");
  }
  checkWhitespace(text);
  checkOneSentence(text);
}

// Read the file back and prove it holds exactly what we meant to write:
// same bytes, same length, still inside the gate.
function verifyWritten(target: string, expected: string): void {
  const back = readFileSync(target, "utf8");
  if (back !== expected) {
    fail(`read-back mismatch in ${target}: file differs from the entry`);
  }
  if (back.length !== expected.length || back.length > MAX_CHARS) {
    fail(`read-back length ${back.length} does not match the entry`);
  }
}

function main(): void {
  checkSentence(SENTENCE);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, SENTENCE, "utf8");
  verifyWritten(target, SENTENCE);
  console.log(`wrote ${SENTENCE.length} characters to ${target}`);
}

main();
