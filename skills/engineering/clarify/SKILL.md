---
name: clarify
description: Turns a rough request into an agreed brief. Reads the repository first, then asks only the questions whose answers change what gets built, and keeps decisions, assumptions and open questions apart. Use when a feature, change or bug fix is vague, leaves scope or edge cases unstated, or could be built in more than one reasonable way. Run only when the user explicitly asks for /clarify.
disable-model-invocation: true
argument-hint: "[request, issue link or path to notes]"
---

# Clarify a request

Turn a rough request into a brief that you and the person both agree on, before a plan or any code exists. The work is finding the gaps that would otherwise surface halfway through the build, and closing each one as a decision the person made, an assumption they accepted, or an open question with a name next to it.

Reading comes before asking. A question the repository can answer wastes the person's attention, and a question whose answers all lead to the same build is not worth a round trip.

## Inputs

- The request: the text after the command, a notes file, an issue, or the conversation so far. When there is none, ask what the person wants to change.
- An existing brief, when the person passes one. Keep its decisions and assumptions as they are, and work only on its open questions and whatever the person wants to change. When an open question closes, record the answer as the next numbered decision, delete the question's row, and change only the lines that were waiting on it. Set the date to today when anything changes, and offer to update the same file.
- The repository in the current working directory.
- `docs/swelix.md`, if present, for the briefs folder, the stack and the frontend targets. When it is missing, read the same things from the repository as you need them.

## Process

1. **Frame the request.** Write what you think is being asked in at most four sentences: the problem, who has it, and the outcome that would count as solved. Name every kind of change it involves: new behavior, a change to existing behavior, a bug fix, a user interface, an API or integration, a data change, a restructuring, performance work. Mark every word in the request that hides a choice, such as "fast", "all" or "support". When the request holds several outcomes that could ship separately, list them and plan to ask which one to clarify first. Done when: the frame uses none of the request's vague words without saying what they mean or marking them as unknown.

2. **Read before asking.** Find what the repository already answers: the code the change touches, how the nearest existing feature solved the same problem, the tests, and any related docs or decision records. Give every fact a source, a path or a command. When the request points to an issue or document that needs the network to read, ask before fetching it, or ask the person to paste it. Done when: for each area below, you have listed what is known, with sources, and what is still unknown.

   | Area | What the brief must settle |
   | --- | --- |
   | Outcome | Who needs this, what they can do afterward, and how success is observed |
   | Scope | What is included, what is left out on purpose, and what waits for later |
   | Behavior | The main path, its variations, and what happens when input is missing, invalid, repeated or large |
   | Data and interfaces | What is stored, exposed or consumed, and which contracts other code depends on |
   | Constraints | Limits from performance, security, privacy, accessibility, compatibility or dates |
   | Rollout | Existing data and users, backward compatibility, and how to undo the change |
   | Verification | The check or observation that proves each behavior works |

   [references/question-bank.md](references/question-bank.md) lists sharper prompts for each kind of change. Read every section that matches a kind you named in step 1.

3. **Sort the unknowns.** Put each unknown in one group:
   - **Fact:** the repository or a read-only command can answer it. Look it up now.
   - **Decision:** only the person can answer, and the answer changes what gets built. For a choice, write the options you see, the one you recommend with its reason, and what the build does differently for each. For something only the person knows, such as who holds a role today, write a plain question.
   - **Detail:** every reasonable answer leads to the same build, or the choice is cheap to change after release. Pick a default and record it as an assumption.

   When an unknown fits both decision and detail, it is a decision if a wrong default would be hard to take back once released, or would send the build down a different design. Hard to take back means who gets access, which personal or sensitive data leaves the system, what existing users or data lose, and what a public contract promises. A word you marked in step 1 gets the same test; when it turns out to be a detail, the assumption states the meaning you chose. Anything the request states outright is already decided: record it as a decision with "stated in the request" as the reason.

   Done when: no fact is left unlooked, and every decision has its options, recommendation and effect on the build, or its plain question.

4. **Ask in rounds.** Open the first round with the frame from step 1 and, in a line or two, the facts you found that shape the questions, so the person can correct a misreading before answering. Then ask at most five decisions per round. A decision whose options or recommendation would change with another unanswered decision waits for a later round; the rest go now. Five keeps each answer considered; a longer list gets skimmed. Use this shape:

   ```markdown
   **1. <the decision in a few words>**
   Why it matters: <what gets built differently>
   a) <option>   b) <option>   c) <option>
   Recommended: <letter>, because <reason>
   ```

   Tell the person they can reply with letters such as "1a 2c", with "recommended" to accept every recommendation, or in their own words, and that "stop" ends the interview with whatever is settled. After each reply:
   - Record each answer as a decision.
   - When the person does not know, record an open question naming who can answer, and ask for the name if they gave none. Record an assumption instead only when the person tells you to go with your recommendation for now.
   - Compare the answer with the request, earlier answers and the code. Ask about any conflict as the first numbered question of the next round.
   - Sort again, because answers create new unknowns and settle others.

   When the person says stop, turn every decision not yet answered into an open question that the person can answer. When step 3 leaves no decisions, skip the questions and go to step 5; the brief's Outcome carries the frame. Done when: every decision is answered or has become an open question.

5. **Draft the brief.** Fill [the brief template](assets/brief.md) with the status **Draft**. Every statement belongs in exactly one of three sections: **Decisions** the person made, including recommendations they accepted; **Assumptions** you chose or inferred, each with what changes if it is wrong; **Open questions** nobody has answered, each with who can answer and what waits on it. The other sections refer to them by number, such as "(D2)". Write each acceptance criterion as something a person or a test can observe and mark pass or fail, and cite the decision, assumption or sourced fact it rests on.

   Size the brief to the change. Leave out any section with nothing to say, but always keep Outcome, Acceptance criteria, Decisions, Assumptions and Open questions, writing "none" when one is empty. Done when: every answer from the interview appears in the brief, every acceptance criterion cites what it rests on, and no statement sits in more than one of the three sections.

6. **Confirm and save.** Show the brief. In the same message, ask the person to confirm or correct it, point them at the Assumptions section, since those are the choices they did not make, and ask whether to save it as `<briefs folder>/<name>-brief.md`. The name is the brief's title in lowercase words joined by hyphens. Take the folder from `docs/swelix.md`; without it, use the existing specs or briefs folder, or `docs/specs/` when none exists. Apply corrections and show only what changed, until the person confirms.

   Then set the status. It is **Agreed** when the person confirmed and no open question has anything waiting on it. Otherwise it is **Unresolved**, followed by what is missing. An open question that came from a decision always has something waiting on it: name the acceptance criteria, scope lines or decisions. Write the file only when the person said yes. Done when: the status is Agreed or Unresolved, the person has seen every line of the final text, and the file is saved or declined.

## Output

The confirmed brief, shown in step 6 and not repeated, followed by:

```markdown
- Status: Agreed | Unresolved: <what is missing>
- Saved: <path> | not saved
- Summary: <n> question rounds; <n> decisions, <n> assumptions, <n> open questions
- Next: <the next step from Boundaries>
```

## Boundaries

- **Changes:** none by default. One brief file, only after the person says yes in step 6. Never code, tests, configuration or the issue tracker.
- **Asks first:** saving or updating the brief, and reading an issue or document that needs the network.
- **Leaves to the person:** committing the brief, publishing it to a tracker, and chasing the people named on open questions.
- **Next step:** when the status is Agreed, suggest `/blueprint` to turn the brief into a spec and tasks, if it appears in your available skills; otherwise say the brief is ready to plan from. When it is Unresolved, name who has to answer what, and say that passing the brief back to `/clarify` with the answers closes it. This skill never starts another skill.
