import { readFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from '../.ai/prompts/composer/library.mjs';

// Resolve from the script so the check also works outside the repository cwd.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (path) =>
  JSON.parse(await readFile(resolve(root, path), 'utf8'));
const manifest = await readJson('.ai/structure.json');
const lock = await readJson('ai-coding.lock');
const registry = parseYaml(
  await readFile(resolve(root, '.ai/prompts/registry.yaml'), 'utf8'),
);
const profile = parseYaml(
  await readFile(resolve(root, 'ai-coding.yaml'), 'utf8'),
);
const errors = [];
const withinRoot = (path) => {
  const rel = relative(root, resolve(root, path));
  return (
    !isAbsolute(path) &&
    rel !== '..' &&
    !rel.startsWith('../') &&
    !isAbsolute(rel)
  );
};
for (const [key, method] of [
  ['directories', 'isDirectory'],
  ['files', 'isFile'],
]) {
  if (!Array.isArray(manifest[key]) || !manifest[key].length) {
    errors.push(`Invalid manifest list: ${key}`);
    continue;
  }
  for (const path of manifest[key]) {
    if (typeof path !== 'string' || !withinRoot(path)) {
      errors.push(`Invalid repository-relative path: ${String(path)}`);
      continue;
    }
    try {
      const info = await stat(resolve(root, path));
      if (!info[method]() || (method === 'isFile' && info.size === 0))
        errors.push(`Wrong type or empty file: ${path}`);
    } catch {
      errors.push(
        `Missing ${key === 'directories' ? 'directory' : 'file'}: ${path}`,
      );
    }
  }
}
if (
  manifest.schemaVersion !== 1 ||
  lock.schemaVersion !== 1 ||
  lock.structureVersion !== manifest.structureVersion ||
  lock.project !== 'exchange-web'
) {
  errors.push('Invalid scaffold lock version or project');
}
const expected = {
  prompt: '.ai/prompts',
  context: '.ai/context',
  spec: 'specs',
  workflow: '.ai/workflows',
  harness: '.ai/harness',
};
for (const [name, path] of Object.entries(expected)) {
  const capability = lock.capabilities?.[name];
  const implemented = ['prompt', 'spec', 'workflow'].includes(name);
  const expectedVersion =
    name === 'prompt'
      ? registry.library_version
      : implemented
        ? '1.0.0'
        : `${manifest.structureVersion}-scaffold`;
  const expectedStatus =
    name === 'prompt' ? registry.status : implemented ? 'pilot' : 'scaffold';
  if (
    capability?.path !== path ||
    capability?.version !== expectedVersion ||
    capability?.status !== expectedStatus ||
    capability?.runtimeImplemented !== implemented ||
    profile.capabilities?.[name] !== expectedStatus
  ) {
    errors.push(`Invalid capability record: ${name}`);
  }
}
if (
  profile.capabilities?.prompt !== registry.status ||
  lock.capabilities?.prompt?.businessEffectiveness !== 'not-evaluated' ||
  lock.capabilities?.prompt?.runtimeScope !== 'offline-prompt-composition'
)
  errors.push('Prompt capability profile/lock mismatch');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    `AI Coding scaffold ${manifest.structureVersion}: ${manifest.directories.length} directories, ${manifest.files.length} entry files, 5 capability records verified (Prompt/Spec/Workflow pilot, Context/Harness scaffold).`,
  );
  console.log(
    'Structure and capability records only; use pnpm prompt:check for Prompt assets. No Agent or business effectiveness validation.',
  );
}
