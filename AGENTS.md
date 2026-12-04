# SWELIX AI Skills: contributor guide

This repo holds agent skills for AI-driven engineers and designers, written by Milos Tanaskovic (SWELIX AI). Every skill follows the open [Agent Skills specification](https://agentskills.io/specification), so one folder works in GitHub Copilot, Claude Code, Codex, Gemini CLI and any agent that installs through `npx skills`.

The skills are original work. The architecture is inspired by [mattpocock/skills](https://github.com/mattpocock/skills); never copy text from it or from any other skill collection.

## Layout

```text
skills/
  engineering/   promoted: planning, building, testing, reviewing, shipping
  frontend/      promoted: UI architecture, auditing, accessibility
  in-progress/   drafts: public for feedback, never shipped in a release
docs/
  authoring/     the skill template
  resources.md   the specs, client docs and inspiration this repo builds on
scripts/         validate-skills.mjs: checks every rule here that a script can check
```

Each skill is a folder named after the skill, containing `SKILL.md` and optional `references/`, `assets/` and `scripts/` folders.

**Promoted** buckets (`engineering/`, `frontend/`) ship in releases. A skill moves into one only when it meets every rule below. Each bucket has a `README.md` that lists every skill in it, grouped as **User-invoked** and **Model-invoked**, with the skill name linked to its `SKILL.md` and a one-line description. `in-progress/README.md` uses a flat list.

## Skill anatomy

Start every new skill from [docs/authoring/SKILL.template.md](docs/authoring/SKILL.template.md). Copy it to `skills/<bucket>/<skill-name>/SKILL.md` and replace every placeholder.

### Frontmatter

| Field | Rule |
| --- | --- |
| `name` | Required. Lowercase letters, digits and single hyphens, at most 64 characters, identical to the folder name. No prefixes such as `swelix:`; plugins add their own namespace. |
| `description` | Required, at most 1024 characters. Lead with what the skill does, then `Use when` followed by the distinct situations that should trigger it. This line is always loaded, so every word must earn its place. User-invoked skills end with `Run only when the user explicitly asks for /<skill-name>.` because some agents ignore `disable-model-invocation`. |
| `disable-model-invocation` | `true` on every user-invoked skill. Omit it on model-invoked skills. |
| `argument-hint` | Optional, user-invoked skills only. A short hint shown after the slash command, such as `[issue or spec link]`. |

`disable-model-invocation` and `argument-hint` are client extensions that GitHub Copilot and Claude Code document. The strict reference validator (`agentskills validate`) reports them as unexpected fields, so this repo treats those two, and only those two, as allowed additions to the spec. Add any other field only with a reason recorded in the pull request, and add it to `ALLOWED_FIELDS` in `scripts/validate-skills.mjs` in the same change; client-specific fields such as `context`, `allowed-tools` and `user-invocable` behave differently across agents.

### Body

- Keep `SKILL.md` under the spec's 500-line limit; most skills need far fewer. Move material that only some runs need into `references/` and link it with a relative path using `/` separators, one level deep.
- Write numbered steps. End each step on a **completion criterion** the agent can check, such as "every acceptance criterion maps to a task".
- State the target behavior. Use a prohibition only for a hard guardrail, and pair it with what to do instead.
- Name a skill's output: what it returns, in what shape, and where it writes it.

## Invocation

Every skill is exactly one of two kinds.

- **User-invoked** skills are workflows a person starts by typing a slash command, such as `/clarify`. They orchestrate steps, may change files and set `disable-model-invocation: true` so agents that honor it never start them on their own; their description covers the agents that do not.
- **Model-invoked** skills hold reusable discipline, such as how to write a good test. An agent loads them when the task fits, and a person can still type them.

Composition flows one way: a user-invoked skill may load model-invoked skills. It never starts another user-invoked skill; it names that command as a suggested next step and lets the person run it. A model-invoked skill never starts a user-invoked one.

Choose names that do not collide with commands agents already ship, such as `/review`, `/code-review`, `/debug`, `/verify`, `/run` or `/init`.

## Standalone behavior

People install a subset of skills, so every skill must work on its own.

- When a skill benefits from another skill, name it and say what it adds, then give a short inline fallback for when it is not installed. Example: "Load `test-first` if available. Otherwise write one failing test through the public interface, make it pass, then repeat."
- Setup is optional. When `docs/swelix.md`, the project configuration written by `/setup-swelix`, exists in the target repo, read it and follow it. When it is missing, detect what you need from the repo and ask the person for anything you cannot detect.
- Report missing context plainly. A review with no spec says so instead of implying the change matches its intent.

## Approval boundaries

Skills may read files, search the repo and run read-only commands freely. Each `SKILL.md` lists its side effects in a `## Boundaries` section, and every skill asks for explicit approval before it:

- commits, pushes, opens or merges a pull request, or creates a release;
- publishes to an issue tracker, project board or any other external service;
- deletes files, rewrites history, or changes CI, secrets or deployment configuration;
- installs dependencies or runs commands that reach the network or change state outside the working tree;
- edits files outside the scope it declared.

Evidence must be honest. Report checks that ran with their results, and name checks that could not run. Keep verified findings separate from assumptions.

## Voice

Write like a senior engineer explaining a practice to a capable peer: practical, specific, and free of hype. Prefer plain words, short sentences, active voice and second person. Explain trade-offs instead of declaring one true way. Examples stay stack-agnostic unless the skill belongs to a stack pack.

## Adding or changing a skill

1. Create or edit `skills/<bucket>/<skill-name>/SKILL.md` from the template.
2. Run `npm install` once, then `npm run validate`. It checks frontmatter, folder names, reserved names, `## Boundaries`, bucket `README.md` entries, local links and stray `SKILL.md` files, and CI runs it on every push and pull request. Rules it cannot check, such as voice and standalone behavior, are yours to review. For a second opinion from the spec's reference validator, run `pip install skills-ref` once, then `agentskills validate skills/<bucket>/<skill-name>`; the only acceptable errors are the two allowed extension fields.
3. Add or update the skill's entry in its bucket `README.md` under the right invocation group.
4. Confirm the skill works without any other SWELIX skill installed and lists its boundaries.
