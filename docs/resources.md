# Resources

The sources SWELIX AI Skills is built on. Check these before changing a convention in [AGENTS.md](../AGENTS.md), and add a source here when a decision relies on it.

## Specification and validation

- [Agent Skills specification](https://agentskills.io/specification): the `SKILL.md` format, frontmatter limits, folder layout and progressive disclosure. Every skill here follows it.
- [skills-ref](https://github.com/agentskills/agentskills/tree/main/skills-ref): the reference validator (`agentskills validate`). It rejects the two client extension fields this repo allows, as explained in [AGENTS.md](../AGENTS.md).

## Agent clients

- [Use Agent Skills in VS Code](https://code.visualstudio.com/docs/copilot/customization/agent-skills) and the [Agent Skills reference](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference): GitHub Copilot skill locations, `disable-model-invocation`, `argument-hint`, and plugin command prefixes.
- [Extend Claude with skills](https://code.claude.com/docs/en/skills): Claude Code skill locations, invocation control, and the bundled commands skill names must not collide with.
- [Gemini CLI Agent Skills](https://geminicli.com/docs/cli/skills/): discovery tiers, the `.agents/skills/` alias, and `gemini skills install`. Gemini CLI has no per-skill slash commands, which is why user-invoked descriptions say "Run only when the user explicitly asks".
- [skills.sh](https://skills.sh): the `npx skills` installer and directory that copies skill folders into other agents.

## Inspiration

- [AI Skills for Real Engineers](https://www.aihero.dev/skills) and [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock: the idea of small, composable skills split into user-invoked and model-invoked, with a one-time setup skill and a router. SWELIX skills borrow that architecture only; all text here is original.
- [SWELIX DEV](https://swelix.dev): the Design, Build, Ship framing and the voice these skills are written in.

## Tooling

- [actions/checkout](https://github.com/actions/checkout) and [actions/setup-node](https://github.com/actions/setup-node): used by the validation workflow.
- [Node.js test runner](https://nodejs.org/api/test.html): runs `npm test`.
- [yaml](https://eemeli.org/yaml/): parses skill frontmatter in `scripts/validate-skills.mjs`.
