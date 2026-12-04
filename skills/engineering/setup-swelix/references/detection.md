# Detection signals

Where to look for each field in `docs/swelix.md`. Read files and run read-only commands only, one probe per command, so a missing tool is a normal result instead of an error that stops the rest. Record the source of every value so the person can check it.

Rank evidence in this order: what CI enforces, what the project's own instructions state, then what project files suggest. When sources of different rank disagree, use the higher-ranked value and mention the other in the report's Notes line. Ask only when sources of the same rank disagree.

Write commands exactly as CI runs them. When CI does not run a check, write it as the package manager runs the script, such as `pnpm run build` or `npm run build`. List every framework you find, such as "Next.js, React".

## Existing instructions

Read `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `GEMINI.md` and `CONTRIBUTING.md` when they exist. A stated convention, such as "use pnpm" or "branch from develop", is evidence with that file as its source. A statement about something the repository lacks, such as a folder that does not exist, goes in the report's Notes line rather than into a field.

## Issue tracker

| Signal | Suggests |
| --- | --- |
| `git remote -v` points to `github.com` | GitHub Issues for that repository |
| `git remote -v` points to `gitlab.com` or a self-hosted GitLab | GitLab Issues |
| `git remote -v` points to `dev.azure.com` or `visualstudio.com` | Azure Boards (other tracker) |
| Commit subjects or branch names contain keys such as `PROJ-123` | Jira, Linear or a similar tracker; ask which |
| No remote, or a folder of task files such as `docs/tasks/` | Local Markdown |

The tracker implies two fields. Mark their source "default for <tracker>" and show them in the table rather than asking:

| Tracker | How to publish | Linking work |
| --- | --- | --- |
| GitHub Issues | `gh issue create` when `gh --version` succeeds; otherwise "draft Markdown for the person to paste" | "Closes #123" in the pull request description |
| GitLab Issues | `glab issue create` when `glab --version` succeeds; otherwise "draft Markdown for the person to paste" | "Closes #123" in the merge request description |
| Local Markdown | "write one Markdown file per task" in the location folder | the task file path in the pull request description |
| Other | ask for a sentence | ask; an issue key in the title is common |

When the CLI is missing, add it to the report's Notes line.

## Docs

| Signal | Suggests |
| --- | --- |
| `docs/specs/`, `docs/rfcs/`, `docs/design/` | Briefs and specs folder |
| `docs/adr/`, `docs/decisions/`, files named `0001-*.md` | Decision records folder |
| `.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`, `.gitlab/merge_request_templates/` | Pull request template |

When no specs folder exists, recommend `docs/specs/` and ask. When no decision records folder or pull request template exists, record none with "not present" as the source.

## Stack and quality checks

Read the commands from CI first: `.github/workflows/*.yml`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`, `bitbucket-pipelines.yml`. Then fill gaps from the project files below.

| Files | Stack | Typical commands to confirm |
| --- | --- | --- |
| `package.json` with `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` or `bun.lock` | JavaScript or TypeScript; the lockfile names the package manager | The `build`, `typecheck`, `lint` and `test` entries in `scripts` |
| `*.sln`, `*.slnx`, `*.csproj`, `Directory.Build.props` | .NET | `dotnet build`, `dotnet test`, `dotnet format --verify-no-changes` |
| `pyproject.toml`, `uv.lock`, `poetry.lock`, `requirements.txt` | Python | `pytest`, `ruff check`, `mypy` or `pyright`, as configured |
| `go.mod` | Go | `go build ./...`, `go vet ./...`, `go test ./...` |
| `Cargo.toml` | Rust | `cargo build`, `cargo clippy`, `cargo test` |
| `pom.xml`, `build.gradle`, `gradlew` | JVM | `./mvnw verify` or `./gradlew check` |
| `Makefile`, `justfile`, `Taskfile.yml` | Any | Targets named `build`, `lint`, `test` or `check` |

A check is **required before merge** when CI runs it, and not required otherwise. Install is never required. When there is no CI, recommend required for types, lint and tests, and ask.

Workspaces: a `workspaces` field in `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `nx.json` or several solution files. Record the root commands and how packages are laid out.

## Conventions

- Default branch: `git symbolic-ref --short refs/remotes/origin/HEAD`, without the `origin/` prefix. When that fails, use `main` or `master`, whichever exists, and ask when both or neither do.
- Branch names: `git branch -a`, looking for a shared prefix pattern across at least three branches. With fewer, record none.
- Commit messages: `git log --format=%s -n 30`. Record Conventional Commits only when at least 10 subjects exist and most follow `type(scope): summary`. Otherwise record none, and mention a sample under 10 in the report's Notes line.

## Frontend

| Signal | Suggests |
| --- | --- |
| Dependencies such as `react`, `vue`, `svelte`, `@angular/core`, `solid-js`, or `.razor` files | UI framework |
| A local `ui`, `design-system` or `components` package, a tokens file, or a component library dependency | Design system |
| `.storybook/` with a `storybook` script or dependency | Component workbench |
| An accessibility statement or an `axe` or `pa11y` setup | Accessibility target |

A `storybook` script with no `.storybook/` folder and no Storybook dependency is stale: record none and mention it in the report's Notes line. When no design system signal exists, record none. When no accessibility target is stated in the repository or in `docs/swelix.md`, recommend WCAG 2.2 AA and ask.
