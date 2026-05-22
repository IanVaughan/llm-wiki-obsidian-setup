import type { Plugin } from "@opencode-ai/plugin"

type LogEvent = {
  type: string
  summary?: string
  sessionID?: string
  [key: string]: unknown
}

const defaultBaseUrl = "https://127.0.0.1:27124"
const defaultLogPath = "wiki/ai-log"

function env(name: string, fallback = "") {
  return process.env[name] || fallback
}

function encodeVaultPath(path: string) {
  return path
    .split("/")
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join("/")
}

function slugTimestamp(date: Date) {
  return date.toISOString().replace(/[:.]/g, "-")
}

function buildNote(event: LogEvent, now: Date) {
  const date = now.toISOString().slice(0, 10)
  const summary = event.summary || "No summary was provided by the event payload."
  const sessionID = event.sessionID || "unknown"

  return `---
type: log-entry
source: opencode
event: ${event.type}
created: ${now.toISOString()}
session_id: ${sessionID}
tags:
  - ai-log
  - llm-wiki
  - opencode
  - opencode/${event.type.replaceAll(".", "-")}
---

# ${event.type} ${now.toISOString()}

## Summary

${summary}

## Links

- Hub: [[AI Work Log]]
- Daily: [[${date}]]

## Raw Event

\`\`\`json
${JSON.stringify(event, null, 2)}
\`\`\`
`
}

async function writeObsidianNote(path: string, body: string) {
  const apiKey = env("OBSIDIAN_API_KEY")
  if (!apiKey) {
    throw new Error("OBSIDIAN_API_KEY is required to write Obsidian log notes.")
  }

  const baseUrl = env("OBSIDIAN_API_BASE", defaultBaseUrl).replace(/\/$/, "")
  const url = `${baseUrl}/vault/${encodeVaultPath(path)}`

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "text/markdown",
    },
    body,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Obsidian write failed: ${response.status} ${response.statusText} ${text}`)
  }
}

async function logEvent(event: LogEvent) {
  const now = new Date()
  const root = env("OBSIDIAN_AI_LOG_PATH", defaultLogPath).replace(/^\/|\/$/g, "")
  const date = now.toISOString().slice(0, 10)
  const filename = `${slugTimestamp(now)}-${event.type.replaceAll(".", "-")}.md`
  const path = `${root}/${date}/${filename}`
  await writeObsidianNote(path, buildNote(event, now))
}

export const ObsidianAILog: Plugin = async ({ client }) => {
  await client.app.log({
    body: {
      service: "obsidian-ai-log",
      level: "info",
      message: "Obsidian AI log plugin initialized",
    },
  })

  return {
    "session.compacted": async (input) => {
      await logEvent({
        type: "session.compacted",
        ...input,
      })
    },

    "session.idle": async (input) => {
      await logEvent({
        type: "session.idle",
        ...input,
      })
    },
  }
}

