# T3 Code Adapter

Read this file once per session when running inside **T3 Code** (whether your current thread runs on Claude Code, Codex, Antigravity, OpenCode, or another provider). T3 Code acts as a multi-provider control plane, unlocking **true cross-provider `arena`, `interrogate`, and `swarm` workflows** across models from different vendors.

## Tool Mapping

| Capability | T3 Code |
| --- | --- |
| Discover available providers & models | Call `orchestrator_capabilities` once per thread before your first cross-provider `delegate_task`. |
| Spawn a same-provider local subagent | Use your active provider's native subagent tool when no cross-provider model, custom options, or separate checkout is needed. |
| Spawn a cross-provider or worktree-isolated subagent (`arena`, `interrogate`, `swarm`, `autopilot-*`) | Use `delegate_task` with `isolation: "worktree"`, `mode: "async"`, `role` (`implementation`, `research`, `review`, `design`, `test`, `general`), and `target: { providerInstanceId, model, options }`. Follow the returned `next` guidance; do not poll `task_status` in a loop. |
| Read-only explorer / reviewer subagent | Use `delegate_task` with `role: "research"` or `role: "review"` (and `"do not edit files"` in the task brief), or your provider's native read-only subagent. For unpushed local diffs in a separate worktree, paste the `git diff --binary` or point to a reachable commit. |
| Follow-up with a reviewer or delegate | Use `t3_thread_send` (via `tool_call`) to continue an existing delegate thread, or spawn a fresh `delegate_task` by default with original brief + prior findings. Cancel unneeded delegates with `task_cancel`. |
| Named plugin agents (`poteto-agent`, `comment-sicko`, `ci-watcher`, `thermo-nuclear-code-quality-review`) | Reference the installed agent under `~/.t3/agents/<name>.md` (or `.agents/`) and instruct the delegate to read its prompt / `poteto-mode/SKILL.md` first. |
| Ask structured questions | Use your active provider's structured question tool (`ask_question` / `AskUserQuestion`) or plain text when unavailable. |
| Request secrets (tokens, webhook keys, sudo) | Use T3 Code's `request_secret` tool (via `tool_search` / `tool_call`) — never ask the user to paste secrets in chat. |
| Track playbook phases / steps | Use your active provider's checklist tool (`update_steps`, `TodoWrite`, etc.) or maintain a phase list in your reply. |
| Recurring loop / audit (`/loop`) | Use `schedule_task` (via `tool_search` / `tool_call`) — never shell `sleep` loops. |
| Visual PR walkthroughs (`pr-review-canvas`) | Render inline with `html_preview` + `html_render` when showing interactive HTML directly in T3 Code. |
| Forge / PR operations | Use T3 Code's `pull_request_*` / `ci_logs` / `ci_rerun` / `watch_pull_request` tools when available; otherwise fall back to `gh`. |

## Models & `setup-pstack`

- **Config rule path:** `~/.t3/pstack-models.md` (global) or `.agents/rules/pstack-models.md` (project).
- **Detect available models:** Run `orchestrator_capabilities` once to list every configured `providerInstanceId`, `model`, and provider-specific `options` (reasoning effort / thinking budget).
- **Format per role:** `<providerInstanceId>:<model> [<effort>]` (for example `claude:claude-opus-4-6 high`, `codex:gpt-5.4 xhigh`, `antigravity:gemini-4-neon high`) or `inherit-parent`.
- **Cross-vendor panels:** Because T3 Code can delegate across providers in one turn, `arena runners`, `arena cross-judge pool`, and `interrogate reviewers` can assign seats to genuinely distinct vendors (Anthropic, OpenAI, Google) in parallel worktrees (`isolation: "worktree"`). Never silently substitute an unavailable provider or model — report it.

## Paths & Transcripts

| Concept | T3 Code Path |
| --- | --- |
| Global canonical skills & agents | `~/.t3/skills/<name>/SKILL.md`, `~/.t3/agents/<name>.md` (plus each enabled underlying provider's global directory: `~/.t3/userdata/providers/antigravity/<hash>/config/plugins/` for T3-hosted Antigravity, `~/.claude/` for Claude Code, `~/.codex/` for Codex, `~/.pi/agent/` for Pi) |
| Project skills & rules | `.agents/skills/<name>/SKILL.md`, `.agents/rules/*.md`, `AGENTS.md` |
| Thread history / recall | Use `t3_thread_list` and `t3_thread_read` (via `tool_search` / `tool_call`) scoped to the current project rather than reading raw transcript files directly. |

## Unavailable Features

T3 Code has no Cursor Automations or Bugbot control API. When a step requires one, write `Skipped in T3 Code: <step>. <reason>.` and continue. Bugbot comments on GitHub PRs are normal review threads and are triaged via `gh` or T3 PR tools.
