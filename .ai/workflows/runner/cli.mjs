import { start, operate, doctor, loadConfig, rootDefault } from './engine.mjs';
import { resolve } from 'node:path';
const usage = `Exchange delivery workflow (current-session Agent + persistent local runner)
  pnpm workflow -- doctor
  pnpm workflow -- start --id EX-001 --requirement artifacts/workflows/intake/EX-001.txt --kind feature [--mode manual|auto] [--checkpoints plan,review] [--push --remote origin]
  pnpm workflow -- next --id EX-001
  pnpm workflow -- complete --id EX-001 --result artifacts/workflows/runs/EX-001/staging/result.json
  pnpm workflow -- advance --id EX-001
  pnpm workflow -- repair --id EX-001
  pnpm workflow -- revise --id EX-001 --requirement <new-source-file>
  pnpm workflow -- status --id EX-001
  pnpm workflow -- approve --id EX-001 --digest <checkpoint-digest>
  pnpm workflow -- pause --id EX-001 --reason <reason>
  pnpm workflow -- resume --id EX-001
  pnpm workflow -- set-mode --id EX-001 --mode auto
  pnpm workflow -- sw-plan --id EX-001 --stage specify
  pnpm workflow -- sw-run --id EX-001 --stage implement
  pnpm workflow -- check

No Git initialization, force push, merge, deployment or external model calls.
--root <workspace> supports isolated acceptance repositories; default is this project.`;
try {
  const args = process.argv
    .slice(2)
    .filter((value, index) => !(index === 0 && value === '--'));
  const action = args.shift();
  if (!action || action === '--help') console.log(usage);
  else {
    if (
      ![
        'doctor',
        'check',
        'start',
        'next',
        'status',
        'complete',
        'advance',
        'repair',
        'revise',
        'approve',
        'reject',
        'pause',
        'resume',
        'set-mode',
        'sw-plan',
        'sw-run',
        'sw-status',
      ].includes(action)
    )
      throw new Error(`Unknown action: ${action}`);
    const opts = {};
    for (let i = 0; i < args.length; i++) {
      const name = args[i];
      if (
        ![
          '--id',
          '--requirement',
          '--kind',
          '--branch',
          '--remote',
          '--push',
          '--result',
          '--root',
          '--mode',
          '--checkpoints',
          '--stage',
          '--digest',
          '--reason',
          '--note',
        ].includes(name) ||
        Object.hasOwn(opts, name.slice(2))
      )
        throw new Error(`Unknown or duplicate option: ${name}`);
      if (name === '--push') opts.push = true;
      else {
        if (!args[i + 1] || args[i + 1].startsWith('--'))
          throw new Error(`Missing value: ${name}`);
        opts[name.slice(2)] = args[++i];
      }
    }
    const allowed = {
      start: [
        'id',
        'requirement',
        'kind',
        'branch',
        'remote',
        'push',
        'root',
        'mode',
        'checkpoints',
      ],
      complete: ['id', 'result', 'root', 'stage'],
      revise: ['id', 'requirement', 'root'],
      doctor: ['root'],
      check: ['root'],
      next: ['id', 'root', 'stage'],
      'sw-plan': ['id', 'root', 'stage'],
      'sw-run': ['id', 'root', 'stage'],
      'sw-status': ['id', 'root'],
      approve: ['id', 'root', 'digest', 'note'],
      reject: ['id', 'root', 'digest', 'reason'],
      pause: ['id', 'root', 'reason'],
      resume: ['id', 'root'],
      'set-mode': ['id', 'root', 'mode'],
      status: ['id', 'root'],
      advance: ['id', 'root', 'stage'],
      repair: ['id', 'root'],
    }[action];
    if (Object.keys(opts).some((key) => !allowed.includes(key)))
      throw new Error('Option is not applicable to this action');
    const root = opts.root ? resolve(opts.root) : rootDefault;
    let result;
    if (action === 'doctor') result = await doctor(root);
    else if (action === 'check') {
      for (const kind of ['feature', 'bugfix', 'refactor'])
        await loadConfig(root, kind);
      result = {
        definitions: 3,
        skills: 9,
        rules: '1.0.0',
        status: 'contracts-valid',
        note: 'No claim of model quality, identity authentication or remote production acceptance',
      };
    } else if (action === 'start') result = await start(root, opts);
    else if (['sw-plan', 'sw-run', 'sw-status'].includes(action)) {
      result = await operate(root, opts.id, 'next', opts);
      if (
        action === 'sw-plan' &&
        !['analyze', 'specify', 'plan'].includes(result.stage)
      ) {
        result = {
          ...result,
          adapter: 'sw-plan',
          planningComplete: true,
          action:
            'Planning handoff ready; inspect HANDOFF.md and explicitly enter sw-run. No engineering node executed.',
        };
      } else if (
        action === 'sw-run' &&
        ['analyze', 'specify', 'plan'].includes(result.stage)
      )
        throw new Error('Planning is not ready; use sw-plan first');
      else result = { ...result, adapter: action };
    } else result = await operate(root, opts.id, action, opts);
    console.log(JSON.stringify(result, null, 2));
  }
} catch (error) {
  console.error(`Workflow: ${error.message}`);
  process.exitCode = 1;
}
