# Spec: <short title>

- **Status:** <Draft | Approved>
- **Date:** <YYYY-MM-DD>
- **Brief:** <path or link, or "none: outcome, scope and acceptance criteria were inferred and confirmed in conversation">

## Outcome

<What is true when this is done. One or two sentences, taken from the brief.>

## Scope

- **In:** <what this change includes>
- **Out:** <what it leaves out on purpose>

## Acceptance criteria

| # | Criterion | Verified by | State |
| --- | --- | --- | --- |
| AC1 | <observable, pass or fail> | <test or check, and the command that runs it> | <ready, or blocked by Q1> |

## Approach

<How the change will be built, in a few lines: the parts it touches, the parts it adds, and the data and interfaces that change. Cite the existing pattern it follows.>

### Design decisions

| # | Decision | Chosen | Why | Chosen by |
| --- | --- | --- | --- | --- |
| DD1 | <the design choice> | <the option taken> | <the reason> | <the person, the brief, or "default: follows <pattern>"> |

## Slices

<One section per slice. Numbers never change once the spec is approved.>

### S1: <the behavior this slice delivers>

- **Delivers:** <what someone can observe once it is merged>
- **Includes:** <the work, through every layer it needs>
- **Covers:** <AC1, AC3, or "enabling: proven by S2">
- **Depends on:** <none, or S1>
- **Check:** <the test or observation that passes when this slice is done, and the command>
- **Status:** <ready | blocked by Q1 | published: id or path | dropped>

## Order

- **Start with:** <slices that depend on nothing>
- **Then:** <slices that become ready as others merge, grouping the ones that can run side by side>
- **Blocked:** <slices waiting on an open question, with who can answer, or none>

## Risks and open questions

| # | Risk or question | Effect | Who can answer or act |
| --- | --- | --- | --- |
| R1 | <what could go wrong, or what is still unknown> | <which slices or criteria it touches> | <name or role> |

## Context found

<Facts read from the repository that the approach rests on, each with its source.>

- <fact> (source: <path or command>)
