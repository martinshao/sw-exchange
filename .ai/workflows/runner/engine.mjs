import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';
import { format } from 'prettier';
import {
  stages,
  assert,
  validateAnalysis,
  validateSpec,
  validatePlan,
  validateImplementation,
  validateReview,
  templateFor,
} from './contracts.mjs';
import {
  digest,
  readJson,
  atomicJson,
  safePath,
  command,
  git,
  gitRoot,
  head,
  branch,
  snapshot,
  changedFiles,
  inScope,
  filesUnder,
  withLock,
} from './io.mjs';

export const rootDefault = fileURLToPath(new URL('../../../', import.meta.url));
const yaml = (source) => {
  const doc = parseDocument(source, { uniqueKeys: true });
  assert(!doc.errors.length, doc.errors.map((e) => e.message).join('; '));
  return doc.toJS({ maxAliasCount: 0 });
};
export async function loadConfig(root = rootDefault, kind = 'feature') {
  assert(
    ['feature', 'bugfix', 'refactor'].includes(kind),
    'Unknown workflow kind',
  );
  const definition = await readJson(
    resolve(root, `.ai/workflows/definitions/${kind}.json`),
  );
  const policy = yaml(
    await readFile(resolve(root, '.ai/rules/policy.yaml'), 'utf8'),
  );
  const gates = yaml(
    await readFile(resolve(root, '.ai/workflows/gates/quality.yaml'), 'utf8'),
  );
  assert(
    definition.schema_version === 1 &&
      definition.id === kind &&
      definition.version === '1.0.0',
    'Invalid definition',
  );
  assert(
    definition.stages.length === stages.length &&
      definition.stages.every(
        (s, i) =>
          s.id === stages[i] &&
          s.type ===
            (['prepare', 'verify', 'deliver'].includes(s.id)
              ? 'automated'
              : 'agent'),
      ),
    'Unsupported stage contract',
  );
  assert(
    policy.schema_version === 1 &&
      Number.isInteger(policy.max_repairs) &&
      policy.max_repairs >= 0 &&
      Number.isInteger(policy.command_timeout_ms) &&
      policy.command_timeout_ms > 0,
    'Invalid policy',
  );
  assert(
    gates.schema_version === 1 &&
      gates.checks &&
      Array.isArray(policy.required_gates) &&
      policy.required_gates.length > 0 &&
      Array.isArray(policy.ui_gates),
    'Invalid gates',
  );
  for (const key of [...policy.required_gates, ...policy.ui_gates])
    assert(
      Array.isArray(gates.checks[key]) &&
        gates.checks[key].length > 0 &&
        gates.checks[key].every((v) => typeof v === 'string'),
      'Unknown/invalid required gate',
    );
  assert(Array.isArray(policy.protected_paths), 'Missing protected paths');
  for (const stage of definition.stages.filter((s) => s.type === 'agent')) {
    assert(/^[a-z-]+$/.test(stage.skill), 'Invalid skill path');
    const skill = await readFile(
      await safePath(root, `.ai/skills/${stage.skill}/SKILL.md`),
      'utf8',
    );
    assert(
      skill.startsWith('---\n') && skill.includes('description:'),
      'Invalid Skill metadata',
    );
    await readFile(await safePath(root, `.ai/workflows/nodes/${stage.id}.md`));
  }
  const skillNames = [
    'deliver-requirement',
    'requirement-analysis',
    'spec-design',
    'react-implementation',
    'verification-review',
    'git-delivery',
    'sw-plan',
    'sw-run',
    'sw-status',
  ];
  for (const name of skillNames) {
    const source = await readFile(
      await safePath(root, `.ai/skills/${name}/SKILL.md`),
      'utf8',
    );
    const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
    assert(match, `Invalid skill front matter: ${name}`);
    const metadata = yaml(match[1]);
    assert(
      metadata &&
        metadata.name === name &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) &&
        name.length <= 64,
      `Invalid skill name: ${name}`,
    );
    assert(
      Object.keys(metadata).every((key) =>
        [
          'name',
          'description',
          'license',
          'allowed-tools',
          'metadata',
        ].includes(key),
      ),
      `Unsupported Skill metadata: ${name}`,
    );
    assert(
      typeof metadata.description === 'string' &&
        metadata.description.trim().length > 0 &&
        metadata.description.length <= 1024 &&
        !/[<>]/.test(metadata.description) &&
        !source.includes('[TODO:'),
      `Unfinished or invalid skill description: ${name}`,
    );
  }
  const controls = [
    ...(await filesUnder(root, '.ai/rules')),
    ...(await filesUnder(root, '.ai/workflows')),
    ...(await filesUnder(root, '.ai/skills')),
    'package.json',
    '.gitignore',
    'AGENTS.md',
  ];
  const fingerprint = [];
  for (const path of controls.sort())
    fingerprint.push([
      path,
      digest(await readFile(await safePath(root, path))),
    ]);
  return { root, definition, policy, gates, digest: digest(fingerprint) };
}
const validId = (id) =>
  assert(
    typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id),
    'Invalid workflow ID',
  );
const stateFile = (dir) => resolve(dir, 'state.json');
const currentStage = (state) => stages[state.index] ?? 'complete';
const now = () => new Date().toISOString();
async function save(dir, state, event) {
  if (event)
    state.history.push({ at: now(), stage: currentStage(state), ...event });
  await atomicJson(stateFile(dir), state);
  const stage = currentStage(state);
  const planning =
    state.index < 3
      ? state.pendingCheckpoint
        ? 'REVIEWING'
        : 'DRAFT'
      : state.index === 3 && state.pendingCheckpoint?.stage === 'plan'
        ? 'REVIEWING'
        : 'READY_TO_RUN';
  const lines = [
    `# Workflow ${state.id}`,
    '',
    `- 模式：${state.mode ?? 'auto'}`,
    `- 当前节点：${stage}`,
    `- 状态：${state.status}`,
    `- 规格摘要：${state.specDigest ?? '未冻结'}`,
    `- 候选摘要：${state.verification?.candidateDigest ?? '未验证'}`,
    `- 任务分支：${state.branch}`,
    '',
    '## 阶段产物',
    '',
    ...Object.entries(state.outputs).map(
      ([name, item]) => `- ${name}: ${item.path} (${item.digest})`,
    ),
    '',
    '## 下一步',
    '',
    state.pendingCheckpoint
      ? `人工审查后：pnpm workflow -- approve --id ${state.id} --digest ${state.pendingCheckpoint.digest}`
      : state.status === 'paused'
        ? `pnpm workflow -- resume --id ${state.id}`
        : `pnpm workflow -- next --id ${state.id}`,
    '',
    '此文件为 Runner 从 state.json 生成的只读视图，不能编辑它来推进流程。',
  ];
  await writeFile(resolve(dir, 'HANDOFF.md'), lines.join('\n') + '\n');
  await writeFile(
    resolve(dir, 'PLAN_STATE.md'),
    `# 规划视图\n\n状态：${planning}\n来源：state.json\n`,
  );
  await writeFile(
    resolve(dir, 'RUN_STATE.md'),
    `# 执行视图\n\n节点：${state.index < 3 ? 'IDLE' : stage}\n状态：${state.status}\n来源：state.json\n`,
  );
}
async function output(root, state, name) {
  const item = state.outputs[name];
  assert(item, `Missing ${name} artifact`);
  const value = await readJson(await safePath(root, item.path));
  assert(
    digest(value) === item.digest,
    `Frozen ${name} artifact changed; use revise/repair`,
  );
  return value;
}
async function validateState(root, dir, state, config) {
  assert(
    state.schemaVersion === 1 && config.digest === state.controlDigest,
    'Workflow/rules/gates changed since start; start a new run after reviewing changes',
  );
  assert(
    digest(await readFile(resolve(dir, 'requirement.txt'))) ===
      state.requirementDigest,
    'Requirement source changed; use revise',
  );
  for (const name of Object.keys(state.outputs))
    await output(root, state, name);
  if (state.exported) {
    const spec = await output(root, state, 'specify'),
      plan = await output(root, state, 'plan');
    assert(
      digest(
        await readJson(
          await safePath(root, `specs/features/${state.id}/spec.json`),
        ),
      ) === digest(spec),
      'Versioned spec changed; use revise',
    );
    assert(
      digest(
        await readJson(
          await safePath(root, `specs/features/${state.id}/plan.json`),
        ),
      ) === digest(plan),
      'Versioned plan changed; use revise',
    );
  }
}
function blockedPath(path, policy) {
  return (
    path
      .split('/')
      .some(
        (part) =>
          ['node_modules', '.next', 'artifacts', '.git'].includes(part) ||
          (part.startsWith('.env') && part !== '.env.example'),
      ) || inScope(path, policy.protected_paths)
  );
}
async function scopeCheck(root, state, config) {
  const spec = await output(root, state, 'specify');
  const files = await changedFiles(root, state.baseSha);
  for (const path of files) {
    await safePath(root, path);
    assert(!blockedPath(path, config.policy), `Protected change: ${path}`);
    assert(
      inScope(path, [...spec.scope, `specs/features/${state.id}`]),
      `Out-of-scope change: ${path}`,
    );
  }
  return files;
}
function assertBranch(root, state, allowCommit = false) {
  assert(branch(root) === state.branch, 'Task branch changed');
  assert(
    head(root) ===
      (allowCommit && state.delivery?.commitSha
        ? state.delivery.commitSha
        : state.baseSha),
    'Git HEAD changed outside this workflow',
  );
}
async function verifyBound(root, state, config) {
  assertBranch(root, state, true);
  await scopeCheck(root, state, config);
  const current = await snapshot(root);
  assert(
    state.verification?.passed === true &&
      current.digest === state.verification.candidateDigest &&
      state.verification.specDigest === state.specDigest,
    'Verification is missing or stale',
  );
  return current;
}
function nextPacket(root, dir, state, config) {
  const stage = currentStage(state);
  const node = config.definition.stages[state.index];
  return {
    runId: state.id,
    status: state.status,
    stage,
    phase: state.index < 3 ? 'planning' : 'execution',
    mode: state.mode ?? 'auto',
    checkpoints: state.checkpoints ?? [],
    pendingCheckpoint: state.pendingCheckpoint ?? null,
    handoff: relative(root, resolve(dir, 'HANDOFF.md')),
    attempt: state.repairs + 1,
    requirement: relative(root, resolve(dir, 'requirement.txt')),
    kind: state.kind,
    git: {
      branch: state.branch,
      baseSha: state.baseSha ?? null,
      remote: state.remote,
      pushRequested: state.push,
    },
    inputs: state.outputs,
    specDigest: state.specDigest ?? null,
    candidateDigest: state.verification?.candidateDigest ?? null,
    rules: [
      '.ai/rules/README.md',
      '.ai/rules/architecture.md',
      '.ai/rules/spec-governance.md',
      '.ai/rules/delivery.md',
    ],
    skill: node?.skill
      ? `.ai/skills/${node.skill}/SKILL.md`
      : stage === 'complete'
        ? null
        : '.ai/skills/git-delivery/SKILL.md',
    instructions:
      node?.type === 'agent' ? `.ai/workflows/nodes/${stage}.md` : null,
    outputTemplate: templateFor(
      stage,
      state.id,
      state.specDigest,
      state.verification?.candidateDigest,
    ),
    writeResultUnder: relative(root, resolve(dir, 'staging')),
    action:
      state.status === 'paused'
        ? `pnpm workflow -- resume --id ${state.id}`
        : state.pendingCheckpoint
          ? `Review artifacts, then: pnpm workflow -- approve --id ${state.id} --digest ${state.pendingCheckpoint.digest}`
          : stage === 'complete'
            ? 'Read delivery receipt'
            : node.type === 'agent'
              ? `Complete agent work, then: pnpm workflow -- complete --id ${state.id} --result <repository-relative JSON>`
              : `pnpm workflow -- advance --id ${state.id}`,
    lastError: state.lastError ?? null,
    delivery: state.delivery ?? null,
  };
}
export async function start(root, options) {
  validId(options.id);
  const mode = options.mode ?? 'manual';
  assert(['manual', 'auto'].includes(mode), 'mode must be manual or auto');
  const checkpoints = options.checkpoints ? options.checkpoints.split(',') : [];
  assert(
    checkpoints.every((stage) => stages.includes(stage) && stage !== 'deliver'),
    'Invalid checkpoint list; deliver is triggered explicitly after review',
  );
  const kind = options.kind ?? 'feature';
  const config = await loadConfig(root, kind);
  const requirement = await readFile(
    await safePath(root, options.requirement),
    'utf8',
  );
  assert(requirement.trim(), 'Requirement cannot be empty');
  const taskBranch =
    options.branch ??
    `${{ feature: 'feat', bugfix: 'fix', refactor: 'refactor' }[kind]}/${options.id.toLowerCase().replaceAll('_', '-')}`;
  assert(
    /^(feat|fix|refactor|chore)\/[a-z0-9][a-z0-9-]{0,90}$/.test(taskBranch),
    'Use a new named task branch',
  );
  const remote = options.remote ?? 'origin';
  assert(
    /^[A-Za-z][A-Za-z0-9_-]*$/.test(remote),
    'Use a configured remote name',
  );
  return withLock(root, options.id, async (dir) => {
    let exists = false;
    try {
      await access(stateFile(dir));
      exists = true;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    assert(!exists, 'Run already exists; use next/status');
    await writeFile(resolve(dir, 'requirement.txt'), requirement, {
      flag: 'wx',
    });
    await mkdir(resolve(dir, 'staging'), { recursive: true });
    const state = {
      schemaVersion: 1,
      id: options.id,
      kind,
      branch: taskBranch,
      remote,
      push: options.push === true,
      mode,
      checkpoints: [...new Set(checkpoints)],
      approvals: [],
      pendingCheckpoint: null,
      index: 0,
      status: 'waiting-agent',
      repairs: 0,
      revision: 0,
      controlDigest: config.digest,
      requirementDigest: digest(requirement),
      outputs: {},
      history: [],
      createdAt: now(),
    };
    await save(dir, state, { event: 'started', pushAuthorized: state.push });
    return nextPacket(root, dir, state, config);
  });
}
async function prepare(root, dir, state, config) {
  await gitRoot(root);
  assert(
    git(root, [
      'check-ignore',
      'artifacts/workflows/runs/' + state.id + '/state.json',
    ]).length > 0,
    'Run artifacts must be ignored by Git',
  );
  if (!state.preparing) {
    assert(
      !git(root, ['status', '--porcelain']),
      'Worktree must be clean before creating a task branch',
    );
    const existing = command(root, [
      'git',
      'show-ref',
      '--verify',
      '--quiet',
      `refs/heads/${state.branch}`,
    ]);
    assert(existing.status === 1, 'Task branch already exists');
    try {
      await access(resolve(root, `specs/features/${state.id}`));
      throw new Error(
        'Versioned spec directory already exists; use a unique run ID',
      );
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    state.baseSha = head(root);
    state.preparing = true;
    if (state.push) {
      state.remoteDigest = digest(
        git(root, ['remote', 'get-url', '--push', state.remote]),
      );
      const target = git(root, ['remote', 'get-url', '--push', state.remote]);
      assert(!target.startsWith('-'), 'Invalid push URL');
      const refs = git(root, [
        'ls-remote',
        '--heads',
        target,
        `refs/heads/${state.branch}`,
      ]);
      assert(!refs, 'Remote task branch already exists');
    }
    await save(dir, state, { event: 'branch-intent' });
  }
  if (branch(root) !== state.branch)
    git(root, ['checkout', '-b', state.branch, state.baseSha]);
  assertBranch(root, state);
  for (const [stage, name] of [
    ['specify', 'spec'],
    ['plan', 'plan'],
  ])
    await atomicJson(
      await safePath(root, `specs/features/${state.id}/${name}.json`),
      await output(root, state, stage),
      (source) => format(source, { parser: 'json' }),
    );
  state.exported = true;
  await scopeCheck(root, state, config);
}
async function verify(root, dir, state, config) {
  assertBranch(root, state);
  const files = await scopeCheck(root, state, config);
  const before = await snapshot(root);
  const required = [...config.policy.required_gates];
  if (
    files.some(
      (path) => /\.(tsx|jsx|css)$/.test(path) || path.startsWith('src/app/'),
    )
  )
    required.push(...config.policy.ui_gates);
  const results = [];
  for (const id of [...new Set(required)]) {
    const argv = config.gates.checks[id];
    const result = command(root, argv, config.policy.command_timeout_ms);
    const log = `artifacts/workflows/runs/${state.id}/checks/${state.repairs}/${id}.json`;
    await atomicJson(await safePath(root, log), {
      ...result,
      candidateDigest: before.digest,
      specDigest: state.specDigest,
      controlDigest: config.digest,
      producedAt: now(),
    });
    results.push({ id, passed: result.status === 0 && !result.error, log });
    if (!results.at(-1).passed) {
      state.verification = {
        passed: false,
        candidateDigest: before.digest,
        specDigest: state.specDigest,
        results,
      };
      throw new Error(`Quality gate failed: ${id}; see ${log}`);
    }
  }
  assert(
    (await snapshot(root)).digest === before.digest,
    'Candidate changed during verification; rerun after diagnosis',
  );
  state.verification = {
    passed: true,
    candidateDigest: before.digest,
    specDigest: state.specDigest,
    controlDigest: config.digest,
    results,
  };
}
async function deliver(root, dir, state, config) {
  // A journaled commit intent allows recovery after commit succeeded but state save was interrupted.
  if (!state.delivery) {
    await verifyBound(root, state, config);
    state.delivery = {
      intentDigest: state.verification.candidateDigest,
      commitSha: null,
      pushed: false,
    };
    await save(dir, state, { event: 'delivery-intent' });
  }
  if (!state.delivery.commitSha && head(root) !== state.baseSha) {
    assert(
      branch(root) === state.branch &&
        git(root, ['rev-parse', 'HEAD^']) === state.baseSha &&
        git(root, ['log', '-1', '--format=%B']).includes(
          `Workflow-Run: ${state.id}`,
        ),
      'Unexpected Git commit; cannot recover automatically',
    );
    assert(
      (await snapshot(root)).digest === state.delivery.intentDigest,
      'Recovered commit tree differs from verified candidate',
    );
    state.delivery.commitSha = head(root);
    await save(dir, state, { event: 'commit-recovered' });
  }
  await verifyBound(root, state, config);
  const review = await output(root, state, 'review');
  validateReview(
    review,
    await output(root, state, 'specify'),
    state.specDigest,
    state.verification.candidateDigest,
  );
  if (!state.delivery.commitSha) {
    const files = await scopeCheck(root, state, config);
    assert(files.length > 0, 'No task changes to commit');
    git(root, ['add', '--', ...files]);
    assert(
      (await snapshot(root)).digest === state.verification.candidateDigest,
      'Candidate changed before commit',
    );
    git(root, [
      'commit',
      '-m',
      `${state.kind}(${state.id}): deliver scoped requirement\n\nWorkflow-Run: ${state.id}`,
    ]);
    state.delivery.commitSha = head(root);
    await save(dir, state, {
      event: 'committed',
      sha: state.delivery.commitSha,
    });
  }
  await verifyBound(root, state, config);
  assert(
    !git(root, ['status', '--porcelain']),
    'Worktree changed after commit',
  );
  if (state.push) {
    assert(
      digest(git(root, ['remote', 'get-url', '--push', state.remote])) ===
        state.remoteDigest,
      'Push target changed since prepare',
    );
    const pushTarget = git(root, ['remote', 'get-url', '--push', state.remote]);
    assert(!pushTarget.startsWith('-'), 'Invalid push URL');
    const remoteHead = git(root, [
      'ls-remote',
      '--heads',
      pushTarget,
      `refs/heads/${state.branch}`,
    ]).split(/\s+/)[0];
    if (remoteHead !== state.delivery.commitSha) {
      assert(
        !remoteHead,
        'Remote branch contains a different candidate; refusing overwrite',
      );
      git(root, [
        'push',
        '--porcelain',
        state.remote,
        `${state.delivery.commitSha}:refs/heads/${state.branch}`,
      ]);
    }
    assert(
      git(root, [
        'ls-remote',
        '--heads',
        pushTarget,
        `refs/heads/${state.branch}`,
      ]).split(/\s+/)[0] === state.delivery.commitSha,
      'Remote SHA was not confirmed',
    );
    state.delivery.pushed = true;
  }
  state.delivery.completedAt = now();
  await atomicJson(resolve(dir, 'delivery.json'), {
    runId: state.id,
    branch: state.branch,
    remote: state.push ? state.remote : null,
    ...state.delivery,
    specDigest: state.specDigest,
  });
}
export async function operate(root, id, action, options = {}) {
  validId(id);
  return withLock(root, id, async (dir) => {
    const state = await readJson(stateFile(dir));
    const config = await loadConfig(root, state.kind);
    // Revision explicitly replaces the source; all other operations check the frozen input and artifacts.
    await validateState(root, dir, state, config);
    if (options.stage)
      assert(
        currentStage(state) === options.stage,
        `Requested ${options.stage}, but current stage is ${currentStage(state)}`,
      );
    if (action === 'pause') {
      assert(
        currentStage(state) !== 'complete',
        'Completed run cannot be paused',
      );
      if (state.status !== 'paused') {
        state.resumeStatus = state.status;
        state.status = 'paused';
      }
      await save(dir, state, {
        event: 'paused',
        reason: options.reason ?? 'User requested pause',
      });
      return nextPacket(root, dir, state, config);
    }
    if (action === 'resume') {
      assert(state.status === 'paused', 'Run is not paused');
      state.status = state.resumeStatus;
      delete state.resumeStatus;
      await save(dir, state, { event: 'resumed' });
      return nextPacket(root, dir, state, config);
    }
    if (action === 'set-mode') {
      assert(
        ['manual', 'auto'].includes(options.mode),
        'mode must be manual or auto',
      );
      state.mode = options.mode;
      await save(dir, state, { event: 'mode-changed', mode: state.mode });
      return nextPacket(root, dir, state, config);
    }
    if (action === 'approve' || action === 'reject') {
      assert(
        state.status !== 'paused',
        'Run is paused; resume does not bypass pending review',
      );
      assert(
        typeof options.digest === 'string',
        'Checkpoint digest is required',
      );
      if (
        action === 'approve' &&
        state.approvals?.some((item) => item.digest === options.digest)
      )
        return nextPacket(root, dir, state, config);
      const checkpoint = state.pendingCheckpoint;
      assert(
        checkpoint && checkpoint.digest === options.digest,
        'No matching pending checkpoint',
      );
      if (checkpoint.candidateDigest)
        assert(
          (await snapshot(root)).digest === checkpoint.candidateDigest,
          'Checkpoint candidate changed; use repair/revise instead of stale approval',
        );
      if (action === 'reject') {
        assert(
          typeof options.reason === 'string' && options.reason.trim(),
          'Rejection requires a reason',
        );
        state.status = 'rejected';
        await save(dir, state, {
          event: 'checkpoint-rejected',
          digest: options.digest,
          reason: options.reason,
        });
        return nextPacket(root, dir, state, config);
      }
      assert(
        state.status === 'awaiting-human',
        'Rejected checkpoint must be repaired or revised, not silently approved',
      );
      state.approvals ??= [];
      state.approvals.push({
        stage: checkpoint.stage,
        digest: options.digest,
        at: now(),
        note:
          options.note ??
          'Operator-attested approval; identity not authenticated',
      });
      state.pendingCheckpoint = null;
      state.index++;
      state.status =
        currentStage(state) === 'complete'
          ? 'complete'
          : config.definition.stages[state.index].type === 'agent'
            ? 'waiting-agent'
            : 'ready';
      await save(dir, state, {
        event: 'checkpoint-approved',
        completedStage: checkpoint.stage,
      });
      return nextPacket(root, dir, state, config);
    }
    if (['status', 'next'].includes(action))
      return nextPacket(root, dir, state, config);
    if (action === 'repair' || action === 'revise') {
      assert(
        !state.delivery?.commitSha,
        'A committed run cannot be repaired or revised; create a new task',
      );
      assert(
        state.repairs < config.policy.max_repairs,
        'Repair/revision budget exhausted',
      );
      assert(
        action === 'revise' || state.index >= 4,
        'No implementation exists to repair',
      );
      const historyPath = resolve(
        dir,
        `history/revision-${state.revision}-repair-${state.repairs}.json`,
      );
      await atomicJson(historyPath, {
        ...state,
        inputText: await readFile(resolve(dir, 'requirement.txt'), 'utf8'),
      });
      state.repairs++;
      state.lastError = null;
      state.verification = null;
      state.delivery = null;
      state.pendingCheckpoint = null;
      if (action === 'revise') {
        assert(options.requirement, 'revise needs a new requirement source');
        const text = await readFile(
          await safePath(root, options.requirement),
          'utf8',
        );
        assert(text.trim(), 'Requirement cannot be empty');
        await writeFile(resolve(dir, 'requirement.txt'), text);
        state.requirementDigest = digest(text);
        state.outputs = {};
        state.specDigest = null;
        state.index = 0;
        state.revision++;
        state.exported = false;
      } else {
        delete state.outputs.implement;
        delete state.outputs.review;
        state.index = 4;
      }
      state.status = 'waiting-agent';
      await save(dir, state, { event: action });
      return nextPacket(root, dir, state, config);
    }
    if (currentStage(state) === 'complete')
      return nextPacket(root, dir, state, config);
    assert(
      !state.pendingCheckpoint,
      'Human checkpoint pending; review and approve/reject before another node',
    );
    assert(state.status !== 'paused', 'Run is paused');
    try {
      const stage = currentStage(state),
        node = config.definition.stages[state.index];
      if (action === 'complete') {
        assert(node.type === 'agent', 'Use advance for automated stages');
        const value = await readJson(await safePath(root, options.result));
        if (stage === 'analyze') {
          validateAnalysis(value);
          for (const file of value.sourceFiles)
            await readFile(await safePath(root, file));
        }
        if (stage === 'specify') {
          validateSpec(value);
          assert(value.id === `SPEC-${state.id}`, 'Spec ID must match run');
          for (const path of value.scope) {
            const full = await safePath(root, path);
            assert(
              full !== root &&
                !blockedPath(path.replace(/\/$/, ''), config.policy),
              'Invalid/protected spec scope',
            );
          }
        }
        if (stage === 'plan') {
          const spec = await output(root, state, 'specify');
          validatePlan(value, spec, state.specDigest);
          for (const task of value.tasks)
            for (const path of task.files) {
              await safePath(root, path);
              assert(
                inScope(path, spec.scope) && !blockedPath(path, config.policy),
                'Plan file outside allowed scope',
              );
            }
        }
        if (stage === 'implement') {
          assertBranch(root, state);
          const spec = await output(root, state, 'specify');
          validateImplementation(
            value,
            spec,
            await output(root, state, 'plan'),
            state.specDigest,
          );
          await scopeCheck(root, state, config);
          for (const row of value.traceability)
            for (const path of [...row.files, ...row.tests])
              await readFile(await safePath(root, path));
        }
        if (stage === 'review') {
          await verifyBound(root, state, config);
          validateReview(
            value,
            await output(root, state, 'specify'),
            state.specDigest,
            state.verification.candidateDigest,
          );
        }
        const path = `artifacts/workflows/runs/${id}/outputs/${state.revision}-${state.repairs}-${stage}.json`;
        await atomicJson(await safePath(root, path), value);
        state.outputs[stage] = { path, digest: digest(value) };
        if (stage === 'specify') state.specDigest = digest(value);
      } else {
        assert(
          action === 'advance' && node.type === 'automated',
          'Use complete with a stage result for agent work',
        );
        if (stage === 'prepare') await prepare(root, dir, state, config);
        if (stage === 'verify') await verify(root, dir, state, config);
        if (stage === 'deliver') await deliver(root, dir, state, config);
      }
      if (
        stage !== 'deliver' &&
        ((state.mode ?? 'auto') === 'manual' ||
          state.checkpoints?.includes(stage))
      ) {
        const candidateDigest = state.baseSha
          ? (await snapshot(root)).digest
          : null;
        const binding = {
          stage,
          outputDigest: state.outputs[stage]?.digest ?? null,
          specDigest: state.specDigest ?? null,
          controlDigest: state.controlDigest,
          candidateDigest,
        };
        state.pendingCheckpoint = { ...binding, digest: digest(binding) };
        state.status = 'awaiting-human';
        state.lastError = null;
        await atomicJson(
          resolve(
            dir,
            `checkpoints/${state.revision}-${state.repairs}-${stage}.json`,
          ),
          state.pendingCheckpoint,
        );
        await save(dir, state, {
          event: 'checkpoint-required',
          completedStage: stage,
        });
        return nextPacket(root, dir, state, config);
      }
      state.index++;
      state.lastError = null;
      state.status =
        currentStage(state) === 'complete'
          ? 'complete'
          : config.definition.stages[state.index].type === 'agent'
            ? 'waiting-agent'
            : 'ready';
      await save(dir, state, {
        event: 'stage-completed',
        completedStage: stage,
      });
      return nextPacket(root, dir, state, config);
    } catch (error) {
      state.status = 'failed';
      state.lastError = error.message;
      await save(dir, state, { event: 'failed', error: error.message });
      throw error;
    }
  });
}
export async function doctor(root = rootDefault) {
  const config = await loadConfig(root);
  const gitState = command(root, ['git', 'rev-parse', '--show-toplevel']);
  return {
    controlsValid: true,
    version: config.definition.version,
    gitReady: gitState.status === 0 && gitState.stdout.trim() === root,
    remotes:
      gitState.status === 0
        ? git(root, ['remote']).split('\n').filter(Boolean)
        : [],
    next:
      gitState.status === 0
        ? 'Configure an authorized remote before a --push run'
        : 'Analysis/spec/plan can run now; initialize a Git baseline before prepare. No Git initialization is performed automatically.',
  };
}
