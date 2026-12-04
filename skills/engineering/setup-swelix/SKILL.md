---
name: setup-swelix
description: Detects a repository's stack, issue tracker, docs location and quality checks, confirms them with you, and records them in docs/swelix.md so other SWELIX skills follow your conventions instead of guessing. Use when adding SWELIX skills to a repository for the first time, or when its tracker, docs layout or check commands change. Run only when the user explicitly asks for /setup-swelix.
disable-model-invocation: true
argument-hint: "[optional notes, such as 'we track work in Jira']"
---

# Set up SWELIX skills

Record how this repository works, once, in a file every SWELIX skill reads: where work is tracked, where plans and decisions are written, and which checks prove a change is ready. Detect first, ask only about what you cannot detect, and write nothing until the person approves a preview.

Other SWELIX skills work without this file; they detect what they need on every run. The file makes them faster and consistent, and it lets the person correct a detection once instead of every time.

## Inputs

- The repository in the current working directory.
- Optional notes passed after the command. Treat them as answers that override detection.
- An existing `docs/swelix.md`, if this is a re-run. Every value in it is the person's confirmed answer, whether the skill wrote it or the person edited it by hand.

## Process

1. **Detect.** Collect evidence for every field in [the config template](assets/swelix.md), using the signals in [references/detection.md](references/detection.md). Read files and run read-only commands only, each probe on its own so one missing tool does not stop the rest. Give every value a source: a file, a command, or "default for <tracker>" for values the tracker implies. A recommendation is not a detection: when the only value is one detection.md recommends, such as `docs/specs/` for a missing folder, mark the field "not found" and carry the recommendation into step 2. Done when: every field has a value with its source, is marked "not found", or has competing candidates you can name.

2. **Confirm with the person.** Send one message with two parts:
   - A table of values with their sources, so the person can correct a wrong guess in a word.
   - Numbered questions for every field marked "not found" or with competing candidates. Give your recommended answer with each question, worded so "yes" accepts it.

   Say that a single "yes" accepts every recommendation and every value in the table, and that the person can answer by number to change one. Ask about the issue tracker only when detection is unclear; offer GitHub Issues, GitLab Issues, local Markdown files, or another tracker the person describes in a sentence, such as Jira, Linear or Azure Boards. When the repository has no user interface, leave out every frontend question.

   On a re-run, keep every value already in `docs/swelix.md`, and let the table and questions cover only the fields where fresh detection found a different value from a real source, with both values side by side, plus any field the file does not have yet. Recommend the fresh value when its source is CI or a project file, because the repository changed under the config. Recommend the file's value when fresh detection only offers a default or a recommendation, because the person chose it. When there is nothing to show, say so and skip to step 6.

   Done when: every field has a confirmed value or an explicit "none". A value the person did not correct counts as confirmed once they reply.

3. **Offer to run the checks.** Ask one question listing the confirmed check commands in table order, install first, and whether to run them once now. Give no recommended answer: install, build and test commands can download packages, reach the network or change files, so this needs an explicit yes. When install fails, mark the checks after it "not run: install failed". A check not run this time keeps the `Last result` already in `docs/swelix.md`, if any. Done when: every check is marked "passed", "failed: <one-line reason>", "not run", or keeps its previous result.

4. **Preview every change.** Before writing anything, show the person:
   - The full content of `docs/swelix.md` on a first run. On a re-run, only the lines that change.
   - The pointer block for the agent instructions file, described in step 5, and which file it goes into.

   Done when: the person approves the preview or edits it until they do.

5. **Write.** Fill [the config template](assets/swelix.md) with the approved values and write it to `docs/swelix.md`. Set `Last updated` to today's date only when another line changes; when nothing else changes, leave the file untouched. Keep the template's HTML comments; they guide hand edits. Leave out the Frontend section when the repository has no user interface. Write LF line endings; Git converts them when the repository asks it to.

   Then put the pointer block below in the agent instructions file the repository already uses, choosing the first that exists: `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `GEMINI.md`. Append it at the end of the file so that exactly one blank line separates it from the existing text, adding a blank line only when the file does not already end with one. Make the link relative to that file, such as `../docs/swelix.md` from `.github/`. When none exists, ask whether to create `AGENTS.md`, which most agents read, or to skip the pointer.

   ```markdown
   <!-- swelix:start -->
   ## SWELIX skills

   Project conventions for SWELIX skills (issue tracker, docs location, quality checks) are in [docs/swelix.md](docs/swelix.md). Read it before planning, building or reviewing a change.
   <!-- swelix:end -->
   ```

   When the markers already exist, replace only the text between them and leave everything outside them unchanged. Done when: the files on disk match the approved preview, and the instructions file contains exactly one `swelix:start` marker.

6. **Report.** Return the output below. Done when: every item is present.

## Output

A short report in the chat:

```markdown
## SWELIX setup
- Config: docs/swelix.md (created | updated: <fields> | unchanged)
- Pointer: <instructions file> (added | updated | unchanged | skipped)
- Checks: <command>: passed | failed: <reason> | not run
- Recorded as none: <fields whose value is "none", or "nothing">
- Notes: <missing tools such as gh or glab, instructions that name things the repository lacks, and anything else the person should fix, or "none">
- Next: <the next step from Boundaries, or "none" when neither skill is installed>
```

## Boundaries

- **Changes:** `docs/swelix.md` and the marked block in one agent instructions file, both only after the person approves the preview. Nothing else.
- **Asks first:** running any check command, creating an instructions file that does not exist, and replacing any value already in `docs/swelix.md`.
- **Leaves to the person:** committing and pushing the new files, installing tools such as `gh` or `glab`, and creating labels or projects in the tracker.
- **Next step:** suggest `/clarify` to shape the first change, or `/ask-swelix` to pick a skill, when either appears in your available skills. This skill never starts them.
