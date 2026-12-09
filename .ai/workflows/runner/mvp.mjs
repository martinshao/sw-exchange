import { readFile, readdir, lstat, writeFile, mkdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';
import {
  atomicJson,
  readJson,
  safePath,
  digest,
  command,
  inScope,
  withLock,
} from './io.mjs';
import { assert } from './contracts.mjs';

export const mvpRoot = fileURLToPath(new URL('../../../', import.meta.url));
const excluded = new Set([
  'node_modules',
  '.git',
  '.next',
  '.pnpm-store',
  'artifacts',
  'metrics',
  'test-results',
  'playwright-report',
  '.aws',
  '.codex',
  '.agents',
  '.DS_Store',
]);
const texts = (value) =>
  Array.isArray(value) &&
  value.every((item) => typeof item === 'string' && item.trim());
const text = (value) => typeof value === 'string' && value.trim();
async function tree(root, dir = root, result = {}) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (
      excluded.has(entry.name) ||
      entry.name.endsWith('.tsbuildinfo') ||
      entry.name.startsWith('.env')
    )
      continue;
    const path = resolve(dir, entry.name);
    assert(
      !entry.isSymbolicLink(),
      `Unsupported source symlink: ${entry.name}`,
    );
    if (entry.isDirectory()) await tree(root, path, result);
    else if (entry.isFile())
      result[relative(root, path)] = digest(await readFile(path));
  }
  return result;
}
const diff = (base, current) =>
  [...new Set([...Object.keys(base), ...Object.keys(current)])]
    .filter((path) => base[path] !== current[path])
    .sort();
export async function definition(root) {
  const doc = parseDocument(
    await readFile(resolve(root, '.ai/workflows/definitions/mvp.yaml'), 'utf8'),
    { uniqueKeys: true },
  );
  assert(!doc.errors.length, 'Invalid workflow YAML');
  const value = doc.toJS({ maxAliasCount: 0 });
  assert(
    value.schema_version === 1 &&
      Array.isArray(value.nodes) &&
      value.nodes.length === 3,
    'Invalid MVP definition',
  );
  for (let i = 0; i < 3; i++) {
    const node = value.nodes[i];
    assert(
      node.id === ['plan', 'implement', 'verify'][i] &&
        node.type === (i < 2 ? 'agent' : 'automated'),
      'Unsupported MVP topology',
    );
    assert(
      JSON.stringify(node.depends_on) ===
        JSON.stringify(i ? [value.nodes[i - 1].id] : []),
      'Invalid node dependencies',
    );
    if (i < 2) await readFile(await safePath(root, node.instructions));
    else
      for (const check of [...node.checks, ...node.ui_checks])
        assert(
          /^[a-z][a-z0-9-]*$/.test(check.id) &&
            texts(check.command) &&
            check.command.length,
          'Invalid check command',
        );
  }
  return value;
}
async function configDigest(root, config) {
  const files = [
    '.ai/workflows/definitions/mvp.yaml',
    '.ai/workflows/runner/mvp.mjs',
    '.ai/workflows/runner/io.mjs',
    '.ai/workflows/runner/contracts.mjs',
    'package.json',
    ...config.nodes.filter((n) => n.instructions).map((n) => n.instructions),
  ];
  return digest(
    await Promise.all(
      files.map(async (path) => [
        path,
        digest(await readFile(await safePath(root, path))),
      ]),
    ),
  );
}
function packet(id, state, config) {
  const node = config.nodes[state.index];
  return {
    id,
    status: state.status,
    paused: state.paused,
    node: node?.id ?? 'done',
    requirement: `artifacts/workflows/runs/${id}/requirement.txt`,
    plan: state.plan ?? null,
    instructions: node?.instructions ?? null,
    outputTemplate:
      node?.id === 'plan'
        ? { goal: '', scope: [], nonGoals: [], acceptance: [], approach: '' }
        : node?.id === 'implement'
          ? { summary: '', files: [], acceptanceEvidence: [] }
          : null,
    action: state.paused
      ? `pnpm flow -- resume --id ${id}`
      : !node
        ? 'Review the code and delivery.json; commit when desired'
        : node.type === 'agent'
          ? 'Current Agent performs this node, then pnpm flow -- complete --id ' +
            id +
            ' --result <JSON>'
          : 'pnpm flow -- run --id ' + id,
    lastError: state.lastError ?? null,
    report: state.report ?? null,
  };
}
export async function flow(root, action, options = {}) {
  const config = await definition(root);
  if (action === 'check')
    return {
      id: config.id,
      nodes: config.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        depends_on: n.depends_on,
      })),
      valid: true,
    };
  const id = options.id;
  assert(
    typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id),
    'Invalid run id',
  );
  return withLock(root, id, async (dir) => {
    const path = resolve(dir, 'mvp-state.json');
    if (action === 'start') {
      try {
        await lstat(path);
        throw new Error('Run already exists; use next');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      const requirement = await readFile(
        await safePath(root, options.requirement),
        'utf8',
      );
      assert(requirement.trim(), 'Empty requirement');
      // Share the existing ignored run storage and lock, but never overwrite an advanced run.
      try {
        await lstat(resolve(dir, 'state.json'));
        throw new Error('ID belongs to an advanced run; choose another ID');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      await writeFile(resolve(dir, 'requirement.txt'), requirement, {
        flag: 'wx',
      });
      await mkdir(resolve(dir, 'staging'), { recursive: true });
      const state = {
        version: 1,
        index: 0,
        status: 'waiting-agent',
        paused: false,
        requirementDigest: digest(requirement),
        configDigest: await configDigest(root, config),
        baseline: await tree(root),
        repairs: 0,
      };
      await atomicJson(path, state);
      return packet(id, state, config);
    }
    const state = await readJson(path);
    assert(
      state.configDigest === (await configDigest(root, config)),
      'Workflow/check configuration changed; start a new run',
    );
    assert(
      state.requirementDigest ===
        digest(await readFile(resolve(dir, 'requirement.txt'))),
      'Requirement changed; start a new run',
    );
    if (options.node)
      assert(
        config.nodes[state.index]?.id === options.node,
        'Requested node is not current',
      );
    if (action === 'pause' || action === 'resume') {
      state.paused = action === 'pause';
      await atomicJson(path, state);
      return packet(id, state, config);
    }
    if (state.plan)
      assert(
        digest(await readJson(resolve(dir, 'plan.json'))) ===
          digest(state.plan),
        'Frozen plan changed',
      );
    let current = await tree(root);
    let changed = diff(state.baseline, current);
    if (state.plan) {
      for (const file of changed)
        assert(inScope(file, state.plan.scope), `Out-of-scope change: ${file}`);
    }
    if (
      state.status === 'ready-to-commit' &&
      digest(current) !== state.report.candidateDigest
    ) {
      state.index = 2;
      state.status = 'needs-verification';
      state.lastError = 'Code changed after verification';
      await atomicJson(path, state);
    }
    if (action === 'status' || action === 'next')
      return packet(id, state, config);
    assert(!state.paused, 'Workflow is paused');
    if (action === 'repair') {
      assert(
        state.index >= 1 && state.repairs < 3,
        'No implementation to repair or budget exhausted',
      );
      state.index = 1;
      state.status = 'waiting-agent';
      state.report = null;
      state.repairs++;
      state.lastError = null;
      await atomicJson(path, state);
      return packet(id, state, config);
    }
    if (state.index === 3) return packet(id, state, config);
    const node = config.nodes[state.index];
    try {
      if (action === 'complete') {
        assert(node.type === 'agent', 'Use run for verify');
        const value = await readJson(await safePath(root, options.result));
        if (node.id === 'plan') {
          assert(
            text(value.goal) &&
              text(value.approach) &&
              texts(value.scope) &&
              value.scope.length &&
              texts(value.acceptance) &&
              value.acceptance.length &&
              texts(value.nonGoals),
            'Invalid plan',
          );
          assert(
            changed.length === 0,
            'Do not change code before plan completes',
          );
          for (const scope of value.scope) {
            assert(
              (await safePath(root, scope)) !== root,
              'Scope cannot be repository root',
            );
            assert(
              inScope(scope, [
                'src',
                'tests',
                'docs',
                'public',
                'mocks',
                'README.md',
              ]),
              'MVP supports application/doc tasks, not workflow maintenance',
            );
          }
          state.plan = value;
          await atomicJson(resolve(dir, 'plan.json'), value);
        } else {
          assert(
            text(value.summary) &&
              texts(value.files) &&
              value.files.length &&
              texts(value.acceptanceEvidence) &&
              value.acceptanceEvidence.length === state.plan.acceptance.length,
            'Invalid implementation result',
          );
          assert(
            changed.length > 0 &&
              JSON.stringify([...new Set(value.files)].sort()) ===
                JSON.stringify(changed),
            'Implementation files must match actual changed files',
          );
          state.implementation = value;
          await atomicJson(resolve(dir, 'implementation.json'), value);
        }
        state.index++;
        state.status = state.index === 2 ? 'ready-to-verify' : 'waiting-agent';
      } else {
        assert(action === 'run', 'Unknown action');
        if (node.type === 'agent') return packet(id, state, config);
        assert(
          JSON.stringify([...state.implementation.files].sort()) ===
            JSON.stringify(changed),
          'Changed file list differs; repair and update implementation result',
        );
        const before = digest(current);
        const checks = [...node.checks];
        if (
          changed.some(
            (p) => /\.(tsx|jsx|css)$/.test(p) || p.startsWith('src/app/'),
          )
        )
          checks.push(...node.ui_checks);
        const results = [];
        for (const check of checks) {
          const result = command(root, check.command, 180000);
          await atomicJson(resolve(dir, `checks/mvp-${check.id}.json`), {
            ...result,
            candidateDigest: before,
          });
          results.push({
            id: check.id,
            status: result.status,
            passed: result.status === 0 && !result.error,
          });
          assert(
            results.at(-1).passed,
            `Check failed: ${check.id}; see artifacts/workflows/runs/${id}/checks/mvp-${check.id}.json`,
          );
        }
        current = await tree(root);
        assert(
          digest(current) === before,
          'Checks modified source files; review and re-verify',
        );
        state.report = {
          candidateDigest: before,
          files: changed,
          acceptance: state.plan.acceptance,
          checks: results,
          verifiedAt: new Date().toISOString(),
          committed: false,
          pushed: false,
        };
        state.index = 3;
        state.status = 'ready-to-commit';
        await atomicJson(resolve(dir, 'delivery.json'), state.report);
      }
      state.lastError = null;
      await atomicJson(path, state);
      return packet(id, state, config);
    } catch (error) {
      state.status = 'failed';
      state.lastError = error.message;
      await atomicJson(path, state);
      throw error;
    }
  });
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const args = process.argv.slice(2);
    if (args[0] === '--') args.shift();
    const action = args.shift();
    const options = {};
    if (!action || action === '--help')
      console.log(
        'pnpm flow -- start --id ID --requirement file\nnext/status/complete --result file/run/repair/pause/resume --id ID\ncheck\n--root <isolated workspace> --node <current node>',
      );
    else {
      for (let i = 0; i < args.length; i += 2) {
        const key = args[i];
        assert(
          ['--id', '--requirement', '--result', '--root', '--node'].includes(
            key,
          ) &&
            args[i + 1] &&
            !Object.hasOwn(options, key.slice(2)),
          'Invalid CLI option',
        );
        options[key.slice(2)] = args[i + 1];
      }
      assert(
        [
          'start',
          'next',
          'status',
          'complete',
          'run',
          'repair',
          'pause',
          'resume',
          'check',
        ].includes(action),
        'Unknown action',
      );
      console.log(
        JSON.stringify(
          await flow(
            options.root ? resolve(options.root) : mvpRoot,
            action,
            options,
          ),
          null,
          2,
        ),
      );
    }
  } catch (error) {
    console.error(`Flow: ${error.message}`);
    process.exitCode = 1;
  }
}
