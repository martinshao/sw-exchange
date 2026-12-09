import {
  readFile,
  readdir,
  realpath,
  mkdir,
  writeFile,
} from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

export const projectRoot = fileURLToPath(new URL('../../../', import.meta.url));
const listFields = [
  'context',
  'related_files',
  'scope',
  'non_goals',
  'constraints',
  'examples',
  'verification',
  'deliverables',
];
const modes = ['quick', 'standard', 'diagnostic', 'controlled'];
const accesses = ['write', 'read-only'];
const versionPattern = /^\d+\.\d+\.\d+$/;
const placeholder = /\{\{([a-z_]+(?:\.[a-z_]+)?)\}\}/g;
const sections = [
  'Goal',
  'Context',
  'Scope',
  'Constraints',
  'Examples',
  'Verification',
  'Deliverables',
];
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isTextList = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isText);
const bullets = (values) => values.map((value) => `- ${value}`).join('\n');
export function parseYaml(source, label = 'YAML') {
  const document = parseDocument(source, { uniqueKeys: true });
  assert(
    document.errors.length === 0,
    `${label}: ${document.errors.map((error) => error.message).join('; ')}`,
  );
  return document.toJS({ maxAliasCount: 0 });
}
function inside(root, path) {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
}
function localPath(root, path) {
  assert(
    isText(path) &&
      !isAbsolute(path) &&
      !path.includes('\\') &&
      inside(root, resolve(root, path)),
    `Invalid repository-relative path: ${path}`,
  );
  return resolve(root, path);
}
async function existingFile(root, path) {
  const target = localPath(root, path);
  const actual = await realpath(target);
  assert(
    inside(await realpath(root), actual),
    `Path escapes repository through symlink: ${path}`,
  );
  const content = await readFile(actual, 'utf8');
  assert(content.trim().length > 0, `Empty input file: ${path}`);
  return content;
}
function renderTemplate(template, values) {
  return template.replace(placeholder, (_, key) => {
    assert(Object.hasOwn(values, key), `Unknown template variable: ${key}`);
    return values[key];
  });
}
export async function loadLibrary(root = projectRoot) {
  const prefix = '.ai/prompts/';
  const registry = parseYaml(
    await existingFile(root, `${prefix}registry.yaml`),
    'registry',
  );
  assert(
    isRecord(registry) &&
      registry.schema_version === 1 &&
      versionPattern.test(registry.library_version) &&
      registry.status === 'pilot',
    'Invalid registry version or status',
  );
  assert(
    isTextList(registry.base_fragments) &&
      Array.isArray(registry.templates) &&
      registry.templates.length > 0,
    'Invalid registry lists',
  );
  const fragments = [];
  for (const path of registry.base_fragments) {
    assert(
      path.startsWith('fragments/') && extname(path) === '.md',
      `Invalid fragment path: ${path}`,
    );
    fragments.push(await existingFile(root, prefix + path));
  }
  const templates = new Map();
  for (const entry of registry.templates) {
    assert(
      isRecord(entry) &&
        isText(entry.id) &&
        /^[a-z]+(?:-[a-z]+)*$/.test(entry.id) &&
        !templates.has(entry.id),
      `Invalid or duplicate template ID: ${entry?.id}`,
    );
    assert(
      isText(entry.name) &&
        versionPattern.test(entry.version) &&
        entry.status === 'pilot',
      `Invalid template metadata: ${entry.id}`,
    );
    assert(
      accesses.includes(entry.access) && modes.includes(entry.default_mode),
      `Invalid template access/mode: ${entry.id}`,
    );
    assert(
      isTextList(entry.required_inputs) &&
        new Set(entry.required_inputs).size === entry.required_inputs.length &&
        entry.required_inputs.every((key) => /^[a-z_]+$/.test(key)),
      `Invalid required inputs: ${entry.id}`,
    );
    assert(
      typeof entry.path === 'string' &&
        entry.path.startsWith(`templates/${entry.category}/`) &&
        extname(entry.path) === '.md',
      `Invalid template path: ${entry.id}`,
    );
    const source = await existingFile(root, prefix + entry.path);
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    assert(match, `Missing front matter: ${entry.id}`);
    const metadata = parseYaml(match[1], entry.id);
    assert(
      isRecord(metadata) &&
        ['id', 'version', 'status'].every(
          (key) => metadata[key] === entry[key],
        ),
      `Registry/front matter mismatch: ${entry.id}`,
    );
    const body = match[2].trim();
    for (const section of sections)
      assert(
        body.includes(`## ${section}\n`),
        `Missing ${section}: ${entry.id}`,
      );
    const expected = [
      'goal',
      ...listFields,
      ...entry.required_inputs.map((key) => `input.${key}`),
    ];
    const found = [...body.matchAll(/\{\{([^{}]+)\}\}/g)].map(
      (match) => match[1],
    );
    assert(
      expected.every((key) => found.includes(key)) &&
        found.every((key) => expected.includes(key)),
      `Template variable mismatch: ${entry.id}`,
    );
    templates.set(entry.id, { ...entry, body });
  }
  return { root, registry, templates, fragments };
}
export async function validateTask(task, library) {
  assert(isRecord(task), 'Task must be an object');
  const allowed = new Set([
    'schema_version',
    'task_id',
    'template',
    'risk',
    'mode',
    'goal',
    ...listFields,
    'inputs',
  ]);
  assert(
    Object.keys(task).every((key) => allowed.has(key)),
    'Task contains unknown fields',
  );
  assert(
    task.schema_version === 1 &&
      isText(task.task_id) &&
      /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(task.task_id),
    'Invalid task schema_version or task_id',
  );
  const entry = library.templates.get(task.template);
  assert(entry, `Unknown template: ${task.template}`);
  assert(
    ['low', 'medium', 'high'].includes(task.risk),
    'risk must be low, medium or high',
  );
  assert(
    task.mode === undefined || modes.includes(task.mode),
    'Invalid SOP mode',
  );
  assert(
    !(task.risk === 'high' && task.mode && task.mode !== 'controlled'),
    'High-risk task requires controlled mode',
  );
  assert(isText(task.goal), 'goal is required');
  for (const field of listFields)
    assert(
      isTextList(task[field]),
      `${field} must be a non-empty string array; use an explicit none when inapplicable (related_files must name real files)`,
    );
  for (const path of task.related_files) await existingFile(library.root, path);
  for (const path of task.scope) localPath(library.root, path);
  assert(isRecord(task.inputs), 'inputs must be an object');
  assert(
    Object.keys(task.inputs).every((key) =>
      entry.required_inputs.includes(key),
    ),
    `Unknown scenario input for ${entry.id}`,
  );
  for (const key of entry.required_inputs)
    assert(isText(task.inputs[key]), `Missing scenario input: ${key}`);
  return {
    entry,
    mode:
      task.risk === 'high' ? 'controlled' : (task.mode ?? entry.default_mode),
  };
}
export async function composeTask(task, library) {
  const { entry, mode } = await validateTask(task, library);
  const values = { goal: task.goal };
  for (const field of listFields) values[field] = bullets(task[field]);
  for (const [key, value] of Object.entries(task.inputs))
    values[`input.${key}`] = value;
  const access =
    entry.access === 'read-only'
      ? '只读：本轮不得修改文件或提交代码；交付分析/审核证据。'
      : '修改任务：仅在 Scope 内实施，先核对已有实现和验收条件。';
  const sop = {
    quick: '定义目标 → 最小实现（只读任务为阅读）→ 验证 → 结果自检。',
    standard: '定义 → 探索 → 简短规划 → 实现/分析 → 验证 → 审核与交付。',
    diagnostic:
      '核对证据/复现 → 定位根因 → 可验证方案 → 最小修复（只读任务只给方案）→ 回归与交付。',
    controlled:
      '先明确关键业务规则、影响和验证边界；在会话已授权范围内工作，未决关键规则先澄清。按实际权限与用户指令处理高影响操作，不因本模式额外重复索取已给出的授权。',
  }[mode];
  return (
    [
      `# Coding Task · ${task.task_id}`,
      `Template: ${entry.id}@${entry.version}\nLibrary: ${library.registry.library_version}\nRisk: ${task.risk}\nSOP: ${mode}\nAccess: ${entry.access}\nTemplate status: ${entry.status}（待真实业务试点评估）`,
      access,
      sop,
      ...library.fragments.map((text) => text.trim()),
      renderTemplate(entry.body, values),
    ].join('\n\n') + '\n'
  );
}
export async function checkLibrary(library) {
  const fixtures = JSON.parse(
    await existingFile(library.root, '.ai/prompts/evaluation/fixtures.json'),
  );
  assert(
    Array.isArray(fixtures) &&
      fixtures.length === library.templates.size &&
      new Set(fixtures.map((task) => task.template)).size ===
        library.templates.size,
    'Fixture coverage must match registered templates',
  );
  for (const fixture of fixtures) await composeTask(fixture, library);
  const exampleFiles = (
    await readdir(resolve(library.root, '.ai/prompts/examples'))
  )
    .filter((name) => name.endsWith('.json'))
    .sort();
  assert(exampleFiles.length > 0, 'No example tasks found');
  for (const name of exampleFiles)
    await composeTask(
      JSON.parse(
        await existingFile(library.root, `.ai/prompts/examples/${name}`),
      ),
      library,
    );
  return {
    templates: library.templates.size,
    fixtures: fixtures.length,
    examples: exampleFiles.length,
  };
}
export async function readTask(path, root = projectRoot) {
  return parseYaml(await existingFile(root, path), 'task');
}
export async function writePrompt(path, content, root = projectRoot) {
  assert(isText(content), 'Empty prompt output');
  const canonicalRoot = await realpath(root);
  const target = localPath(canonicalRoot, path);
  const allowed = resolve(canonicalRoot, 'artifacts/prompts');
  assert(
    inside(allowed, target) && target !== allowed && extname(target) === '.md',
    'Output must be a .md file under artifacts/prompts/',
  );
  let ancestor = dirname(target);
  while (true) {
    try {
      assert(
        (await realpath(ancestor)) === ancestor,
        'Output ancestor is redirected by a symlink',
      );
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      ancestor = dirname(ancestor);
    }
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content, { flag: 'wx' });
}
