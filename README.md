# claude-practice

My code from Anthropic's Claude Platform 101, written in JavaScript/TypeScript instead of the course's Python.

## Folders

| Folder | What it does |
|---|---|
| `02-API-Call` | First `messages.create` call with a system prompt (code review). |
| `03-choosing-models` | Same prompt on Haiku, Sonnet and Opus; compares latency and token usage. |
| `04-agent-loop` | Hand-written agent loop with one fake weather tool, driven by `stop_reason`. |
| `05-tool-use` | Two fake tools, once with a manual loop (`two-tools.js`) and once with the SDK tool runner (`runner.js`). |
| `06-thinking` | Agent loop with adaptive thinking and low effort; prints thinking summaries and token counts. |
| `07-built-in-tools` | Server-side tools: web search and code execution. |
| `08-skills` | Custom `status-report` Skill: `upload.js` uploads it, `report.js` uses it. |
| `09-mcp` | MCP connector to the DeepWiki server; `filtered.js` allowlists a single tool. |
| `10-context` | Prompt caching with `cache_control`; prints cache read/write counts. |
| `12-managed-agents` | Managed Agents: creates an agent, environment and session, then streams events. |
| `13-claude-code` | `weather.ts`: TypeScript tool-runner agent, built with Claude Code. |

There is no folder 11: lesson 11 was a design lesson with no code.

## What I learned

- A plain API call is just a model, a system prompt and messages.
- Haiku, Sonnet and Opus trade off speed, cost and capability; measure with `usage`.
- An agent is a loop: call, run tools while `stop_reason` is `tool_use`, stop on `end_turn`.
- The SDK tool runner (`betaTool` + `toolRunner`) replaces that loop.
- Adaptive thinking and effort control how much the model reasons.
- Server tools, Skills and MCP add capabilities without writing the tool code; caching cuts repeat cost; Managed Agents hosts the loop.

## How to run

1. Install dependencies: `npm install`
2. Authenticate: `ant auth login`
3. Run each file from the repo root with `node --env-file=.env.local <file>`, for example:

   ```bash
   node --env-file=.env.local 02-API-Call/first-call.js
   ```

`.env.local` is gitignored. Never commit it or share its contents.

Special cases:

- **`08-skills`:** run `upload.js` first, then pass the ID it prints:

  ```bash
  node --env-file=.env.local 08-skills/upload.js
  STATUS_SKILL_ID=<printed id> node --env-file=.env.local 08-skills/report.js
  ```

- **`13-claude-code/weather.ts`:** run it the same way with the `.ts` path. Node 22.18+ and 24 strip the types itself.
- **`12-managed-agents`** needs Managed Agents beta access. **`07-built-in-tools`** needs web search and code execution enabled on your account.

Completed Anthropic's Claude Platform 101 (December 2026).
