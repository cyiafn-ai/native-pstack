# Claude Code Adapter

Read this file once per session in Claude Code when running orchestration or meta skills from `pstack` or `team-kit`. Never pass a tool field or model value that the active Claude Code tool schema rejects.

## Tool Mapping

| Capability | Claude Code |
| --- | --- |
| Spawn a subagent | `Agent` tool (`subagent_type: "general-purpose"` by default). |
| Read-only explorer subagent | `Agent` with `subagent_type: "Explore"`. Include `"do not edit files"` in the brief and verify `git status` afterward. |
| Named plugin agents (`poteto-agent`, `comment-sicko`, `ci-watcher`, `thermo-nuclear-code-quality-review`) | Use the namespaced agent name when installed as a plugin (`pstack:poteto-agent`, `pstack:comment-sicko`, `team-kit:ci-watcher`, `team-kit:thermo-nuclear-code-quality-review`), or bare name when installed directly into `.claude/agents/` or `~/.claude/agents/`. |
| Isolated git worktree worker | `Agent` with `isolation: "worktree"`. State the base branch or commit SHA in the brief so the worker checks it out first. |
| Background / parallel execution | Emit multiple `Agent` calls in one message. Omit Cursor-specific flags (`environment`, `cloud_base_branch`, `file_attachments`); list file paths directly in the brief. |
| Fresh vs resume subagent | Spawn a fresh `Agent` and include the prior report, branch, and brief unless resuming is explicitly supported and required for costly live state. |
| Ask structured questions | `AskUserQuestion`. In non-interactive `-p` mode it is unavailable; ask in plain text. |
| Track playbook phases / steps | `TodoWrite` if available; otherwise keep a short phase checklist in your reply and update it at each phase. |
| Run another bundled skill | `Read` the sibling `SKILL.md` directly and follow it (e.g. `../<name>/SKILL.md` or the sibling `team-kit` skill path). When telling the user a command to type for a plugin install, use `/pstack:<name>` or `/team-kit:<name>`. |
| Recurring loop / audit | `/loop` when available; otherwise report the command or schedule hook. |
| Forge / PR operations | Use `gh` (or `origin pr` if available). |

## Models & `setup-pstack`

Claude Code loads every `.md` file in `~/.claude/rules/` into new sessions.

- **Config rule path:** `~/.claude/rules/pstack-models.md` (no YAML frontmatter required; plain comment + `role: <model> <effort>` lines). Never write role lines into `CLAUDE.md` or `AGENTS.md`.
- **Available values:** Inspect the `Agent` tool schema for valid `model` values (`opus`, `sonnet`, `haiku`, etc.) and `effort` values (`xhigh`, `high`, `medium`, `low`). Write each real choice as `<model> <effort>` (for example `opus xhigh`) and pass `model` and `effort` separately on every `Agent` call.
- **Suggested defaults:**
  - `code` (`feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`) and `judgment and prose`: `opus xhigh` (lowered per budget: `medium` → `opus high`, `small` → `opus medium`)
  - `swarm workers` (mechanical / verification): `opus high` (or `sonnet high` on smaller budgets)
  - Diverse panels (`arena runners`, `interrogate reviewers`): use distinct available Claude models/efforts or `inherit-parent` seats; omit `model` for `inherit-parent`/`auto` and note when cross-vendor diversity is unavailable inside single-provider Claude Code.
- **Cross-vendor judge:** If Claude Code only exposes Anthropic models, note that cross-vendor judging is unavailable and either run a fresh independent Claude judge with blinded labels or skip the cross-vendor check and state why.

## Paths & Transcripts

| Concept | Claude Code Path |
| --- | --- |
| Project / user skills | `.claude/skills/<name>/SKILL.md`, `~/.claude/skills/<name>/SKILL.md` |
| Installed plugins | `~/.claude/plugins/` |
| Persistent project rules | `CLAUDE.md` (or `AGENTS.md` if no `CLAUDE.md` exists) and `.claude/rules/*.md` |
| Persistent user rules | `~/.claude/rules/*.md` |
| Workspace transcripts | `~/.claude/projects/<slug>/<session>.jsonl`, where `<slug>` replaces every `/` and `.` in the workspace path with `-` (e.g. `/Users/you/proj` → `-Users-you-proj`). Subagent transcripts live under `<session>/subagents/`. Read only the active workspace folder. |

## Unavailable Features

Claude Code has no Cursor Automations, Cursor cloud VMs, or Bugbot control API. When a step requires one, write one line — `Skipped in Claude Code: <step>. <reason>.` — leave a clear placeholder if a later step needs a value, and continue. Bugbot comments already posted on a GitHub PR are normal PR review threads and should still be triaged via `gh`.
