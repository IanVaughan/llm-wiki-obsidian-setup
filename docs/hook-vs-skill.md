# Hook vs Skill Guidance

## Short Answer

Use a skill for wiki maintenance. Use hooks for lightweight automatic logging.

## Why Not Only A Hook?

A hook runs because an event happened. That is useful for reliable capture, but it is a poor place for broad wiki maintenance because the hook may not have enough context, user intent, or review.

Good hook tasks:

- Write a timestamped audit note.
- Capture session metadata.
- Record that compaction happened.
- Record that a tool or command ran.

Bad hook tasks:

- Rewrite concept pages automatically after every command.
- Infer broad taxonomy changes without review.
- Update many cross-linked pages on noisy lifecycle events.
- Make irreversible edits to source material.

## Why A Skill?

A skill is invoked when the agent is doing an intentional workflow. That gives the agent room to read context, ask for clarification, update several files, and produce a reviewable diff.

Good skill tasks:

- Ingest one source.
- Update entity and concept pages.
- File an answer back into the wiki.
- Add backlinks and hub links.
- Lint the wiki.
- Update `wiki/index.md` and `wiki/log.md`.

## Recommended Split

```text
.agents skill
  Owns: quality, structure, linking, synthesis

provider hook/plugin
  Owns: automatic capture of durable event records
```

The OpenCode example in this repo follows that split. It writes one new note per automatic event, but it does not try to reorganize the whole wiki.

## Event Choices

For OpenCode:

- `session.compacted`: good for recording that compaction happened. The event payload exposes the session ID, not the generated compaction summary.
- `session.idle`: good for "work finished for now" entries.
- `tool.execute.after`: useful for detailed instrumentation, but can be noisy.
- `command.executed`: useful for user-triggered command logs.
- `experimental.session.compacting`: useful for adding context before compaction, not for writing a historical log after compaction.

Start with `session.compacted` and `session.idle`. Add more events only if the log is missing important history.
