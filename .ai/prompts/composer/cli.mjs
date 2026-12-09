import {
  loadLibrary,
  composeTask,
  checkLibrary,
  readTask,
  writePrompt,
} from './library.mjs';

const help = `Prompt Composer (offline, no model calls or command execution)
  pnpm prompt:list
  pnpm prompt:check
  pnpm prompt:compose --task .ai/prompts/examples/feature-development.json
  pnpm prompt:compose --task <repository-relative JSON/YAML> --output artifacts/prompts/task.md
Output defaults to stdout. Existing files are never overwritten.`;
try {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help')) {
    console.log(help);
  } else {
    const flags = {};
    for (let i = 0; i < args.length; i++) {
      const flag = args[i];
      if (
        !['--list', '--check', '--task', '--output'].includes(flag) ||
        Object.hasOwn(flags, flag)
      )
        throw new Error(`Unknown or repeated argument: ${flag}`);
      if (['--task', '--output'].includes(flag)) {
        if (!args[i + 1] || args[i + 1].startsWith('--'))
          throw new Error(`Missing value for ${flag}`);
        flags[flag] = args[++i];
      } else flags[flag] = true;
    }
    const actions = ['--list', '--check', '--task'].filter(
      (flag) => flags[flag],
    );
    if (actions.length !== 1 || (flags['--output'] && !flags['--task']))
      throw new Error(
        'Select exactly one of --list, --check or --task; --output requires --task',
      );
    const library = await loadLibrary();
    if (flags['--list']) {
      for (const entry of library.templates.values())
        console.log(
          `${entry.id}\t${entry.name}\t${entry.access}\t${entry.version}\t${entry.status}`,
        );
    } else if (flags['--check']) {
      console.log(JSON.stringify(await checkLibrary(library)));
      console.log(
        'Assembly and assets verified; no model-quality or business acceptance claim.',
      );
    } else {
      const result = await composeTask(
        await readTask(flags['--task']),
        library,
      );
      if (flags['--output']) {
        await writePrompt(flags['--output'], result);
        console.log(`Prompt written: ${flags['--output']}`);
      } else process.stdout.write(result);
    }
  }
} catch (error) {
  console.error(`Prompt Composer: ${error.message}`);
  process.exitCode = 1;
}
