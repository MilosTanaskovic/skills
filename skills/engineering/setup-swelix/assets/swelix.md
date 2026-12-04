<!-- swelix-config: 1 -->
# SWELIX project config

<!--
Written by /setup-swelix and read by every SWELIX skill. Edit any value by hand;
a re-run keeps your values and asks before changing one. "none" means the
project does not use it.
-->

Last updated: <YYYY-MM-DD>

## Issue tracker

- **Tracker:** <GitHub Issues | GitLab Issues | Local Markdown | Other: name>
- **Location:** <owner/repo, project URL, or folder such as docs/tasks/>
- **How to publish:** <for example "gh issue create", "glab issue create", "write one Markdown file per task", "draft Markdown for the person to paste", or a sentence for other trackers>
- **Linking work:** <how a pull request closes an issue, such as "Closes #123" in the description, or "PROJ-123" in the title>

## Docs

- **Briefs and specs:** <folder, such as docs/specs/>
- **Decision records:** <folder, such as docs/adr/, or none>
- **Pull request template:** <path, or none>

## Stack

- **Languages:** <for example TypeScript, C#>
- **Frameworks:** <for example Next.js, ASP.NET Core>
- **Package manager:** <for example pnpm, dotnet, uv>
- **Test framework:** <for example Vitest, xUnit>
- **Workspaces:** <single project, or how packages are laid out>

## Quality checks

Run from the repository root. A change is ready to merge when every required check passes.

<!-- Keep only the rows the project has; add rows such as end-to-end tests or a format check. -->

| Check | Command | Required before merge | Last result |
| --- | --- | --- | --- |
| Install | <command> | no | <passed, failed: reason, or not run> |
| Build | <command> | <yes when CI runs it, otherwise no> | <result> |
| Types | <command> | <yes or no> | <result> |
| Lint | <command> | <yes or no> | <result> |
| Tests | <command> | <yes or no> | <result> |

## Conventions

- **Default branch:** <for example main>
- **Branch names:** <pattern seen in the repository, such as feat/short-description, or none>
- **Commit messages:** <style seen in recent history, such as Conventional Commits, or none>

## Frontend

<!-- Left out when the project has no user interface. -->

- **UI framework:** <for example React, Vue, Blazor>
- **Design system:** <component library or token location, or none>
- **Accessibility target:** <for example WCAG 2.2 AA>
- **Component workbench:** <command, such as a Storybook script, or none>
