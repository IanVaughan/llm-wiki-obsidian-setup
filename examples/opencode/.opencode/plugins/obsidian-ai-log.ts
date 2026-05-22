declare const process: {
  env: Record<string, string | undefined>
}

type PluginContext = {
  client?: {
    app?: {
      log?: (input: {
        body: {
          service: string
          level: "debug" | "info" | "warn" | "error"
          message: string
          extra?: Record<string, unknown>
        }
      }) => Promise<void>
    }
  }
}

type OpenCodeEvent = {
  type: string
  properties?: Record<string, unknown>
}

type LogEvent = {
  type: string
  sessionID?: string
  payload?: Record<string, unknown>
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

function eventTag(type: string) {
  return type.replace(/[^a-zA-Z0-9/-]+/g, "-")
}

function buildNote(event: LogEvent, now: Date) {
  const date = now.toISOString().slice(0, 10)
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
  - opencode/${eventTag(event.type)}
---

# ${event.type} ${now.toISOString()}

## Summary

OpenCode emitted the \`${event.type}\` event.

## Links

- Hub: [[AI Work Log]]
- Daily: [[${date}]]

## Raw Event

\`\`\`json
${JSON.stringify(event.payload || {}, null, 2)}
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
  const filename = `${slugTimestamp(now)}-${eventTag(event.type)}.md`
  const path = `${root}/${date}/${filename}`
  await writeObsidianNote(path, buildNote(event, now))
}

export const ObsidianAILog = async ({ client }: PluginContext) => {
  await client?.app?.log?.({
    body: {
      service: "obsidian-ai-log",
      level: "info",
      message: "Obsidian AI log plugin initialized",
    },
  })

  return {
    event: async ({ event }: { event: OpenCodeEvent }) => {
      if (event.type !== "session.compacted" && event.type !== "session.idle") {
        return
      }

      await logEvent({
        type: event.type,
        sessionID: typeof event.properties?.sessionID === "string" ? event.properties.sessionID : undefined,
        payload: event.properties || {},
      })
    },
  }
}
