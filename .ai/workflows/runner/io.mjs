import {
  readFile,
  writeFile,
  rename,
  mkdir,
  lstat,
  readdir,
  unlink,
  realpath,
} from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { assert } from './contracts.mjs';
export const stable = (value) =>
  value && typeof value === 'object'
    ? Array.isArray(value)
      ? value.map(stable)
      : Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((key) => [key, stable(value[key])]),
        )
    : value;
export const digest = (value) =>
  createHash('sha256')
    .update(
      typeof value === 'string' || Buffer.isBuffer(value)
        ? value
        : JSON.stringify(stable(value)),
    )
    .digest('hex');
export const readJson = async (path) =>
  JSON.parse(await readFile(path, 'utf8'));
export async function atomicJson(path, value, formatter) {
  await mkdir(dirname(path), { recursive: true });
  const temp = path + '.' + randomUUID() + '.tmp';
  await writeFile(
    temp,
    formatter
      ? await formatter(JSON.stringify(value, null, 2))
      : JSON.stringify(value, null, 2) + '\n',
    { flag: 'wx' },
  );
  await rename(temp, path);
}
export function contained(root, path) {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
}
export async function safePath(root, path) {
  assert(
    typeof path === 'string' &&
      path.length > 0 &&
      !path.includes('\0') &&
      !path.includes('\\') &&
      !isAbsolute(path),
    'Expected repository-relative path',
  );
  const target = resolve(root, path);
  assert(contained(root, target), 'Path escapes repository');
  let probe = target;
  while (contained(root, probe)) {
    try {
      assert(
        !(await lstat(probe)).isSymbolicLink(),
        `Symlink path not supported: ${path}`,
      );
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (probe === root) break;
    probe = dirname(probe);
  }
  return target;
}
export function command(root, argv, timeout = 180000) {
  assert(
    Array.isArray(argv) &&
      argv.length > 0 &&
      argv.every((item) => typeof item === 'string' && !item.includes('\0')),
    'Invalid command argv',
  );
  const childEnv = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  delete childEnv.NODE_TEST_CONTEXT;
  const result = spawnSync(argv[0], argv.slice(1), {
    cwd: root,
    encoding: 'utf8',
    timeout,
    maxBuffer: 16 * 1024 * 1024,
    env: childEnv,
  });
  return {
    argv,
    status: result.status,
    signal: result.signal,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    error: result.error?.message ?? null,
  };
}
export function git(root, args) {
  const result = command(root, ['git', ...args]);
  assert(
    result.status === 0,
    `Git failed (${args[0]}): ${result.error ?? result.stderr.trim()}`,
  );
  return result.stdout.trim();
}
export async function gitRoot(root) {
  assert(
    (await realpath(git(root, ['rev-parse', '--show-toplevel']))) ===
      (await realpath(root)),
    'Git repository root must match workspace',
  );
}
export const branch = (root) => git(root, ['branch', '--show-current']);
export const head = (root) => git(root, ['rev-parse', 'HEAD']);
export async function snapshot(root) {
  const result = command(root, [
    'git',
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '-z',
  ]);
  assert(result.status === 0, 'Cannot enumerate candidate files');
  const names = [...new Set(result.stdout.split('\0').filter(Boolean))].sort();
  const files = [];
  for (const path of names) {
    const target = await safePath(root, path);
    try {
      const info = await lstat(target);
      assert(info.isFile(), `Only regular files are supported: ${path}`);
      files.push([path, digest(await readFile(target)), info.mode & 0o111]);
    } catch (error) {
      if (error.code === 'ENOENT') files.push([path, 'DELETED', 0]);
      else throw error;
    }
  }
  return { digest: digest(files), files };
}
export async function changedFiles(root, base) {
  const results = [
    command(root, ['git', 'diff', '--name-only', '--no-renames', '-z', base]),
    command(root, ['git', 'ls-files', '--others', '--exclude-standard', '-z']),
  ];
  assert(
    results.every((result) => result.status === 0),
    'Cannot inspect changed files',
  );
  return [
    ...new Set(
      results.flatMap((result) => result.stdout.split('\0').filter(Boolean)),
    ),
  ].sort();
}
export function inScope(path, scope) {
  return scope.some(
    (prefix) =>
      path === prefix.replace(/\/$/, '') ||
      path.startsWith(prefix.replace(/\/$/, '') + '/'),
  );
}
export async function filesUnder(root, path) {
  const target = await safePath(root, path);
  const result = [];
  for (const entry of await readdir(target, { withFileTypes: true })) {
    const next = path + '/' + entry.name;
    assert(!entry.isSymbolicLink(), 'Control assets cannot be symlinks');
    if (entry.isDirectory()) result.push(...(await filesUnder(root, next)));
    else result.push(next);
  }
  return result;
}
export async function withLock(root, id, work) {
  const dir = await safePath(root, `artifacts/workflows/runs/${id}`);
  await mkdir(dir, { recursive: true });
  const path = resolve(dir, '.lock');
  try {
    await writeFile(path, JSON.stringify({ pid: process.pid }), { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const lock = await readJson(path);
    assert(Number.isInteger(lock.pid) && lock.pid > 0, 'Invalid run lock');
    try {
      process.kill(lock.pid, 0);
      throw new Error('Run is already locked by a live process');
    } catch (check) {
      if (check.code !== 'ESRCH') throw check;
    }
    await unlink(path);
    await writeFile(path, JSON.stringify({ pid: process.pid }), { flag: 'wx' });
  }
  try {
    return await work(dir);
  } finally {
    await unlink(path);
  }
}
