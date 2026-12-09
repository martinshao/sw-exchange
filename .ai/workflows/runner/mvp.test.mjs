import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, cp, rm, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { stringify } from 'yaml';
import { flow, definition, mvpRoot } from './mvp.mjs';
async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'exchange-mvp-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const path of [
    '.ai/workflows/runner/mvp.mjs',
    '.ai/workflows/runner/io.mjs',
    '.ai/workflows/runner/contracts.mjs',
    '.ai/workflows/nodes/mvp-plan.md',
    '.ai/workflows/nodes/mvp-implement.md',
  ]) {
    await mkdir(dirname(resolve(root, path)), { recursive: true });
    await cp(resolve(mvpRoot, path), resolve(root, path));
  }
  const config = await definition(mvpRoot);
  config.nodes[2].checks = [
    {
      id: 'tests',
      command: [process.execPath, '--test', 'tests/value.test.mjs'],
    },
  ];
  config.nodes[2].ui_checks = [];
  await mkdir(resolve(root, '.ai/workflows/definitions'), { recursive: true });
  await writeFile(
    resolve(root, '.ai/workflows/definitions/mvp.yaml'),
    stringify(config),
  );
  await writeFile(resolve(root, 'package.json'), '{}');
  await mkdir(resolve(root, 'src'));
  await mkdir(resolve(root, 'tests'));
  await mkdir(resolve(root, 'artifacts'));
  await writeFile(resolve(root, 'src/value.mjs'), 'export const value = 1;\n');
  await writeFile(
    resolve(root, 'tests/value.test.mjs'),
    "import {test} from 'node:test';import assert from 'node:assert/strict';import {value} from '../src/value.mjs';test('value',()=>assert.equal(value,1));\n",
  );
  await writeFile(resolve(root, 'artifacts/request.txt'), 'Change value to 2.');
  await flow(root, 'start', {
    id: 'MVP',
    requirement: 'artifacts/request.txt',
  });
  const complete = async (value) => {
    await writeFile(
      resolve(root, 'artifacts/result.json'),
      JSON.stringify(value),
    );
    return flow(root, 'complete', {
      id: 'MVP',
      result: 'artifacts/result.json',
    });
  };
  const plan = () =>
    complete({
      goal: 'Return value 2',
      scope: ['src/', 'tests/'],
      nonGoals: ['No UI'],
      acceptance: ['Exported value equals 2'],
      approach: 'Update constant and independent assertion',
    });
  const implement = async (broken = false) => {
    await writeFile(
      resolve(root, 'src/value.mjs'),
      `export const value = ${broken ? 3 : 2};\n`,
    );
    await writeFile(
      resolve(root, 'tests/value.test.mjs'),
      "import {test} from 'node:test';import assert from 'node:assert/strict';import {value} from '../src/value.mjs';test('value',()=>assert.equal(value,2));\n",
    );
    return complete({
      summary: 'Changed value and regression expectation',
      files: ['src/value.mjs', 'tests/value.test.mjs'],
      acceptanceEvidence: ['Independent test expects 2'],
    });
  };
  return {
    root,
    complete,
    plan,
    implement,
    run: () => flow(root, 'run', { id: 'MVP' }),
  };
}
test('three YAML nodes produce verified committable code without Git', async (t) => {
  const f = await fixture(t);
  assert.equal((await f.plan()).node, 'implement');
  assert.equal((await f.implement()).node, 'verify');
  const result = await f.run();
  assert.equal(result.status, 'ready-to-commit');
  assert.equal(result.report.checks[0].passed, true);
  assert.equal(result.report.committed, false);
  assert.deepEqual(result.report.files, [
    'src/value.mjs',
    'tests/value.test.mjs',
  ]);
});
test('failed actual checks cannot mark code ready; repair resumes implementation', async (t) => {
  const f = await fixture(t);
  await f.plan();
  await f.implement(true);
  await assert.rejects(f.run(), /Check failed/);
  assert.equal((await flow(f.root, 'status', { id: 'MVP' })).status, 'failed');
  await flow(f.root, 'repair', { id: 'MVP' });
  await f.implement();
  assert.equal((await f.run()).status, 'ready-to-commit');
});
test('cannot skip nodes or change code before planning', async (t) => {
  const f = await fixture(t);
  assert.equal((await f.run()).node, 'plan');
  await assert.rejects(
    flow(f.root, 'next', { id: 'MVP', node: 'verify' }),
    /not current/,
  );
  await writeFile(resolve(f.root, 'src/value.mjs'), 'changed');
  await assert.rejects(f.plan(), /before plan/);
});
test('scope and frozen plan are enforced', async (t) => {
  const f = await fixture(t);
  await f.plan();
  await writeFile(resolve(f.root, 'outside.txt'), 'outside');
  await assert.rejects(f.implement(), /Out-of-scope/);
  await rm(resolve(f.root, 'outside.txt'));
  const path = resolve(f.root, 'artifacts/workflows/runs/MVP/plan.json');
  const plan = JSON.parse(await readFile(path, 'utf8'));
  await writeFile(path, JSON.stringify({ ...plan, goal: 'Changed' }));
  await assert.rejects(f.run(), /Frozen plan/);
});
test('pause blocks progress and resume retains current node', async (t) => {
  const f = await fixture(t);
  await flow(f.root, 'pause', { id: 'MVP' });
  await assert.rejects(f.plan(), /paused/);
  await flow(f.root, 'resume', { id: 'MVP' });
  assert.equal((await f.plan()).node, 'implement');
});
test('changed code expires a successful verification', async (t) => {
  const f = await fixture(t);
  await f.plan();
  await f.implement();
  await f.run();
  await writeFile(
    resolve(f.root, 'src/value.mjs'),
    'export const value = 2; // changed\n',
  );
  assert.equal(
    (await flow(f.root, 'status', { id: 'MVP' })).status,
    'needs-verification',
  );
  assert.equal((await f.run()).status, 'ready-to-commit');
});
