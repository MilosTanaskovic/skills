import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { userInvokedSentence, validateRepo } from './validate-skills.mjs';

const scriptPath = fileURLToPath(new URL('./validate-skills.mjs', import.meta.url));
const tempRoots = [];

after(() => tempRoots.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function skill({ name, user = false, body = '', boundaries = true, extraFrontmatter = '' }) {
  const description = `Does one thing well. Use when testing the validator.${user ? ` ${userInvokedSentence(name)}` : ''}`;
  return [
    '---',
    `name: ${name}`,
    `description: ${description}`,
    ...(user ? ['disable-model-invocation: true'] : []),
    ...(extraFrontmatter ? [extraFrontmatter] : []),
    '---',
    '',
    `# ${name}`,
    '',
    body,
    '',
    ...(boundaries ? ['## Boundaries', '', '- **Changes:** none: read-only.', ''] : []),
  ].join('\n');
}

function validFixture() {
  return {
    'AGENTS.md': 'Start from [the template](docs/authoring/SKILL.template.md).\n',
    'docs/authoring/SKILL.template.md': skill({ name: 'skill-name', user: true }),
    'skills/engineering/README.md': [
      '# Engineering skills',
      '',
      '## User-invoked',
      '',
      '- **[plan-it](plan-it/SKILL.md)**: Plans a change.',
      '',
      '## Model-invoked',
      '',
      '_None yet._',
      '',
    ].join('\n'),
    'skills/engineering/plan-it/SKILL.md': skill({
      name: 'plan-it',
      user: true,
      body: 'Read [the checklist](references/checklist.md) when needed.',
    }),
    'skills/engineering/plan-it/references/checklist.md': '# Checklist\n',
    'skills/frontend/README.md': [
      '# Frontend skills',
      '',
      '## User-invoked',
      '',
      '_None yet._',
      '',
      '## Model-invoked',
      '',
      '- **[ui-rules](ui-rules/SKILL.md)**: UI rules.',
      '',
    ].join('\n'),
    'skills/frontend/ui-rules/SKILL.md': skill({ name: 'ui-rules' }),
    'skills/in-progress/README.md': '# In-progress skills\n\n- [draft-idea](draft-idea/SKILL.md): A draft.\n',
    'skills/in-progress/draft-idea/SKILL.md': skill({ name: 'draft-idea' }),
  };
}

function writeRepo(files, { crlf = false } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'swelix-validate-'));
  tempRoots.push(root);
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, ...rel.split('/'));
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, crlf ? content.replace(/\n/g, '\r\n') : content);
  }
  return root;
}

describe('validateRepo', () => {
  test('accepts a repo that follows every rule, with LF or CRLF line endings', () => {
    for (const crlf of [false, true]) {
      const { errors, skills } = validateRepo(writeRepo(validFixture(), { crlf }));
      assert.deepEqual(errors, []);
      assert.equal(skills.length, 3);
    }
  });

  const failures = [
    {
      rule: 'name must match the folder',
      mutate: (f) => {
        f['skills/frontend/ui-rules/SKILL.md'] = skill({ name: 'ui-guide' });
      },
      expected: 'skills/frontend/ui-rules/SKILL.md: "name" is "ui-guide" but the folder is "ui-rules"',
    },
    {
      rule: 'frontmatter must be valid YAML',
      mutate: (f) => {
        f['skills/frontend/ui-rules/SKILL.md'] = '---\nname: ui-rules\ndescription: [unclosed\n---\n';
      },
      expected: 'skills/frontend/ui-rules/SKILL.md: frontmatter is not valid YAML',
    },
    {
      rule: 'only allowed frontmatter fields',
      mutate: (f) => {
        f['skills/frontend/ui-rules/SKILL.md'] = skill({ name: 'ui-rules', extraFrontmatter: 'context: fork' });
      },
      expected: 'unknown frontmatter field "context"',
    },
    {
      rule: 'user-invoked description ends with the explicit-request sentence',
      mutate: (f) => {
        f['skills/engineering/plan-it/SKILL.md'] = [
          '---',
          'name: plan-it',
          'description: Plans a change. Use when planning.',
          'disable-model-invocation: true',
          '---',
          '',
          '## Boundaries',
          '',
        ].join('\n');
      },
      expected: `user-invoked "description" must end with "${userInvokedSentence('plan-it')}"`,
    },
    {
      rule: 'names avoid commands agents already ship',
      mutate: (f) => {
        f['skills/frontend/debug/SKILL.md'] = skill({ name: 'debug' });
        f['skills/frontend/README.md'] += '- [debug](debug/SKILL.md): Debugs.\n';
      },
      expected: '"name" "debug" collides with a command agents already ship',
    },
    {
      rule: 'names are unique across buckets',
      mutate: (f) => {
        f['skills/in-progress/ui-rules/SKILL.md'] = skill({ name: 'ui-rules' });
        f['skills/in-progress/README.md'] += '- [ui-rules](ui-rules/SKILL.md): Duplicate.\n';
      },
      expected: '"name" "ui-rules" is already used by skills/frontend/ui-rules/SKILL.md',
    },
    {
      rule: 'every skill declares its boundaries',
      mutate: (f) => {
        f['skills/frontend/ui-rules/SKILL.md'] = skill({ name: 'ui-rules', boundaries: false });
      },
      expected: 'skills/frontend/ui-rules/SKILL.md: missing the "## Boundaries" section',
    },
    {
      rule: 'every skill is listed in its bucket README',
      mutate: (f) => {
        f['skills/frontend/README.md'] = f['skills/frontend/README.md'].replace(/- \*\*\[ui-rules\].*\n/, '');
      },
      expected: 'skills/frontend/README.md: does not list "ui-rules"',
    },
    {
      rule: 'promoted skills are listed under their invocation group',
      mutate: (f) => {
        f['skills/engineering/README.md'] = f['skills/engineering/README.md']
          .replace('- **[plan-it](plan-it/SKILL.md)**: Plans a change.', '_None yet._')
          .replace('## Model-invoked\n\n_None yet._', '## Model-invoked\n\n- [plan-it](plan-it/SKILL.md): Plans.');
      },
      expected: 'skills/engineering/README.md: lists "plan-it" outside "## User-invoked"',
    },
    {
      rule: 'relative links resolve',
      mutate: (f) => {
        f['AGENTS.md'] += 'See [the guide](docs/missing.md).\n';
      },
      expected: 'AGENTS.md:2: link "docs/missing.md" points to a file that does not exist',
    },
    {
      rule: 'skill files link only inside their folder',
      mutate: (f) => {
        f['skills/frontend/ui-rules/SKILL.md'] = skill({ name: 'ui-rules', body: 'See [AGENTS](../../../AGENTS.md).' });
      },
      expected: 'link "../../../AGENTS.md" leaves the skill folder',
    },
    {
      rule: 'SKILL.md files live only at skills/<bucket>/<skill-name>/',
      mutate: (f) => {
        f['docs/examples/SKILL.md'] = skill({ name: 'examples' });
      },
      expected: 'docs/examples/SKILL.md: skill files must live at skills/<bucket>/<skill-name>/SKILL.md',
    },
  ];

  for (const { rule, mutate, expected } of failures) {
    test(`rejects a repo that breaks: ${rule}`, () => {
      const files = validFixture();
      mutate(files);
      const { errors } = validateRepo(writeRepo(files));
      assert.ok(
        errors.some((error) => error.includes(expected)),
        `expected an error containing:\n  ${expected}\ngot:\n  ${errors.join('\n  ') || '(no errors)'}`,
      );
    });
  }
});

describe('validate-skills CLI', () => {
  test('exits 0 on a valid repo and 1 with the errors listed on an invalid one', () => {
    const valid = spawnSync(process.execPath, [scriptPath, writeRepo(validFixture())], { encoding: 'utf8' });
    assert.equal(valid.status, 0, valid.stderr);
    assert.match(valid.stdout, /Skill validation passed: 3 skills \(2 promoted, 1 drafts\)/);

    const files = validFixture();
    delete files['skills/frontend/README.md'];
    const invalid = spawnSync(process.execPath, [scriptPath, writeRepo(files)], { encoding: 'utf8' });
    assert.equal(invalid.status, 1);
    assert.match(invalid.stderr, /skills\/frontend\/README\.md: bucket README\.md is missing/);
  });
});
