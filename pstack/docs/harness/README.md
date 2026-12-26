# Harness Adapters

`pstack` and `team-kit` are written in harness-neutral terms so any Agent Skills–compatible coding agent can follow them directly. Read the single adapter file for your active harness once per session when running orchestration or meta skills (`poteto-mode`, `setup-pstack`, `arena`, `swarm`, `interrogate`, `recall`, `automate-me`, `workflow-from-chats`, `show-me-your-work`).

## Available Adapters

| Harness | Adapter | Native Packaging | Multi-Model Panels |
| --- | --- | --- | --- |
| **Claude Code** | [claude-code.md](./claude-code.md) | `.claude-plugin/marketplace.json` + `.claude-plugin/plugin.json` | Claude model/effort tiers via `Agent` |
| **Antigravity** | [antigravity.md](./antigravity.md) | `plugin.json` in `.agents/plugins/` or `~/.gemini/config/plugins/` | `invoke_subagent` tiers + `run_workflow` |
| **OpenAI Codex** | [codex.md](./codex.md) | `.agents/plugins/marketplace.json` + `plugin.json` / `.codex-plugin/plugin.json` | Native multi-agent (`spawn_agent`) + worktrees |
| **pi.dev** | [pi.md](./pi.md) | `package.json` (`"pi"` manifest) via `pi install` | Pi provider/model routing + subagent extensions / `pi -p` |
| **T3 Code** | [t3-code.md](./t3-code.md) | `~/.t3/skills` + `~/.t3/agents` + `.agents/` | Cross-provider panels (Claude + Codex + Gemini) via `delegate_task` |
| **Cursor** | [cursor.md](./cursor.md) | `.cursor-plugin/marketplace.json` + `.cursor-plugin/plugin.json` | Native multi-model `Task` subagents + cloud agents |

## Using Another Harness (OpenCode, Windsurf, Cline, Goose, Amp, Copilot CLI, etc.)

If your harness is not listed above:

1. Use your harness's native subagent/delegation tool for parallel workers, preferring isolated git worktrees whenever workers edit files.
2. Use your harness's structured user-question tool when available; otherwise ask concisely in plain text.
3. Keep phase checklists in your task/todo tool, or maintain a compact phase list in your reply.
4. Store per-role model overrides in `.agents/rules/pstack-models.md` (project) or your harness's global rules directory, or default every role to `inherit-parent`.
5. When a step requires a feature your harness does not provide, emit one line — `Skipped in <harness>: <step>. <reason>.` — and continue without stalling.
