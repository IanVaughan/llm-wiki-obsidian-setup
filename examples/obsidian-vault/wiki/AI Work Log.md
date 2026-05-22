---
type: hub
created: 2026-05-22
updated: 2026-05-22
tags:
  - llm-wiki
  - ai-log
status: active
---

# AI Work Log

This is the hub page for AI activity logs.

## Purpose

- Collect automatic log entries from agent hooks.
- Link deliberate wiki maintenance work back to a stable hub.
- Make the Obsidian graph easier to navigate.

## Related

- [[index]]
- [[log]]

## Optional Dataview

If the Dataview plugin is installed, this query lists generated AI log notes:

```dataview
TABLE created, event, session_id
FROM "wiki/ai-log"
SORT created DESC
```

