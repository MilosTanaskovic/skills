---
name: skill-name
description: One sentence on what the skill does. Use when <first distinct situation> or <second distinct situation>. Run only when the user explicitly asks for /skill-name.
disable-model-invocation: true
argument-hint: "[what the person passes after the command]"
---

<!--
SWELIX skill template. Copy this file to skills/<bucket>/<skill-name>/SKILL.md,
replace every placeholder, and delete these comments.

User-invoked skill: keep `disable-model-invocation: true`, the "Run only when..." sentence
in the description and, optionally, `argument-hint`.
Model-invoked skill: delete `disable-model-invocation`, `argument-hint` and the
"Run only when..." sentence.
-->

# Skill title

One or two sentences on the outcome this skill produces and why it matters.

## Inputs

- What the skill needs, such as a spec, a diff or a file path.
- Where it looks when the person does not supply it, and what it asks for when it cannot find it.
- Project configuration from `/setup-swelix`, if present. Detect from the repo when it is missing.

## Process

1. **First step.** What to do. Done when: a checkable condition holds.
2. **Second step.** What to do. Load `other-skill` if available for <what it adds>; otherwise <short inline fallback>. Done when: a checkable condition holds.
3. **Report.** Return the output described below. Done when: every item in the output is present or explicitly marked as not applicable.

## Output

The exact shape of what the skill returns or writes, and where.

```markdown
## Summary
...
## Findings
...
## Not verified
...
```

## Boundaries

- **Changes:** the files or systems this skill may change, or "none: read-only".
- **Asks first:** the actions that need explicit approval, such as committing, publishing to a tracker or installing a dependency.
- **Next step:** the user-invoked skill to suggest when this one finishes, such as `/next-skill`.

<!-- Optional: move material that only some runs need into references/<topic>.md and link it here. -->
