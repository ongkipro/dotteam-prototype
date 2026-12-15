#!/usr/bin/env node
/**
 * Deterministic zero-dependency prototype assembler for DotTeam.
 *
 * Inputs (single source of truth — zero duplicated domain logic):
 *   - src/prototype/base-a1b-shell.html
 *   - src/prototype/work/work.css
 *   - src/prototype/work/work-i18n-en.js
 *   - src/prototype/work/work-i18n-id.js
 *   - src/prototype/work/work-data.js
 *   - src/prototype/work/work-core.js
 *   - src/prototype/work/work-views.js
 *   - src/prototype/work/work-detail.js
 *
 * Output:
 *   - dotteam-a1b.html (runnable integrated standalone prototype)
 *
 * Flags:
 *   --check   Verify dotteam-a1b.html matches deterministic assembly without writing.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SHELL_PATH = path.join(ROOT, 'src/prototype/base-a1b-shell.html');
const OUTPUT_PATH = path.join(ROOT, 'dotteam-a1b.html');

const SLOTS = [
  { marker: '/* __DOTTEAM_WORK_CSS__ */', file: 'src/prototype/work/work.css' },
  { marker: '/* __DOTTEAM_WORK_I18N_EN__ */', file: 'src/prototype/work/work-i18n-en.js' },
  { marker: '/* __DOTTEAM_WORK_I18N_ID__ */', file: 'src/prototype/work/work-i18n-id.js' },
  { marker: '/* __DOTTEAM_WORK_DATA__ */', file: 'src/prototype/work/work-data.js' },
  { marker: '/* __DOTTEAM_WORK_CORE__ */', file: 'src/prototype/work/work-core.js' },
  { marker: '/* __DOTTEAM_WORK_VIEWS__ */', file: 'src/prototype/work/work-views.js' },
  { marker: '/* __DOTTEAM_WORK_DETAIL__ */', file: 'src/prototype/work/work-detail.js' }
];

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function assemble() {
  if (!fs.existsSync(SHELL_PATH)) {
    throw new Error(`Missing base shell template: ${SHELL_PATH}`);
  }
  let output = fs.readFileSync(SHELL_PATH, 'utf8');
  const inputHashes = {
    'src/prototype/base-a1b-shell.html': sha256(output)
  };

  for (const slot of SLOTS) {
    const abs = path.join(ROOT, slot.file);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing source module: ${abs}`);
    }
    const occurrences = output.split(slot.marker).length - 1;
    if (occurrences !== 1) {
      throw new Error(`Marker ${slot.marker} expected exactly once in shell, found ${occurrences}`);
    }
    const snippet = fs.readFileSync(abs, 'utf8').replace(/\s+$/, '');
    inputHashes[slot.file] = sha256(snippet);
    output = output.replace(slot.marker, snippet);
  }

  // Ensure no unresolved markers remain.
  if (output.includes('__DOTTEAM_WORK_')) {
    throw new Error('Unresolved __DOTTEAM_WORK_* marker found in assembled output.');
  }

  return { output, inputHashes };
}

const checkMode = process.argv.includes('--check');
const { output, inputHashes } = assemble();
const outputHash = sha256(output);

if (checkMode) {
  if (!fs.existsSync(OUTPUT_PATH)) {
    console.error('CHECK FAILED: dotteam-a1b.html does not exist.');
    process.exit(1);
  }
  const existing = fs.readFileSync(OUTPUT_PATH, 'utf8');
  const existingHash = sha256(existing);
  if (existingHash !== outputHash) {
    console.error(`CHECK FAILED: dotteam-a1b.html (${existingHash}) diverges from deterministic assembly (${outputHash}).`);
    process.exit(1);
  }
  console.log(`ASSEMBLY CHECK OK: dotteam-a1b.html (${outputHash}, ${Buffer.byteLength(output, 'utf8')} bytes)`);
  process.exit(0);
}

fs.writeFileSync(OUTPUT_PATH, output, 'utf8');
console.log(JSON.stringify({
  status: 'ASSEMBLED',
  output: 'dotteam-a1b.html',
  bytes: Buffer.byteLength(output, 'utf8'),
  lines: output.split('\n').length,
  output_sha256: outputHash,
  inputs: inputHashes
}, null, 2));
