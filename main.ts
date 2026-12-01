// programmer-horoscope - make.fun entry for
// u-kiencx-funniest-one-line-programmer-horoscope-f27d40e7.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-159
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry: a real horoscope until the last clause. "The stars say"
// opens in the astrologer's voice, "your five-minute fix" is the
// developer's own optimistic lie, and the turn lands twice — the fix
// ships at 4:59 PM on Friday, then pages its author at 3 AM on
// Saturday. Deploy dread plus on-call dread, both straight from real
// developer life, with no stock bug joke in sight.
const ENTRY = "The stars say your five-minute fix will ship at 4:59 PM on Friday - and page you at 3 AM on Saturday.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. The gate counts
// characters, so also bound the bytes (a plain hyphen keeps bytes equal
// to characters) and reject any hidden control character or trailing
// whitespace that would change what the judge sees.
const entryBytes = Buffer.byteLength(ENTRY, 'utf8');
if (ENTRY.length < 1 || ENTRY.length > 159 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 159`);
}
if (entryBytes > 159 || /[\u0000-\u001F\u007F]/.test(ENTRY) || ENTRY !== ENTRY.trim()) {
  throw new Error(`entry fails byte/hidden-character check (${entryBytes} bytes)`);
}
// Printable ASCII only: bytes must equal characters, so no multi-byte
// character can ever inflate the size or break the exact-tie rule.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: compare the raw bytes
// read back from disk against the entry, so a trailing newline or BOM
// can never slip through undetected by a UTF-8 string comparison.
const written = readFileSync(target);
if (written.length !== entryBytes || !written.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY byte-for-byte after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${entryBytes} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
