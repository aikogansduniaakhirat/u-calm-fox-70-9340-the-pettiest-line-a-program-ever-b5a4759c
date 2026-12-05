import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const expected = 'My phone warned me about low storage, then spent four minutes recording the inside of my pocket in 4K.';
const run = spawnSync(process.execPath, ['main.ts'], {
  encoding: 'utf8', env: { ...process.env, MAKEFUN_OUTPUT_DIR: 'out1' },
});
assert.equal(run.status, 0, run.stderr);
assert.deepEqual(readFileSync('out1/entry.txt'), Buffer.from(expected, 'utf8'));
assert.equal(run.stdout, `Characters: ${[...expected].length}\nBytes: ${Buffer.byteLength(expected)}\nWords: ${expected.split(/\s+/).length}\n${expected}\n`);
console.log('PASS: exact bytes, no trailing newline, and accurate printed counts');
