export const stages = [
  'analyze',
  'specify',
  'plan',
  'prepare',
  'implement',
  'verify',
  'review',
  'deliver',
];
export const assert = (value, message) => {
  if (!value) throw new Error(message);
};
const record = (value) =>
  value && typeof value === 'object' && !Array.isArray(value);
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const strings = (value) => Array.isArray(value) && value.every(text);
const unique = (values) => new Set(values).size === values.length;
const requiredText = (value, name) =>
  assert(text(value), `${name} must be a nonempty string`);
const list = (value, name, nonempty = true) =>
  assert(
    strings(value) && (!nonempty || value.length > 0),
    `${name} must be a string array`,
  );
const idList = (values, known, name) => {
  list(values, name);
  assert(
    unique(values) && values.every((id) => known.has(id)),
    `Unknown or duplicate reference in ${name}`,
  );
};
const ids = (entries, pattern, name) => {
  assert(
    Array.isArray(entries) && entries.length > 0,
    `${name} must not be empty`,
  );
  assert(
    entries.every(
      (item) => record(item) && text(item.id) && pattern.test(item.id),
    ) && unique(entries.map((item) => item.id)),
    `Invalid or duplicate IDs in ${name}`,
  );
  return new Set(entries.map((item) => item.id));
};
export function validateAnalysis(value) {
  assert(record(value), 'analysis must be an object');
  for (const key of ['summary', 'currentBehavior', 'targetBehavior'])
    requiredText(value[key], key);
  list(value.sourceFiles, 'sourceFiles');
  list(value.questions, 'questions', false);
}
export function validateSpec(value) {
  assert(
    record(value) && value.schemaVersion === 1,
    'Invalid spec schemaVersion',
  );
  for (const key of ['id', 'revision', 'goal']) requiredText(value[key], key);
  assert(
    /^\d+\.\d+\.\d+$/.test(value.revision),
    'Spec revision must use semver',
  );
  for (const key of ['scope', 'nonGoals', 'constraints', 'exceptions', 'risks'])
    list(value[key], key);
  list(value.openQuestions, 'openQuestions', false);
  assert(
    value.openQuestions.length === 0,
    'Unresolved spec questions must be clarified before freezing',
  );
  assert(['low', 'medium', 'high'].includes(value.risk), 'Invalid spec risk');
  if (value.risk === 'high')
    requiredText(
      value.authorizationEvidence,
      'Real session authorizationEvidence',
    );
  const requirements = ids(
    value.requirements,
    /^(FR|BR|NFR)-[A-Z0-9]+$/,
    'requirements',
  );
  value.requirements.forEach((item) => requiredText(item.text, item.id));
  ids(value.acceptance, /^AC-[A-Z0-9]+$/, 'acceptance');
  for (const item of value.acceptance) {
    idList(item.requirementIds, requirements, item.id);
    for (const key of ['given', 'when', 'then', 'verification'])
      requiredText(item[key], `${item.id}.${key}`);
  }
  assert(
    [...requirements].every((id) =>
      value.acceptance.some((item) => item.requirementIds.includes(id)),
    ),
    'Every requirement needs an acceptance criterion',
  );
}
export function validatePlan(value, spec, specDigest) {
  assert(
    record(value) && value.specDigest === specDigest,
    'Plan must bind current specDigest',
  );
  requiredText(value.design, 'design');
  list(value.decisions, 'decisions');
  const tasks = ids(value.tasks, /^TASK-[A-Z0-9]+$/, 'tasks');
  const requirements = new Set(spec.requirements.map((item) => item.id));
  const acceptance = new Set(spec.acceptance.map((item) => item.id));
  for (const task of value.tasks) {
    requiredText(task.title, 'task.title');
    idList(task.requirementIds, requirements, task.id);
    idList(task.acceptanceIds, acceptance, task.id);
    list(task.files, 'task.files');
    list(task.verification, 'task.verification');
    list(task.dependsOn, 'task.dependsOn', false);
    assert(
      unique(task.dependsOn) &&
        task.dependsOn.every((id) => tasks.has(id) && id !== task.id),
      'Invalid task dependencies',
    );
    assert(
      task.acceptanceIds.every((id) =>
        spec.acceptance
          .find((ac) => ac.id === id)
          .requirementIds.every((req) => task.requirementIds.includes(req)),
      ),
      'Task/acceptance requirement mapping mismatch',
    );
  }
  const visit = (id, active = new Set(), done = new Set()) => {
    if (done.has(id)) return;
    assert(!active.has(id), 'Task dependency cycle');
    active.add(id);
    for (const dep of value.tasks.find((item) => item.id === id).dependsOn)
      visit(dep, active, done);
    active.delete(id);
    done.add(id);
  };
  for (const id of tasks) visit(id);
  assert(
    [...acceptance].every((id) =>
      value.tasks.some((task) => task.acceptanceIds.includes(id)),
    ),
    'Plan omits acceptance criteria',
  );
}
export function validateImplementation(value, spec, plan, specDigest) {
  assert(
    record(value) && value.specDigest === specDigest,
    'Implementation must bind current specDigest',
  );
  requiredText(value.summary, 'implementation.summary');
  const tasks = new Set(plan.tasks.map((item) => item.id));
  idList(value.completedTaskIds, tasks, 'completedTaskIds');
  assert(
    value.completedTaskIds.length === tasks.size,
    'Implementation must cover all planned tasks',
  );
  assert(Array.isArray(value.traceability), 'Missing traceability');
  const acceptance = new Set(spec.acceptance.map((item) => item.id));
  assert(
    value.traceability.length === acceptance.size &&
      unique(value.traceability.map((item) => item.acceptanceId)),
    'Traceability must cover acceptance exactly once',
  );
  for (const row of value.traceability) {
    assert(acceptance.has(row.acceptanceId), 'Unknown acceptance trace');
    list(row.files, 'trace.files');
    list(row.tests, 'trace.tests', false);
    requiredText(row.evidence, 'trace.evidence');
    if (spec.scope.some((path) => path === 'src' || path.startsWith('src/')))
      assert(
        row.tests.length > 0,
        'Source changes require a test mapping for each criterion',
      );
  }
}
export function validateReview(value, spec, specDigest, candidateDigest) {
  assert(
    record(value) &&
      value.specDigest === specDigest &&
      value.candidateDigest === candidateDigest,
    'Review is stale or not bound to current candidate',
  );
  requiredText(value.reviewer, 'reviewer');
  assert(
    value.reviewerType === 'agent' || value.reviewerType === 'human-attested',
    'Invalid reviewerType',
  );
  assert(value.accepted === true, 'Review did not accept candidate');
  assert(Array.isArray(value.findings), 'Review findings must be an array');
  for (const finding of value.findings) {
    requiredText(finding.id, 'finding.id');
    requiredText(finding.evidence, 'finding.evidence');
    assert(
      ['blocker', 'high', 'medium', 'low'].includes(finding.severity) &&
        typeof finding.resolved === 'boolean',
      'Invalid review finding',
    );
    assert(
      finding.resolved || !['blocker', 'high'].includes(finding.severity),
      'Unresolved blocking review finding',
    );
  }
  assert(
    Array.isArray(value.acceptanceEvidence) &&
      value.acceptanceEvidence.length === spec.acceptance.length &&
      unique(value.acceptanceEvidence.map((item) => item.acceptanceId)),
    'Review must cover acceptance exactly once',
  );
  for (const row of value.acceptanceEvidence) {
    assert(
      spec.acceptance.some((ac) => ac.id === row.acceptanceId),
      'Unknown review criterion',
    );
    requiredText(row.evidence, 'review evidence');
  }
  list(value.remainingRisks, 'remainingRisks', false);
}
export function templateFor(stage, id, specDigest = '', candidateDigest = '') {
  const spec = {
    schemaVersion: 1,
    id: `SPEC-${id}`,
    revision: '1.0.0',
    goal: '',
    risk: 'low',
    scope: [],
    nonGoals: [],
    constraints: [],
    exceptions: [],
    risks: [],
    requirements: [{ id: 'FR-001', text: '' }],
    acceptance: [
      {
        id: 'AC-001',
        requirementIds: ['FR-001'],
        given: '',
        when: '',
        then: '',
        verification: '',
      },
    ],
    openQuestions: [],
  };
  return (
    {
      analyze: {
        summary: '',
        currentBehavior: '',
        targetBehavior: '',
        sourceFiles: [],
        questions: [],
      },
      specify: spec,
      plan: {
        specDigest,
        design: '',
        decisions: [],
        tasks: [
          {
            id: 'TASK-001',
            title: '',
            requirementIds: ['FR-001'],
            acceptanceIds: ['AC-001'],
            dependsOn: [],
            files: [],
            verification: [],
          },
        ],
      },
      implement: {
        specDigest,
        summary: '',
        completedTaskIds: ['TASK-001'],
        traceability: [
          { acceptanceId: 'AC-001', files: [], tests: [], evidence: '' },
        ],
      },
      review: {
        specDigest,
        candidateDigest,
        reviewer: 'agent:current-session',
        reviewerType: 'agent',
        accepted: false,
        findings: [],
        acceptanceEvidence: [{ acceptanceId: 'AC-001', evidence: '' }],
        remainingRisks: [],
      },
    }[stage] ?? null
  );
}
