# Question bank

Prompts for finding unknowns, grouped by kind of change. Read the sections that match the request. Each prompt is something to find out, not something to ask: look in the repository first, and bring it to the person only when it turns out to be a decision.

## Words that hide a choice

When the request uses one of these, pin it to a number, an example or a named behavior.

| Word | Pin it down as |
| --- | --- |
| fast, slow, performant | A measurable target, such as a response time at a stated data size |
| simple, easy, intuitive | The steps the person takes, and which existing screen or flow it should resemble |
| support, handle | The exact cases included, and what happens for the cases that are not |
| secure, safe | Who may do it, who may not, and what is recorded |
| all, any, every | The real upper bound, and what happens above it |
| real-time, live, instant | The acceptable delay in seconds |
| flexible, configurable | Who changes the setting, where, and the default |
| like X | Which parts of X to match, and which to leave out |
| improve, fix, clean up | The observable difference between before and after |

## New behavior

- Who uses it, how often, and what do they do today instead?
- Which existing feature is closest, and should this one follow its patterns for permissions, errors and layout?
- What is the smallest version that is still useful, and what is deliberately left for later?
- What are the empty, first-use and maximum-size cases?
- Who is allowed to use it, and what do others see?
- Does anything need to be recorded for audit, analytics or support?

## Change to existing behavior

- Who depends on the current behavior, including other code, saved data, integrations and documentation?
- Does the old behavior stay available, and for how long?
- What happens to data created under the old rules?
- Which tests describe the current behavior, and which of them should now change?

## Bug fix

- What are the exact steps, the result seen and the result expected?
- Is the expected result written down anywhere, or is it itself a decision?
- Since when does it happen, and for whom?
- Is the fix limited to this case, or should the whole class of input be handled?
- Does data damaged by the bug need repair?

## User interface

- Which screen sizes and input methods must work?
- What does the person see while loading, when there is nothing to show, and when it fails?
- What is the keyboard path, and what does a screen reader announce?
- Which existing components or design tokens apply, and is new visual design needed?
- What text is shown, and does it need translation?

## API or integration

- Who calls it, and can they change at the same time as this change ships?
- What are the request and response shapes, the error shape and the status codes?
- What are the limits on size, rate and time, and what happens beyond them?
- Is the call safe to repeat?
- How is a caller authenticated, and what may each caller see?

## Data change

- How much existing data is affected, and can it be changed in place?
- Can the change be undone after new data has been written?
- Is there a period when old and new code run together?
- Which fields are personal or sensitive, and who may read or export them?
- How long is the data kept?

## Restructuring

- Which behavior must stay identical, and which test or observation proves it?
- What is the boundary of the change, and what is out of bounds?
- What problem does the new structure solve that is felt today?
- Can it ship in steps that each leave the code working?

## Performance work

- Which operation is slow, measured how, at what data size?
- What is the target, and who decided it is enough?
- What may be traded for speed, such as memory, freshness or cost?
