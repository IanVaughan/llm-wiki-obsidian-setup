# Karpathy LLM Wiki Notes

Source: [Andrej Karpathy, "LLM Wiki"](https://gist.githubusercontent.com/karpathy/442a6bf555914893e9891c11519de94f/raw/ac46de1ad27f92b28ac95459c782c07f6b8c964a/llm-wiki.md)

## Core Idea

The wiki is a persistent, compounding markdown artifact maintained by an LLM agent. Instead of retrieving raw chunks from source documents on every question, the agent incrementally compiles knowledge into structured pages, links, summaries, contradictions, and indexes.

The human curates sources, asks questions, and reviews outputs. The LLM does the repetitive maintenance: summarizing, filing, cross-linking, updating indexes, and checking consistency.

## Three Layers

- `raw/`: immutable source material. The agent reads these files but should not edit them.
- `wiki/`: LLM-generated markdown pages. The agent owns this layer.
- schema/instructions: conventions that tell the agent how to maintain the wiki.

For this repo, the portable schema lives in `.agents/AGENTS.md` and `.agents/skills/llm-wiki-maintainer/SKILL.md`.

## Main Operations

- `ingest`: process one source, create or update relevant wiki pages, update the index, append the log.
- `query`: answer questions using the existing wiki first, then optionally file durable answers back into the wiki.
- `lint`: health-check the wiki for stale claims, contradictions, orphan pages, missing pages, and weak links.

## Index And Log

- `wiki/index.md` is content-oriented. It catalogs pages with short descriptions and useful metadata.
- `wiki/log.md` is chronological. It records ingests, queries, lint passes, and maintenance events.

The log should use consistent headings so simple search tools can inspect recent activity.

Example:

```md
## [2026-05-22] ingest | Example Article

- Source: [[raw/articles/example]]
- Created: [[Example Concept]]
- Updated: [[Project Notes]]
```

## Obsidian Fit

Obsidian works well because the wiki is just markdown:

- `[[wikilinks]]` create the graph.
- Tags support filtering and grouping.
- Frontmatter supports structured metadata.
- Git can version the entire vault.

The graph should be treated as a diagnostic and navigation tool, not the goal. The useful part is the maintained, linked, searchable wiki.

