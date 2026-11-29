// Runs every quality gate and reports all failures together: `npm run check`.
// The git pre-commit hook and CI both run this, so a gate can't be forgotten.
//
// Thresholds live in the tools' own config files (eslint.config.mjs, .jscpd.json, knip.json,
// angular.json for coverage). Don't weaken them to make a change pass: fix the code, or ask.

import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Gates that only read the sources run in parallel; tests and the build run one after another. */
const PARALLEL = [
  { name: 'format', script: 'format:check' },
  { name: 'lint', script: 'lint' },
  { name: 'duplication', script: 'dup' },
  { name: 'dead code', script: 'deadcode' },
];
const SEQUENTIAL = [
  { name: 'tests + coverage', script: 'test:coverage' },
  { name: 'build', script: 'build' },
];

/**
 * Comments that switch a gate off for a block of code. ESLint ignores its own disable comments
 * (noInlineConfig); these are the other tools' equivalents.
 */
const SUPPRESSIONS = [
  /prettier-ignore/,
  /jscpd:ignore/,
  /(v8|c8|istanbul)\s+ignore/,
  /@knipignore/,
  /@ts-(ignore|nocheck|expect-error)/,
];

function run({ name, script }) {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn(`npm run -s ${script}`, {
      shell: true,
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    let output = '';
    child.stdout.on('data', (d) => (output += d));
    child.stderr.on('data', (d) => (output += d));
    child.on('close', (code) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(0);
      console.log(`${code === 0 ? 'PASS' : 'FAIL'}  ${name} (${seconds}s)`);
      resolve({ name, ok: code === 0, output });
    });
  });
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|html|css|mjs)$/.test(entry) ? [path] : [];
  });
}

function checkSuppressions() {
  const hits = [];
  for (const file of [...sourceFiles('src'), ...sourceFiles('scripts')]) {
    if (file.endsWith('check.mjs')) continue; // this file names the patterns
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (SUPPRESSIONS.some((p) => p.test(line))) {
          hits.push(`${relative('.', file)}:${i + 1}: ${line.trim()}`);
        }
      });
  }
  const ok = hits.length === 0;
  console.log(`${ok ? 'PASS' : 'FAIL'}  suppression comments`);
  return {
    name: 'suppression comments',
    ok,
    output: hits.join('\n') + '\nRemove these comments and fix what they hide.',
  };
}

const results = [checkSuppressions(), ...(await Promise.all(PARALLEL.map(run)))];
for (const step of SEQUENTIAL) results.push(await run(step));

const failed = results.filter((r) => !r.ok);
for (const f of failed) console.log(`\n──── ${f.name} ────\n${f.output.trim()}`);
console.log(
  failed.length === 0
    ? '\nAll gates passed.'
    : `\n${failed.length} gate(s) failed: ${failed.map((f) => f.name).join(', ')}.`,
);
process.exit(failed.length === 0 ? 0 : 1);
