---
name: llm-wiki-maintainer
description: Maintain an Obsidian-compatible LLM wiki: ingest raw sources, update markdown pages, add wikilinks/tags, maintain wiki/index.md and wiki/log.md, and lint the knowledge base.
compatibility: opencode
metadata:
  pattern: llm-wiki
  storage: markdown
---

# LLM Wiki Maintainer

Use this skill when the user asks to ingest sources, update the wiki, answer from the wiki, create durable notes, add Obsidian links/tags, or lint the knowledge base.

## Source Of Truth

- `raw/` contains immutable source material.
- `wiki/` contains generated and maintained markdown.
- `wiki/index.md` is the content catalog.
- `wiki/log.md` is the chronological activity log.

## Workflow: Ingest A Source

Phase 1 — Read & Plan:

1. Confirm the source path under `raw/`.
2. Read the source and identify:
   - durable facts
   - important entities
   - important concepts
   - decisions
   - contradictions or uncertainties
   - open questions

Phase 2 — Write Pages:

3. Create or update a source summary under `wiki/sources/`.
4. Create or update related pages under `wiki/concepts/`, `wiki/entities/`, or `wiki/projects/`.
5. Add `[[wikilinks]]` between related pages.
6. Add YAML frontmatter with `type`, `created`, `updated`, `tags`, and `status`.

Phase 3 — Update Registry:

7. Update `wiki/index.md`.
8. Append an entry to `wiki/log.md`.

Phase 4 — Report:

9. Report changed files and remaining questions.

## Workflow: Answer A Query

1. Read `wiki/index.md`.
2. Search/read relevant wiki pages.
3. Answer using wiki evidence first.
4. Note gaps clearly.
5. If the user explicitly asks to save the answer, or if the answer synthesizes facts from 3+ wiki pages, create a `wiki/outputs/` page or update existing pages.
6. Append `wiki/log.md` when the query changes the wiki.

## Workflow: Lint The Wiki

Check for:

- orphan pages
- missing frontmatter
- missing index entries
- stale claims
- contradictions
- important unlinked concepts
- weak hub links
- duplicate pages

Suggest a concise repair plan before broad edits.

## Note Template

```md
---
type: concept
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags:
  - llm-wiki
status: draft
---

# Title

## Summary

Short durable summary.

## Key Points

- Point one.
- Point two.

## Links

- Related: [[Related Page]]
- Source: [[Source Summary]]

## Open Questions

- Question one?
```

## Log Entry Template

```md
## [YYYY-MM-DD] ingest | Source Title

- Source: [[source path or summary page]]
- Created:
  - [[New Page]]
- Updated:
  - [[Existing Page]]
- Notes:
  - Short summary of what changed.
```

## Rules

- Do not edit `raw/` unless explicitly asked.
- Only create `[[wikilinks]]` for named entities, defined concepts, or pages that exist or should exist in the wiki. Do not link generic words like "process", "example", or "information".
- Prefer links for meaningful relationships and tags for broad grouping.
- Keep each page under 300 words (~one concept per page). Split longer pages into sub-pages and link them.
- Update `wiki/index.md` and `wiki/log.md` when wiki state changes.

