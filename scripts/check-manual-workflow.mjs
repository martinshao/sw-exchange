import { readFile } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const safe = (path) => {
  assert(typeof path === 'string' && path.length > 0, 'Missing path');
  const rel = relative(root, resolve(root, path));
  assert(
    !isAbsolute(path) && rel !== '..' && !rel.startsWith('../'),
    `Unsafe path: ${path}`,
  );
  return resolve(root, path);
};
export async function checkManualWorkflow(
  manifest,
  read = (path) => readFile(safe(path), 'utf8'),
) {
  assert(
    manifest.schemaVersion === 1 &&
      manifest.version === '2.0.0' &&
      manifest.mode === 'manual-only',
    'Invalid manual workflow version/mode',
  );
  await read(manifest.protocol);
  assert(
    Array.isArray(manifest.nodes) && manifest.nodes.length > 0,
    'Missing nodes',
  );
  const byId = new Map();
  const skills = new Set();
  for (const node of manifest.nodes) {
    assert(
      /^[a-z][a-z0-9-]*$/.test(node.id) && !byId.has(node.id),
      'Invalid or duplicate node ID',
    );
    byId.set(node.id, node);
    assert(
      Array.isArray(node.dependsOn) &&
        new Set(node.dependsOn).size === node.dependsOn.length,
      `Invalid dependencies: ${node.id}`,
    );
    assert(
      Array.isArray(node.outputs) &&
        node.outputs.length > 0 &&
        new Set(node.outputs).size === node.outputs.length,
      `Missing/duplicate outputs: ${node.id}`,
    );
    for (const output of node.outputs) safe(output);
    safe(node.skill);
    assert(
      !skills.has(node.skill),
      `Skill shared by multiple nodes: ${node.skill}`,
    );
    skills.add(node.skill);
    const text = await read(node.skill);
    const header = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
    assert(header, `Missing Skill metadata: ${node.skill}`);
    const doc = parseDocument(header[1], { uniqueKeys: true });
    assert(doc.errors.length === 0, `Invalid Skill YAML: ${node.skill}`);
    const meta = doc.toJS({ maxAliasCount: 0 });
    assert(
      meta.name === node.skill.split('/').at(-2) &&
        typeof meta.description === 'string' &&
        meta.description.trim(),
      `Invalid Skill identity: ${node.skill}`,
    );
  }
  const visiting = new Set(),
    visited = new Set();
  const visit = (id) => {
    assert(byId.has(id), `Unknown dependency: ${id}`);
    assert(!visiting.has(id), `Dependency cycle: ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dep of byId.get(id).dependsOn) visit(dep);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
  return {
    nodes: byId.size,
    mode: manifest.mode,
    status: 'assets-valid',
    behaviorEvaluated: false,
  };
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const manifest = JSON.parse(
      await readFile(safe('.ai/workflows/definitions/manual.json'), 'utf8'),
    );
    console.log(JSON.stringify(await checkManualWorkflow(manifest), null, 2));
  } catch (error) {
    console.error(`Manual workflow: ${error.message}`);
    process.exitCode = 1;
  }
}
