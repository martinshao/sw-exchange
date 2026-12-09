import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { start, operate, rootDefault } from './engine.mjs';
import { git, readJson, digest } from './io.mjs';
import { validateSpec, validatePlan } from './contracts.mjs';

async function fixture(t, { push = true, mode = 'auto', checkpoints } = {}) {
  const dir = await mkdtemp(resolve(tmpdir(), 'exchange-workflow-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const root = resolve(dir, 'workspace'),
    remote = resolve(dir, 'remote.git');
  await mkdir(root);
  for (const path of ['.ai/workflows', '.ai/rules', '.ai/skills'])
    await cp(resolve(rootDefault, path), resolve(root, path), {
      recursive: true,
    });
  await writeFile(resolve(root, 'AGENTS.md'), 'Test project instructions.\n');
  await writeFile(resolve(root, 'package.json'), '{}\n');
  await writeFile(resolve(root, '.gitignore'), 'artifacts/\n');
  await mkdir(resolve(root, 'src'));
  await mkdir(resolve(root, 'tests'));
  await writeFile(
    resolve(root, 'src/greet.mjs'),
    "export const greet = name => 'Hi '+name;\n",
  );
  await writeFile(
    resolve(root, 'tests/greet.test.mjs'),
    "import {test} from 'node:test'; import assert from 'node:assert/strict'; import {greet} from '../src/greet.mjs'; test('greeting',()=>assert.equal(greet('Ada'),'Hi Ada'));\n",
  );
  let policy = await readFile(resolve(root, '.ai/rules/policy.yaml'), 'utf8');
  policy =
    policy.slice(0, policy.indexOf('required_gates:')) +
    'required_gates: [unit]\nui_gates: [unit]\n';
  await writeFile(resolve(root, '.ai/rules/policy.yaml'), policy);
  await writeFile(
    resolve(root, '.ai/workflows/gates/quality.yaml'),
    'schema_version: 1\nversion: 1.0.0\nchecks:\n  unit: [node, --test, tests/greet.test.mjs]\n',
  );
  git(root, ['init', '-b', 'main']);
  git(root, ['config', 'user.name', 'Workflow Test']);
  git(root, ['config', 'user.email', 'workflow-test@example.invalid']);
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'test baseline']);
  git(dir, ['init', '--bare', remote]);
  git(root, ['remote', 'add', 'origin', remote]);
  await mkdir(resolve(root, 'artifacts'), { recursive: true });
  await writeFile(
    resolve(root, 'artifacts/requirement.txt'),
    'Change greet(name) to return Hello followed by a space and the name; preserve input.',
  );
  const id = 'TEST001';
  await start(root, {
    id,
    requirement: 'artifacts/requirement.txt',
    push,
    mode,
    checkpoints,
  });
  const result = async (value) => {
    const path = 'artifacts/result.json';
    await writeFile(resolve(root, path), JSON.stringify(value));
    return operate(root, id, 'complete', { result: path });
  };
  const spec = {
    schemaVersion: 1,
    id: 'SPEC-' + id,
    revision: '1.0.0',
    goal: 'Return Hello greeting',
    risk: 'low',
    scope: ['src/', 'tests/'],
    nonGoals: ['No UI'],
    constraints: ['No dependencies'],
    exceptions: ['Preserve names as supplied'],
    risks: ['Existing expectation changes'],
    requirements: [
      { id: 'FR-001', text: 'Return Hello plus space plus supplied name' },
    ],
    acceptance: [
      {
        id: 'AC-001',
        requirementIds: ['FR-001'],
        given: 'name Ada',
        when: 'greet is called',
        then: 'returns Hello Ada',
        verification: 'node --test tests/greet.test.mjs',
      },
    ],
    openQuestions: [],
  };
  const analyze = () =>
    result({
      summary: 'Greeting change',
      currentBehavior: 'Hi prefix',
      targetBehavior: 'Hello prefix',
      sourceFiles: ['src/greet.mjs'],
      questions: [],
    });
  const plan = () =>
    result({
      specDigest: digest(spec),
      design: 'Replace only the prefix',
      decisions: ['Preserve input'],
      tasks: [
        {
          id: 'TASK-001',
          title: 'Update prefix and regression expectation',
          requirementIds: ['FR-001'],
          acceptanceIds: ['AC-001'],
          dependsOn: [],
          files: ['src/greet.mjs', 'tests/greet.test.mjs'],
          verification: ['Run greeting test'],
        },
      ],
    });
  const implement = async ({ broken = false } = {}) => {
    await writeFile(
      resolve(root, 'src/greet.mjs'),
      `export const greet = name => '${broken ? 'Broken' : 'Hello'} '+name;\n`,
    );
    await writeFile(
      resolve(root, 'tests/greet.test.mjs'),
      "import {test} from 'node:test'; import assert from 'node:assert/strict'; import {greet} from '../src/greet.mjs'; test('greeting',()=>assert.equal(greet('Ada'),'Hello Ada'));\n",
    );
    return result({
      specDigest: digest(spec),
      summary: 'Updated prefix with acceptance regression',
      completedTaskIds: ['TASK-001'],
      traceability: [
        {
          acceptanceId: 'AC-001',
          files: ['src/greet.mjs'],
          tests: ['tests/greet.test.mjs'],
          evidence: 'Expected greeting comes from FR-001',
        },
      ],
    });
  };
  const review = async () => {
    const packet = await operate(root, id, 'next');
    return result({
      specDigest: packet.specDigest,
      candidateDigest: packet.candidateDigest,
      reviewer: 'test-driver',
      reviewerType: 'agent',
      accepted: true,
      findings: [],
      acceptanceEvidence: [
        {
          acceptanceId: 'AC-001',
          evidence: 'Actual unit gate passed and prefix matches requirement',
        },
      ],
      remainingRisks: [],
    });
  };
  const prepare = async () => {
    await analyze();
    await result(spec);
    await plan();
    return operate(root, id, 'advance');
  };
  return {
    root,
    remote,
    id,
    spec,
    result,
    analyze,
    plan,
    implement,
    review,
    prepare,
    advance: () => operate(root, id, 'advance'),
  };
}
test('requirement through analysis/spec/plan/code/check/review/commit and real local bare-remote push', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement();
  await f.advance();
  await f.review();
  const done = await f.advance();
  assert.equal(done.stage, 'complete');
  assert.equal(done.delivery.pushed, true);
  assert.equal(
    git(f.root, [
      'ls-remote',
      '--heads',
      'origin',
      'refs/heads/feat/test001',
    ]).split(/\s+/)[0],
    done.delivery.commitSha,
  );
  assert.equal(git(f.root, ['status', '--porcelain']), '');
  const count = git(f.root, ['rev-list', '--count', 'HEAD']);
  await f.advance();
  assert.equal(git(f.root, ['rev-list', '--count', 'HEAD']), count);
});
test('analysis can begin without Git; prepare blocks before implementation', async (t) => {
  const f = await fixture(t);
  await rm(resolve(f.root, '.git'), { recursive: true });
  await f.analyze();
  await f.result(f.spec);
  await f.plan();
  await assert.rejects(f.advance(), /Git failed/);
  assert.equal((await operate(f.root, f.id, 'status')).stage, 'prepare');
});
test('failed checks persist logs and repair invalidates evidence', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement({ broken: true });
  await assert.rejects(f.advance(), /Quality gate failed/);
  const state = await readJson(
    resolve(f.root, 'artifacts/workflows/runs/TEST001/state.json'),
  );
  assert.equal(state.status, 'failed');
  assert.equal(state.verification.passed, false);
  const repaired = await operate(f.root, f.id, 'repair');
  assert.equal(repaired.stage, 'implement');
  await f.implement();
  await f.advance();
  await f.review();
  assert.equal((await f.advance()).delivery.pushed, true);
});
test('candidate changes after verification invalidate review/delivery', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement();
  await f.advance();
  await f.review();
  await writeFile(
    resolve(f.root, 'src/greet.mjs'),
    "export const greet = () => 'changed';\n",
  );
  await assert.rejects(f.advance(), /stale/);
  assert.equal(git(f.root, ['rev-list', '--count', 'HEAD']), '1');
});
test('out-of-scope and protected changes cannot pass implementation', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await writeFile(resolve(f.root, 'outside.txt'), 'outside');
  await assert.rejects(f.implement(), /Out-of-scope/);
  await rm(resolve(f.root, 'outside.txt'));
  await writeFile(resolve(f.root, 'AGENTS.md'), 'changed policy');
  await assert.rejects(f.implement(), /changed since start/);
});
test('dirty user work is preserved and prevents branch creation', async (t) => {
  const f = await fixture(t);
  await f.analyze();
  await f.result(f.spec);
  await f.plan();
  await writeFile(resolve(f.root, 'personal.txt'), 'user work');
  await assert.rejects(f.advance(), /clean/);
  assert.equal(
    await readFile(resolve(f.root, 'personal.txt'), 'utf8'),
    'user work',
  );
  assert.equal(git(f.root, ['branch', '--show-current']), 'main');
});
test('frozen spec mutation is detected', async (t) => {
  const f = await fixture(t);
  await f.analyze();
  await f.result(f.spec);
  const state = await readJson(
    resolve(f.root, 'artifacts/workflows/runs/TEST001/state.json'),
  );
  await writeFile(
    resolve(f.root, state.outputs.specify.path),
    JSON.stringify({ ...f.spec, goal: 'different' }),
  );
  await assert.rejects(f.plan(), /Frozen specify/);
});
test('branch collision and repeated start cannot overwrite existing work', async (t) => {
  const f = await fixture(t);
  await assert.rejects(
    start(f.root, { id: f.id, requirement: 'artifacts/requirement.txt' }),
    /already exists/,
  );
  git(f.root, ['branch', 'feat/test001']);
  await f.analyze();
  await f.result(f.spec);
  await f.plan();
  await assert.rejects(f.advance(), /already exists/);
});
test('push failure resumes the same commit instead of committing twice', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement();
  await f.advance();
  await f.review();
  await writeFile(
    resolve(f.remote, 'hooks/pre-receive'),
    '#!/bin/sh\nexit 1\n',
    { mode: 0o755 },
  );
  await assert.rejects(f.advance(), /Git failed \(push\)/);
  const sha = git(f.root, ['rev-parse', 'HEAD']);
  await rm(resolve(f.remote, 'hooks/pre-receive'));
  const done = await f.advance();
  assert.equal(done.delivery.commitSha, sha);
  assert.equal(done.delivery.pushed, true);
  assert.equal(git(f.root, ['rev-list', '--count', 'HEAD']), '2');
});
test('changed push URL cannot silently redirect delivery', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement();
  await f.advance();
  await f.review();
  git(f.root, [
    'remote',
    'set-url',
    '--push',
    'origin',
    f.remote + '-different',
  ]);
  await assert.rejects(f.advance(), /Push target changed/);
});
test('a blocking review cannot advance and repair budget is bounded', async (t) => {
  const f = await fixture(t);
  await f.prepare();
  await f.implement();
  await f.advance();
  const p = await operate(f.root, f.id, 'next');
  await assert.rejects(
    f.result({
      specDigest: p.specDigest,
      candidateDigest: p.candidateDigest,
      reviewer: 'agent',
      reviewerType: 'agent',
      accepted: true,
      findings: [
        { id: 'R1', severity: 'high', resolved: false, evidence: 'bug' },
      ],
      acceptanceEvidence: [{ acceptanceId: 'AC-001', evidence: 'unit' }],
      remainingRisks: [],
    }),
    /blocking/,
  );
  for (let i = 0; i < 3; i++) await operate(f.root, f.id, 'repair');
  await assert.rejects(operate(f.root, f.id, 'repair'), /budget/);
});
test('specs need traceable complete acceptance and plans reject dependency cycles', async (t) => {
  const f = await fixture(t);
  assert.throws(
    () => validateSpec({ ...f.spec, openQuestions: ['Unknown rule'] }),
    /Unresolved/,
  );
  assert.throws(
    () =>
      validateSpec({
        ...f.spec,
        requirements: [
          ...f.spec.requirements,
          { id: 'FR-002', text: 'missing criterion' },
        ],
      }),
    /Every requirement/,
  );
  const task = {
    id: 'TASK-001',
    title: 'task',
    requirementIds: ['FR-001'],
    acceptanceIds: ['AC-001'],
    files: ['src/greet.mjs'],
    verification: ['test'],
    dependsOn: ['TASK-002'],
  };
  assert.throws(
    () =>
      validatePlan(
        {
          specDigest: digest(f.spec),
          design: 'design',
          decisions: ['decision'],
          tasks: [task, { ...task, id: 'TASK-002', dependsOn: ['TASK-001'] }],
        },
        f.spec,
        digest(f.spec),
      ),
    /cycle/,
  );
});
