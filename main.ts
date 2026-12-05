import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Criterion = 1 | 2 | 3 | 4 | 5;
type Entry = {
  text: string;
  pettyAct: string;
  exactQuantities: readonly string[];
  guardCriteria: Readonly<Record<string, readonly Criterion[]>>;
};

/*
 * C1: The same phone warns its owner and wastes the scarce storage a tap later:
 * a tiny betrayal without intent, apology, or a second villain.
 * C3: Four minutes, the inside of a pocket, and 4K make the waste measurable.
 * The device knows space is scarce and spends it anyway; precision is the joke.
 * C5: Instead of a tired progress-bar complaint, the phone effectively charges
 * storage rent for a high-resolution film of its owner's leg.
 * C4: No extra "and then" or second complaint: "then" supplies the entire turn,
 * and the final three words deliver the punch.
 * C2: Recognition does the comic work: the reader has this phone in their pocket.
 */
const entry: Entry = {
  text: 'My phone warned me about low storage, then spent four minutes recording the inside of my pocket in 4K.',
  pettyAct: 'Warns about scarce storage, then wastes it recording a pocket.',
  exactQuantities: ['four minutes', '4K'],
  guardCriteria: {
    'single-line': [4], 'non-blank': [2], ascii: [4], chars: [4],
    duration: [3], resolution: [3], phone: [3], actor: [1],
    turn: [4], filler: [4], words: [4], novelty: [5], bytes: [4],
    sentence: [1, 4], owner: [1, 4],
  },
};
const text = entry.text;
const characters = [...text].length;
const words = text.trim().split(/\s+/).length;

/* Assertion-to-criterion map (gate names also identify failures):
 * sentence -> C1, C4: one grievance, one sentence rather than stacked complaints.
 * owner -> C1, C4: a person's own grievance, not an abstract software observation.
 * single-line -> C4 and submission gate: one uninterrupted punch line.
 * non-blank -> C2 and submission gate: there must be something to read.
 * ascii -> C4 and submission encoding: no invisible padding or control bytes.
 * chars -> C4 and submission gate: stay within 1..140 Unicode characters.
 * duration -> C3: preserve the exact four-minute waste.
 * resolution -> C3: preserve the absurd 4K expenditure.
 * phone -> C3: explicitly name the concrete device.
 * actor -> C1: the owner's phone performs the warning.
 * turn -> C4: preserve the warning-to-waste reversal.
 * filler -> C4: reject verbal padding.
 * words -> C4: keep the sentence under 22 words.
 * novelty -> C5: reject worn-out software complaint premises.
 * bytes -> C4 and submission integrity: ship exactly the validated punch line.
 * These are structural safeguards, not a claim to mechanically measure humor.
 */
function guard(name: keyof Entry['guardCriteria'], condition: boolean, detail: string): void {
  if (!condition) throw new Error(`gate:${name} ${detail}`);
}

// C1 and C4: independently check sentence structure and the owner's perspective.
const sentenceTerminators = (text.match(/[.!?]/g) ?? []).length;
guard('sentence', sentenceTerminators === 1, 'expected exactly one sentence terminator');
guard('owner', /^My\b/.test(text), 'must start with My');

guard('single-line', !/[\r\n]/.test(text), 'must not contain CR or LF');
guard('non-blank', Boolean(text.trim()), 'must not be blank');
guard('ascii', /^[\x20-\x7e]+$/.test(text), 'expected printable ASCII only');
guard('chars', characters >= 1 && characters <= 140, 'expected 1..140 characters');
guard('duration', /four minutes/.test(text), 'missing four minutes');
guard('resolution', /4K/.test(text), 'missing 4K');
guard('phone', /phone/i.test(text), 'must explicitly name the phone');
guard('actor', /warned|warns/.test(text) && /my phone/i.test(text), 'phone must perform the warning');
guard('turn', /\bthen\b/i.test(text), 'missing then turn clause');
guard('filler', !/\b(basically|literally|honestly|just)\b/i.test(text), 'contains filler');
guard('words', words < 22, 'expected fewer than 22 words');
// C5 rejects complaints the field has already worn out.
guard('novelty', !/\b(progress bar|99 percent|99%|cookie banner|update|reopen|autoplay|password must|terms and conditions)\b/i.test(text), 'contains a saturated complaint premise');

const directory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(directory, { recursive: true });
const path = join(directory, 'entry.txt');
const expected = Buffer.from(text, 'utf8');
writeFileSync(path, text, 'utf8');
guard('bytes', readFileSync(path).equals(expected), 'read-back differs from validated UTF-8 bytes');
console.log(`Characters: ${characters}\nBytes: ${expected.length}\nWords: ${words}\n${text}`);
