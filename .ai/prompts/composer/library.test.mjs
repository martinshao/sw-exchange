import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  readFile,
  rm,
  symlink,
  access,
  cp,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  loadLibrary,
  composeTask,
  checkLibrary,
  parseYaml,
  readTask,
  writePrompt,
  projectRoot,
} from './library.mjs';
const library = await loadLibrary();
const sample = await readTask('.ai/prompts/examples/feature-development.json');

test('all registered scenarios and examples can be assembled', async () => {
  assert.deepEqual(await checkLibrary(library), {
    templates: 15,
    fixtures: 15,
    examples: 4,
  });
});
test('composition is deterministic and retains the seven task elements', async () => {
  const output = await composeTask(sample, library);
  assert.equal(output, await composeTask(sample, library));
  for (const name of [
    'Goal',
    'Context',
    'Scope',
    'Constraints',
    'Examples',
    'Verification',
    'Deliverables',
  ])
    assert.ok(output.includes(`## ${name}\n`));
  assert.ok(output.includes('feature-development@1.0.0'));
  assert.ok(output.includes(sample.inputs.acceptance_criteria));
});
test('missing and wrongly typed common inputs fail before producing a prompt', async () => {
  for (const field of [
    'goal',
    'context',
    'scope',
    'verification',
    'risk',
    'task_id',
  ]) {
    const task = structuredClone(sample);
    delete task[field];
    await assert.rejects(composeTask(task, library));
  }
  await assert.rejects(
    composeTask({ ...sample, scope: 'src' }, library),
    /scope/,
  );
  await assert.rejects(
    composeTask({ ...sample, unexpected: 'ignored?' }, library),
    /unknown fields/,
  );
});
test('each scenario rejects a missing scenario-specific input', async () => {
  const fixtures = JSON.parse(
    await readFile(
      resolve(projectRoot, '.ai/prompts/evaluation/fixtures.json'),
      'utf8',
    ),
  );
  for (const task of fixtures) {
    const entry = library.templates.get(task.template);
    for (const key of entry.required_inputs) {
      const invalid = structuredClone(task);
      delete invalid.inputs[key];
      await assert.rejects(composeTask(invalid, library), new RegExp(key));
    }
  }
});
test('unknown template and unknown scenario inputs are rejected', async () => {
  await assert.rejects(
    composeTask({ ...sample, template: 'not-found' }, library),
    /Unknown template/,
  );
  await assert.rejects(
    composeTask(
      { ...sample, inputs: { ...sample.inputs, typo: 'x' } },
      library,
    ),
    /Unknown scenario/,
  );
});
test('high risk selects controlled mode and cannot be downgraded', async () => {
  assert.match(
    await composeTask({ ...sample, risk: 'high' }, library),
    /SOP: controlled/,
  );
  await assert.rejects(
    composeTask({ ...sample, risk: 'high', mode: 'quick' }, library),
    /requires controlled/,
  );
});
test('read-only scenario keeps its access instruction even with a write-oriented task goal', async () => {
  const output = await composeTask(
    {
      ...sample,
      template: 'code-review',
      inputs: { review_target: 'src/domain/market/filter-markets.ts' },
      goal: '审核目标代码',
    },
    library,
  );
  assert.match(output, /Access: read-only/);
  assert.match(output, /本轮不得修改文件/);
});
test('user strings are interpolated once and are never treated as template code', async () => {
  const goal =
    '保留字面量 {{input.acceptance_criteria}}、`sample` 和 $(echo sample)';
  assert.ok((await composeTask({ ...sample, goal }, library)).includes(goal));
});
test('unknown, external, and missing related-file paths fail explicitly', async () => {
  for (const path of [
    '../../etc/passwd',
    '/etc/passwd',
    'src/missing-input.ts',
  ]) {
    await assert.rejects(
      composeTask({ ...sample, related_files: [path] }, library),
    );
  }
  await assert.rejects(
    composeTask({ ...sample, scope: ['../outside'] }, library),
    /Invalid repository/,
  );
});
test('YAML and JSON are supported; duplicate YAML keys and aliases are rejected', () => {
  assert.deepEqual(parseYaml('name: demo\nitems:\n  - one'), {
    name: 'demo',
    items: ['one'],
  });
  assert.deepEqual(parseYaml('{"name":"demo"}'), { name: 'demo' });
  assert.throws(() => parseYaml('name: one\nname: two'), /unique|duplicate/i);
  assert.throws(() => parseYaml('a: &a [one]\nb: *a'));
});
test('output is confined to artifacts/prompts and refuses to overwrite', async (t) => {
  const root = await mkdtemp(resolve(tmpdir(), 'exchange-prompts-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writePrompt('artifacts/prompts/example.md', 'sample\n', root);
  assert.equal(
    await readFile(resolve(root, 'artifacts/prompts/example.md'), 'utf8'),
    'sample\n',
  );
  await assert.rejects(
    writePrompt('artifacts/prompts/example.md', 'replacement', root),
    /EEXIST/,
  );
  for (const path of [
    'README.md',
    '../escape.md',
    'artifacts/prompts/task.json',
    'artifacts/prompts/../../src/file.md',
  ]) {
    await assert.rejects(writePrompt(path, 'sample', root));
  }
});
test('output rejects a redirected ancestor before creating any file', async (t) => {
  const root = await mkdtemp(resolve(tmpdir(), 'exchange-prompts-'));
  const external = await mkdtemp(
    resolve(tmpdir(), 'exchange-prompts-external-'),
  );
  t.after(() =>
    Promise.all([
      rm(root, { recursive: true, force: true }),
      rm(external, { recursive: true, force: true }),
    ]),
  );
  await symlink(external, resolve(root, 'artifacts'));
  await assert.rejects(
    writePrompt('artifacts/prompts/example.md', 'sample', root),
    /symlink/,
  );
  await assert.rejects(access(resolve(external, 'prompts')));
});
test('CLI reports invalid options and can run outside the repository cwd', () => {
  const cli = resolve(projectRoot, '.ai/prompts/composer/cli.mjs');
  const invalid = spawnSync(process.execPath, [cli, '--unknown'], {
    encoding: 'utf8',
  });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Unknown/);
  const composed = spawnSync(
    process.execPath,
    [cli, '--task', '.ai/prompts/examples/feature-development.json'],
    { cwd: tmpdir(), encoding: 'utf8' },
  );
  assert.equal(composed.status, 0, composed.stderr);
  assert.ok(composed.stdout.includes(sample.goal));
});

test('asset loading rejects metadata drift and unsupported template variables', async (t) => {
  const root = await mkdtemp(resolve(tmpdir(), 'exchange-prompt-assets-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await cp(resolve(projectRoot, '.ai/prompts'), resolve(root, '.ai/prompts'), {
    recursive: true,
  });
  const file = resolve(
    root,
    '.ai/prompts/templates/development/feature-development.md',
  );
  const original = await readFile(file, 'utf8');
  await writeFile(file, original.replace('version: 1.0.0', 'version: 9.0.0'));
  await assert.rejects(loadLibrary(root), /front matter mismatch/);
  await writeFile(file, original + '\n{{unknown-placeholder}}\n');
  await assert.rejects(loadLibrary(root), /variable mismatch/);
});
