#!/usr/bin/env node
// Checks every rule from AGENTS.md that a script can check.
// Usage: node scripts/validate-skills.mjs [repo-root]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const BUCKETS = {
  engineering: 'promoted',
  frontend: 'promoted',
  'in-progress': 'draft',
};

// Spec fields this repo uses, plus the two client extensions AGENTS.md allows.
// Adding a field here needs a reason recorded in the pull request.
const ALLOWED_FIELDS = new Set(['name', 'description', 'disable-model-invocation', 'argument-hint']);
const RESERVED_NAMES = new Set(['review', 'code-review', 'debug', 'verify', 'run', 'init']);
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;
const MAX_SKILL_LINES = 500;
const TEMPLATE_PATH = 'docs/authoring/SKILL.template.md';
const IGNORED_DIRS = new Set(['.git', 'node_modules']);
const USER_GROUP = 'User-invoked';
const MODEL_GROUP = 'Model-invoked';

export function userInvokedSentence(name) {
  return `Run only when the user explicitly asks for /${name}.`;
}

function readText(file) {
  return readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function walk(dir, onFile) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, onFile);
    else if (entry.isFile()) onFile(full);
  }
}

export function parseSkillFile(text) {
  const lines = text.split('\n');
  if (lines[0] !== '---') return { error: 'must start with a "---" frontmatter line' };
  const end = lines.indexOf('---', 1);
  if (end === -1) return { error: 'frontmatter is not closed with a "---" line' };

  let frontmatter;
  try {
    frontmatter = parse(lines.slice(1, end).join('\n'));
  } catch (error) {
    return { error: `frontmatter is not valid YAML: ${error.message.split('\n')[0]}` };
  }
  if (!frontmatter || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
    return { error: 'frontmatter must be a YAML mapping' };
  }

  const lineCount = lines.at(-1) === '' ? lines.length - 1 : lines.length;
  return { frontmatter, body: lines.slice(end + 1).join('\n'), lineCount };
}

export function validateFrontmatter(frontmatter, { expectedName } = {}) {
  const errors = [];
  const { name, description } = frontmatter;

  for (const key of Object.keys(frontmatter)) {
    if (!ALLOWED_FIELDS.has(key)) errors.push(`unknown frontmatter field "${key}"`);
  }

  const nameIsValid = typeof name === 'string' && NAME_PATTERN.test(name) && name.length <= MAX_NAME_LENGTH;
  if (typeof name !== 'string' || name === '') {
    errors.push('"name" is required');
  } else if (!nameIsValid) {
    errors.push(`"name" must be lowercase letters, digits and single hyphens, at most ${MAX_NAME_LENGTH} characters`);
  }
  if (nameIsValid && expectedName !== undefined && name !== expectedName) {
    errors.push(`"name" is "${name}" but the folder is "${expectedName}"`);
  }
  if (nameIsValid && RESERVED_NAMES.has(name)) {
    errors.push(`"name" "${name}" collides with a command agents already ship`);
  }

  if (typeof description !== 'string' || description.trim() === '') {
    errors.push('"description" is required');
  } else {
    const length = [...description].length;
    if (length > MAX_DESCRIPTION_LENGTH) {
      errors.push(`"description" is ${length} characters; the limit is ${MAX_DESCRIPTION_LENGTH}`);
    }
    if (!description.includes('Use when')) {
      errors.push('"description" must say "Use when" followed by the situations that trigger the skill');
    }
  }

  const hasInvocationField = Object.hasOwn(frontmatter, 'disable-model-invocation');
  if (hasInvocationField && frontmatter['disable-model-invocation'] !== true) {
    errors.push('"disable-model-invocation" must be true; omit it on model-invoked skills');
  }
  const userInvoked = frontmatter['disable-model-invocation'] === true;

  if (Object.hasOwn(frontmatter, 'argument-hint')) {
    const hint = frontmatter['argument-hint'];
    if (!userInvoked) errors.push('"argument-hint" is only for user-invoked skills');
    else if (typeof hint !== 'string' || hint.trim() === '') errors.push('"argument-hint" must be a non-empty string');
  }

  if (typeof description === 'string' && nameIsValid) {
    if (userInvoked && !description.trimEnd().endsWith(userInvokedSentence(name))) {
      errors.push(`user-invoked "description" must end with "${userInvokedSentence(name)}"`);
    }
    if (!userInvoked && description.includes('Run only when the user explicitly asks for')) {
      errors.push('model-invoked "description" must not restrict itself to explicit requests');
    }
  }

  return { errors, userInvoked };
}

function blankCode(markdown) {
  const withoutComments = markdown.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ''));
  let fence = null;
  return withoutComments
    .split('\n')
    .map((line) => {
      const marker = line.match(/^\s*(`{3,}|~{3,})/);
      if (marker && (fence === null || marker[1][0] === fence[0])) {
        fence = fence === null ? marker[1] : null;
        return '';
      }
      if (fence !== null) return '';
      return line.replace(/(`+)[^`]*?\1/g, '');
    });
}

export function extractLinks(markdown) {
  const links = [];
  let heading = null;
  blankCode(markdown).forEach((line, index) => {
    const h2 = line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (h2) heading = h2[1];
    for (const match of line.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      links.push({ target: match[1], line: index + 1, heading });
    }
    const definition = line.match(/^\s{0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/);
    if (definition) links.push({ target: definition[1], line: index + 1, heading });
  });
  return links;
}

function isExternal(target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('//');
}

function resolveLink(file, target) {
  const clean = target.replace(/[#?].*$/, '');
  if (clean === '') return null;
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    // Keep the raw target; the existence check reports it.
  }
  return path.resolve(path.dirname(file), decoded);
}

function checkLinks(root, file, skillDir, report) {
  const rel = toPosix(path.relative(root, file));
  const isSkillFile = skillDir !== null && path.basename(file) === 'SKILL.md';

  for (const { target, line } of extractLinks(readText(file))) {
    if (isExternal(target)) continue;
    const where = `${rel}:${line}`;
    if (target.includes('\\')) {
      report(where, `link "${target}" must use "/" separators`);
      continue;
    }
    if (target.startsWith('/')) {
      report(where, `link "${target}" must be a relative path`);
      continue;
    }
    const resolved = resolveLink(file, target);
    if (resolved === null) continue;
    if (!existsSync(resolved)) {
      report(where, `link "${target}" points to a file that does not exist`);
      continue;
    }
    if (skillDir === null) continue;

    const inside = path.relative(skillDir, resolved);
    if (inside.startsWith('..') || path.isAbsolute(inside)) {
      report(where, `link "${target}" leaves the skill folder; installers copy only the folder`);
    } else if (isSkillFile && inside.split(path.sep).length > 2) {
      report(where, `link "${target}" is nested too deep; keep references one level below SKILL.md`);
    }
  }
}

function checkCatalog(root, bucket, kind, skills, report) {
  const readmePath = path.join(root, 'skills', bucket, 'README.md');
  const rel = toPosix(path.relative(root, readmePath));
  if (!existsSync(readmePath)) {
    report(rel, 'bucket README.md is missing');
    return;
  }

  const links = extractLinks(readText(readmePath));
  const headings = new Set(
    blankCode(readText(readmePath))
      .map((line) => line.match(/^##\s+(.+?)\s*#*\s*$/)?.[1])
      .filter(Boolean),
  );
  if (kind === 'promoted') {
    for (const group of [USER_GROUP, MODEL_GROUP]) {
      if (!headings.has(group)) report(rel, `missing the "## ${group}" section`);
    }
  }

  const bucketDir = path.dirname(readmePath);
  for (const skill of skills) {
    const entries = links.filter(
      ({ target }) => !isExternal(target) && resolveLink(readmePath, target) === path.join(bucketDir, skill.folder, 'SKILL.md'),
    );
    if (entries.length === 0) {
      report(rel, `does not list "${skill.folder}"; link it to ${skill.folder}/SKILL.md`);
      continue;
    }
    if (kind !== 'promoted' || skill.userInvoked === null) continue;
    const expected = skill.userInvoked ? USER_GROUP : MODEL_GROUP;
    if (!entries.some(({ heading }) => heading === expected)) {
      report(rel, `lists "${skill.folder}" outside "## ${expected}"`);
    }
  }
}

export function validateRepo(root) {
  root = path.resolve(root);
  const errors = [];
  const report = (where, message) => errors.push(`${where}: ${message}`);
  const skills = [];
  const namesSeen = new Map();
  const skillsRoot = path.join(root, 'skills');

  const allFiles = [];
  walk(root, (file) => allFiles.push(file));

  for (const file of allFiles) {
    if (path.basename(file).toLowerCase() !== 'skill.md') continue;
    const parts = toPosix(path.relative(root, file)).split('/');
    const expectedLayout = parts.length === 4 && parts[0] === 'skills' && parts[3] === 'SKILL.md';
    if (!expectedLayout || !Object.hasOwn(BUCKETS, parts[1])) {
      report(parts.join('/'), 'skill files must live at skills/<bucket>/<skill-name>/SKILL.md; installers pick up any SKILL.md');
    }
  }

  if (!existsSync(skillsRoot)) {
    report('skills', 'folder is missing');
  } else {
    for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
      if (entry.isDirectory() && !Object.hasOwn(BUCKETS, entry.name)) {
        report(`skills/${entry.name}`, `unknown bucket; use one of ${Object.keys(BUCKETS).join(', ')}`);
      }
    }
  }

  for (const [bucket, kind] of Object.entries(BUCKETS)) {
    const bucketDir = path.join(skillsRoot, bucket);
    if (!existsSync(bucketDir)) {
      report(`skills/${bucket}`, 'bucket folder is missing');
      continue;
    }
    const bucketSkills = [];

    for (const entry of readdirSync(bucketDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skillDir = path.join(bucketDir, entry.name);
      const skillPath = path.join(skillDir, 'SKILL.md');
      const rel = `skills/${bucket}/${entry.name}/SKILL.md`;
      const skill = { bucket, folder: entry.name, dir: skillDir, userInvoked: null };
      bucketSkills.push(skill);
      skills.push(skill);

      if (!existsSync(skillPath)) {
        report(`skills/${bucket}/${entry.name}`, 'skill folder has no SKILL.md');
        continue;
      }
      const parsed = parseSkillFile(readText(skillPath));
      if (parsed.error) {
        report(rel, parsed.error);
        continue;
      }

      const { errors: fieldErrors, userInvoked } = validateFrontmatter(parsed.frontmatter, { expectedName: entry.name });
      fieldErrors.forEach((message) => report(rel, message));
      skill.userInvoked = userInvoked;

      if (parsed.lineCount >= MAX_SKILL_LINES) {
        report(rel, `has ${parsed.lineCount} lines; keep SKILL.md under ${MAX_SKILL_LINES} and move detail into references/`);
      }
      if (!/^## Boundaries\s*$/m.test(parsed.body)) {
        report(rel, 'missing the "## Boundaries" section');
      }

      const name = parsed.frontmatter.name;
      if (typeof name === 'string') {
        if (namesSeen.has(name)) report(rel, `"name" "${name}" is already used by ${namesSeen.get(name)}`);
        else namesSeen.set(name, rel);
      }
    }

    checkCatalog(root, bucket, kind, bucketSkills, report);
  }

  const templatePath = path.join(root, TEMPLATE_PATH);
  if (existsSync(templatePath)) {
    const parsed = parseSkillFile(readText(templatePath));
    if (parsed.error) {
      report(TEMPLATE_PATH, parsed.error);
    } else {
      validateFrontmatter(parsed.frontmatter).errors.forEach((message) => report(TEMPLATE_PATH, message));
      if (!/^## Boundaries\s*$/m.test(parsed.body)) report(TEMPLATE_PATH, 'missing the "## Boundaries" section');
    }
  }

  const markdownFiles = allFiles.filter((file) => file.toLowerCase().endsWith('.md'));
  for (const file of markdownFiles) {
    const owner = skills.find((skill) => !path.relative(skill.dir, file).startsWith('..'));
    checkLinks(root, file, owner ? owner.dir : null, report);
  }

  return { errors, skills, markdownFiles };
}

function main() {
  const root = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    console.error(`Not a directory: ${root}`);
    process.exit(2);
  }

  const { errors, skills, markdownFiles } = validateRepo(root);
  const promoted = skills.filter((skill) => BUCKETS[skill.bucket] === 'promoted').length;
  const summary = `${skills.length} skills (${promoted} promoted, ${skills.length - promoted} drafts) and ${markdownFiles.length} Markdown files`;

  if (errors.length > 0) {
    console.error(`Skill validation failed with ${errors.length} error(s) in ${summary}:\n`);
    errors.forEach((error) => console.error(`  ${error}`));
    process.exit(1);
  }
  console.log(`Skill validation passed: ${summary}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
