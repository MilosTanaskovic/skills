# Cutting slices

Ways to cut a change into slices, the signs of a bad cut, and a worked example. Read this when a slice is hard to make small or keeps needing a later one.

## The test for a slice

Ask three questions of each slice. A no to any of them means recut.

1. After this slice merges, can someone see or run something they could not before?
2. Is there a check that passes at that point, without any later slice?
3. Would it be safe to release with only this slice and the ones it depends on?

An interface with a test as its caller counts as observable. A table, a type or a folder does not.

## Ways to cut

| Cut by | First slice | Later slices |
| --- | --- | --- |
| Main path, then variations | The one case most people hit | Each variation |
| Success, then failure | The request that works | Invalid input, missing data, timeouts |
| One rule at a time | The rule that matters most | Each further rule |
| One role at a time | The role that needs it most | Other roles and what they see |
| Read, then write | Show the data | Create, edit, delete |
| One data shape first | A single currency, language or file type | The others |
| Small data, then limits | Works at a size you can test by hand | Paging, streaming, caps |
| Manual, then automatic | A person triggers it | A schedule or event triggers it |
| Fixed, then configurable | One hard-coded value | The setting and its screen |

## Signs of a bad cut

| Sign | What to do |
| --- | --- |
| The title names a layer or an activity: "database", "API", "set up", "refactor", "tests" | Rename it after the behavior it delivers. When you cannot, fold it into the slice that needs it. |
| The check says "covered by" a later slice | Move the check here, or merge the two slices. |
| One slice covers more than three acceptance criteria | Split it along the criteria that could pass separately. |
| Every slice depends on the first, and the first is large | Thin the first slice to the main case only. |
| A long chain where each slice depends on the one before | Test each link: can this one be built and verified without the previous one? Drop the links that are only preferred order. |
| Two slices change the same lines in different ways | Merge them, or make one depend on the other. |
| A slice exposes data or an action with its protection in a later slice | Move the protection into this slice. |
| A slice exists only to make a later one easier | Fold it in, or mark it enabling and name the slice that proves it. |

## Worked example

The brief: admins can export the orders they are looking at as a CSV file. Five acceptance criteria: admins only, the page's filters apply, values are quoted safely, each export is recorded for audit, and the file downloads within a time limit at production size.

A cut by layer gives "export query", "export endpoint", "export button" and "tests". Nothing can be checked until the button lands, and the endpoint exists unprotected for a while.

A cut by behavior:

| Slice | Delivers | Depends on |
| --- | --- | --- |
| S1 | An admin clicks Export and gets a CSV of every order; other roles are refused and see no button | none |
| S2 | The export holds only the orders matching the page's filters | S1 |
| S3 | Values with commas, quotes or line breaks keep the row intact | S1 |
| S4 | Each export writes an audit entry with who and which filters | S1 |
| S5 | The export meets the time limit at production size | S1 |

S1 is thin but complete: query, endpoint, access check and button for the main case. The access check is in S1 because the endpoint would be unsafe without it. S2 to S5 depend only on S1, so they can be built side by side. S4 names the filters, yet it does not depend on S2: it can record whatever filters exist when it merges.
