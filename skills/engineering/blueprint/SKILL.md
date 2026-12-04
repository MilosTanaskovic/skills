---
name: blueprint
description: Turns an agreed brief into a spec and a set of small slices, each delivering working behavior that can be verified on its own, with the slices each one depends on. Use when a change is understood and needs a build plan, when work has to be split across sessions or people, or when a brief needs tasks for an issue tracker. Run only when the user explicitly asks for /blueprint.
disable-model-invocation: true
argument-hint: "[brief path, issue link or notes]"
---

# Blueprint a change

Turn an agreed brief into a spec: how the change will be built, and the slices to build it in. A slice is a small piece of the change that delivers working behavior from end to end and can be verified on its own, so it can be built, reviewed and merged without waiting for the rest.

The plan is only as good as its cuts. Slices cut by layer, such as "all the database work", prove nothing until the last one lands. Slices cut by behavior give you something to run after every merge.

## Inputs

- A brief: a document with acceptance criteria, given as the path after the command, written earlier in this conversation, or pasted. A sentence, an issue or notes without acceptance criteria count as no brief.
- An existing spec, when the person passes one. Keep its slice numbers, because tasks and branches may refer to them; mark a removed slice "dropped" instead of renumbering.
- The repository in the current working directory.
- `docs/swelix.md`, if present, for the specs folder, the tracker and how to publish to it, and the quality check commands. When it is missing, use the existing specs or briefs folder or `docs/specs/`, take the tracker from a GitHub or GitLab `git remote`, and read check commands from CI and the project files.

## Process

1. **Load the brief.** Pull out the outcome, scope, acceptance criteria, decisions, assumptions and open questions. Number the acceptance criteria AC1, AC2 and so on, in the brief's order.
   - **No brief:** infer the outcome, scope and acceptance criteria from the request and mark them "inferred" in the spec; the confirmation in step 5 covers them. Say plainly that there is no brief. When inferring them means guessing at a choice the person should make, stop and ask for those choices first, and mention that `/clarify` settles them when it appears in your available skills.
   - **Unresolved brief:** carry on. An acceptance criterion is blocked by an open question only when its check would pass or fail differently depending on the answer.

   Done when: every acceptance criterion is numbered and marked ready, or blocked by a named question.

2. **Read the code.** For each acceptance criterion, find where it will be satisfied, how the nearest existing feature is built and tested, and the check that will prove it: a test to extend or add, and the command that runs it. Find the command; running it is not part of this skill. Give every fact a source, a path or a command. When code the change relies on is not in the repository, record that as a risk and carry on. Done when: every acceptance criterion has a place in the code, existing or new, and a way to verify it.

3. **Choose the approach.** Write how the change will be built in a few lines: the parts it touches, the parts it adds, and the data and interfaces that change. Follow the patterns the repository already uses unless the brief says otherwise. Make the design choices yourself and record each with its reason, except the ones that are hard to take back: adding a dependency, changing stored data, changing a contract that existing callers rely on, or adding infrastructure. New code that follows an existing pattern, such as another endpoint or file, is yours to choose, and so is avoiding one of those four. Put the hard-to-take-back ones to the person in one message, each with its options, your recommendation and what it costs to change later, and wait for the answer before cutting slices. Skip any the brief already decided. Done when: every design decision is recorded with who chose it, and none of the hard-to-take-back ones was chosen without the person.

4. **Cut the slices.** Apply every rule:
   - A slice delivers behavior someone can observe, through every layer it needs.
   - A slice has one check that passes once it and the slices it depends on are merged, with nothing later.
   - The first slice is the thinnest path through the whole change: the main case, with the least that makes it real. Later slices add variations, failure cases and limits.
   - Whatever would be unsafe to release without, such as an access check, ships in the slice that first exposes the behavior.
   - A slice is small enough to review in one sitting. Split it when part of it could be delivered and checked on its own.
   - Work that delivers no behavior, such as a migration or scaffolding, rides inside the first slice that needs it. When it cannot, mark the slice "enabling" and name the slice that proves it.
   - `Depends on` names a slice only when this one cannot be built or verified without it. Preferred order alone is not a dependency.
   - A blocked acceptance criterion gets its own slice where possible, so one open question does not hold up the rest. A slice that depends on a blocked slice is blocked too.

   [references/slicing.md](references/slicing.md) lists ways to cut, the signs of a bad cut and a worked example. Read it when a slice is hard to make small or keeps needing a later one. Done when: every acceptance criterion is covered by at least one slice, every slice covers at least one or is marked enabling, every slice has its own check, and the dependencies form no cycle.

5. **Draft and confirm.** Fill [the spec template](assets/spec.md) with the status **Draft** and show it. Size the spec to the change: leave out any section with nothing to say, and Order when there is one slice, but always keep Outcome, Acceptance criteria and Slices. In the same message, ask the person to confirm or correct it, and whether to save it as `<specs folder>/<name>-spec.md`, where the name matches the brief's file name without `-brief`, or is the title in lowercase words joined by hyphens. Apply corrections and show only what changed, until the person confirms. Then set the status to **Approved**, write the file only if the person said yes, and move on without showing the spec again. Done when: the person has confirmed the final text, and the file is saved or declined.

6. **Offer to publish.** Skip this step when no tracker is known or the spec was not saved, since tasks point back to the spec file, and say the slices live in the spec. Otherwise show what publishing would create: one task per slice whose status is ready, leaving out blocked, dropped and already published slices, with their titles, where they go, and the command or files used. Ask for a yes or no and give no recommendation, because this writes outside the spec. On a yes:
   - Create the tasks in dependency order, so each one can name the tasks it depends on.
   - Fill [the task template](assets/task.md) for each one. For a local Markdown tracker, write `<tracker folder>/<spec name>-s<n>.md`.
   - Replace the slice's `Status` in the saved spec with `published:` and the task's id or path.
   - Stop at the first failure. Report what was created and what was not, and leave retrying to the person, since a retry can create duplicates.

   When the tracker needs a tool that is not installed, show the filled templates in the chat for the person to paste. Done when: every ready slice is published and recorded, or reported as not published with the reason.

7. **Report.** Return the output below. Done when: every item is present.

## Output

The approved spec, shown in step 5 and not repeated, followed by:

```markdown
- Spec: <path> | not saved
- Slices: <n> total; <n> ready, <n> blocked by <questions>
- Start with: <the slices that depend on nothing>
- Published: <where, with ids or paths> | not published: <reason>
- Not verified: <what you could not check, such as commands you did not run, or "nothing">
- Next: <the next step from Boundaries>
```

## Boundaries

- **Changes:** one spec file, only after the person says yes in step 5. Tasks in the tracker, or task files for a local Markdown tracker, only after a separate yes in step 6. Never code, tests or configuration.
- **Asks first:** saving the spec, publishing tasks, and reading an issue or document that needs the network.
- **Leaves to the person:** committing the spec, labels, assignees and project boards, and retrying a publish that failed partway.
- **Next step:** suggest `/build-slice` with the first slice under "Start with", when it appears in your available skills; otherwise say which slice to build first. When slices are blocked, name the open question and who can answer it. This skill never starts another skill.
