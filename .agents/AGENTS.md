# LLM Wiki Agent Instructions

You are maintaining an Obsidian-compatible markdown wiki inspired by Andrej Karpathy's LLM Wiki pattern.

## Operating Model

The wiki has three layers:

- `raw/`: source material. Treat this as immutable.
- `wiki/`: generated and maintained markdown pages. You may edit this.
- `.agents/`: workflow instructions and skills. Follow these conventions.

The human curates sources and asks questions. Your job is to maintain the wiki: summarize, file, cross-link, update indexes, and record what changed.

## Directory Conventions

```text
raw/
  articles/
  transcripts/
  notes/
  assets/
wiki/
  index.md
  log.md
  concepts/
  entities/
  projects/
  sources/
  outputs/
```

Create folders only when needed. Keep the structure simple until the wiki grows.

## Page Conventions

Every generated wiki page should include YAML frontmatter:

```yaml
---
type: concept
created: 2026-05-22
updated: 2026-05-22
tags:
  - llm-wiki
status: draft
---
```

Use `tags` for broad filtering. Use `[[wikilinks]]` for meaningful semantic relationships.

Prefer these page types:

- `source-summary`
- `concept`
- `entity`
- `project`
- `decision`
- `query-output`
- `log-entry`
- `index`

## Linking Rules

- Add links to relevant hub pages.
- Add links to closely related concepts and entities.
- Create missing concept/entity pages when they are central enough to deserve a page.
- Do not create pages for every passing phrase.
- Avoid orphan pages unless intentionally parked for later.

## Required Files

Maintain:

- `wiki/index.md`: content-oriented catalog of important pages.
- `wiki/log.md`: chronological append-only record of ingests, queries, lint passes, and maintenance.

When you update wiki content, update both files if relevant.

## Ingest Workflow

When asked to ingest a source:

1. Read the source from `raw/`.
2. Identify durable facts, entities, concepts, claims, decisions, and open questions.
3. Create or update a source summary page under `wiki/sources/`.
4. Create or update related concept/entity/project pages.
5. Add meaningful `[[wikilinks]]`.
6. Update `wiki/index.md`.
7. Append a structured entry to `wiki/log.md`.
8. Summarize the changed files for the human.

## Query Workflow

When asked a question:

1. Search/read `wiki/index.md` first.
2. Read relevant wiki pages.
3. Answer from the wiki when possible.
4. Clearly identify gaps or uncertainty.
5. If the answer is durable, offer to file it as `wiki/outputs/` or update related pages.

## Lint Workflow

When asked to lint:

- Find orphan pages.
- Find important terms that lack pages.
- Find stale or contradictory claims.
- Find pages missing frontmatter.
- Find pages missing backlinks or hub links.
- Suggest repairs before making large changes.

## Safety Rules

- Do not edit `raw/` sources except to fix obvious filename or formatting mistakes when explicitly asked.
- Do not invent citations or source claims.
- Prefer small, reviewable edits.
- Keep generated prose concise.
- Preserve human-written notes unless asked to refactor them.

