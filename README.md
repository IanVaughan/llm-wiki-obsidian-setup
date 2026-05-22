# Agent-Agnostic LLM Wiki Setup

This repo is a shareable setup package for building an LLM-maintained Obsidian wiki. It is not intended to be your live Obsidian vault. Copy the relevant files from this repo into the correct global agent, provider, or vault locations.

The pattern is based on Andrej Karpathy's [LLM Wiki gist](https://gist.githubusercontent.com/karpathy/442a6bf555914893e9891c11519de94f/raw/ac46de1ad27f92b28ac95459c782c07f6b8c964a/llm-wiki.md): raw sources stay immutable, the agent maintains a persistent interlinked markdown wiki, and a schema file tells the agent how to operate.

## What This Provides

- Portable `.agents` instructions for agent-agnostic wiki maintenance.
- A reusable skill for deliberate LLM wiki operations.
- An optional OpenCode plugin example that writes automatic historical log notes to Obsidian.
- A starter Obsidian vault structure with `raw/`, `wiki/index.md`, and `wiki/log.md`.
- Guidance on when to use skills versus hooks.

## Recommended Architecture

Use a skill for the real wiki work, and use hooks only for automatic audit logging.

```text
Human asks agent to ingest/query/lint
  -> .agents skill guides the workflow
  -> agent updates wiki markdown files
  -> Obsidian displays links, tags, graph, and queries

Agent lifecycle event happens
  -> optional provider-specific hook/plugin fires
  -> hook creates one timestamped log note
  -> log note links back into the wiki
```

This keeps quality control in the agent workflow, while still giving you a complete chronological history.

## Hook vs Skill

Use a skill when the task needs judgment:

- Ingest a source.
- Create or update concept/entity pages.
- Add wikilinks and backlinks.
- Update `wiki/index.md`.
- Append structured entries to `wiki/log.md`.
- Lint the wiki for stale claims, orphan pages, contradictions, and missing links.

Use a hook/plugin when the task should happen automatically:

- Create an audit note when a session is compacted.
- Create a log note when a session goes idle.
- Track tool usage or command execution.
- Capture metadata that would otherwise disappear.

For this setup, the hook should not try to maintain the whole wiki. It should write a small, structured log note. The skill should do the richer wiki integration.

## Install Model

You do not need to copy files into every project directory.

The recommended setup is:

- Install the reusable skill globally.
- Install the optional OpenCode hook globally.
- Keep the Obsidian vault starter in your actual vault.
- Use project-local files only when one project needs special rules.

Project-local installs are still useful for teams because the workflow travels with the repo, but for a personal workflow the global install is simpler.

## Files To Copy

### Portable Agent Files

Recommended global install:

```text
~/.agents/AGENTS.md
~/.agents/skills/llm-wiki-maintainer/SKILL.md
```

OpenCode supports global agent-compatible skills at `~/.agents/skills/<name>/SKILL.md`, plus project-local `.agents/skills/<name>/SKILL.md` ([OpenCode skills docs](https://opencode.ai/docs/skills/)).

If you want OpenCode to include the general wiki instructions in every session, add this to your global OpenCode config at `~/.config/opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["~/.agents/AGENTS.md"]
}
```

OpenCode's config docs describe global config at `~/.config/opencode/opencode.json` and the `instructions` option for loading instruction files ([OpenCode config docs](https://opencode.ai/docs/config/)).

Optional project-local install:

```text
.agents/AGENTS.md
.agents/skills/llm-wiki-maintainer/SKILL.md
```

For non-OpenCode tools, treat `.agents/AGENTS.md` as the portable source of truth and copy or reference it through that tool's global/user instruction mechanism. The exact global location is provider-specific.

### Obsidian Vault Starter

Copy these into the root of your Obsidian vault:

```text
examples/obsidian-vault/raw/
examples/obsidian-vault/wiki/
```

The starter layout is:

```text
raw/              # immutable source material
wiki/index.md     # content-oriented map of generated pages
wiki/log.md       # chronological append-only activity log
```

Karpathy's gist calls out `index.md` as the content catalog and `log.md` as the chronological record of ingests, queries, and maintenance runs.

### Optional OpenCode Hook

Copy this only if you want automatic OpenCode logging:

```text
examples/opencode/.opencode/plugins/obsidian-ai-log.ts
```

Recommended global install:

```text
~/.config/opencode/plugins/obsidian-ai-log.ts
```

Optional project-local install:

```text
<your-project>/.opencode/plugins/obsidian-ai-log.ts
```

OpenCode loads plugin files from `.opencode/plugins/` and `~/.config/opencode/plugins/`. You can also load plugins from npm through the `plugin` config option ([OpenCode plugin docs](https://opencode.ai/docs/plugins/)).

### OpenCode Global Config Example

This repo includes an example global config snippet:

```text
examples/opencode/opencode.global.example.json
```

Use it as a reference for wiring global instructions and skill permissions. Do not blindly overwrite your existing `~/.config/opencode/opencode.json`; merge the relevant keys.

## Obsidian REST API Setup

Install and enable the Obsidian community plugin [Local REST API & MCP Server](https://community.obsidian.md/plugins/obsidian-local-rest-api).

That plugin exposes local REST endpoints for vault file CRUD. Its docs list `/vault/{path}` with `GET`, `PUT`, `PATCH`, `POST`, and `DELETE`, and it also exposes MCP tools for working with notes.

For the OpenCode plugin example, set:

```sh
export OBSIDIAN_API_KEY="your-api-key"
export OBSIDIAN_API_BASE="https://127.0.0.1:27124"
export OBSIDIAN_AI_LOG_PATH="wiki/ai-log"
```

If HTTPS certificate validation causes trouble with the plugin's self-signed certificate, either trust the certificate as described by the Obsidian plugin docs or enable the plugin's localhost HTTP option and set `OBSIDIAN_API_BASE` accordingly.

## How The Graph View Happens

Obsidian Graph View visualizes notes as nodes and links as edges. It can also show tags, groups, arrows, node size, and link thickness ([Obsidian Graph View docs](https://obsidian.md/help/Plugins/Graph%2Bview)).

The dense connected graph comes from consistent markdown structure:

- One note per source, concept, entity, decision, or log event.
- Explicit `[[wikilinks]]` between related pages.
- Hub/MOC notes such as `[[Wiki Home]]`, `[[Projects]]`, and `[[AI Work Log]]`.
- Frontmatter tags such as `tags: [ai-log, llm-wiki, source/article]`.
- Regular lint passes that find orphans and missing cross-links.

Tags are useful for broad grouping, but links are what create meaningful graph structure. Prefer links for semantic relationships and tags for filtering.

## Suggested Workflow

1. Install the skill globally at `~/.agents/skills/llm-wiki-maintainer/SKILL.md`.
2. Optionally configure global OpenCode instructions to include `~/.agents/AGENTS.md`.
3. Copy the starter `raw/` and `wiki/` folders into your Obsidian vault.
4. Drop raw source material into `raw/`.
5. Ask the agent to use the `llm-wiki-maintainer` skill to ingest one source.
6. Review the generated/updated wiki pages.
7. Let the agent update `wiki/index.md` and `wiki/log.md`.
8. Periodically ask the agent to lint the wiki.
9. Optionally enable provider-specific hooks to create automatic audit notes.

Example prompt:

```text
Use the llm-wiki-maintainer skill to ingest raw/articles/example.md into the wiki.
Create or update related concept pages, add wikilinks, update wiki/index.md, and append wiki/log.md.
```

## Provider Adapters

The `.agents` files are the portable part.

Provider-specific automation belongs under `examples/`:

- `examples/opencode/` contains an OpenCode plugin adapter.
- Future adapters can be added for Claude Code, Codex, or other tools.

This avoids tying the core wiki workflow to a single provider.
