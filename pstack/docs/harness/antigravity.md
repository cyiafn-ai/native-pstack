# Antigravity Adapter

Read this file once per session in Antigravity when running orchestration or meta skills from `pstack` or `team-kit`.

## Tool Mapping

| Capability | Antigravity |
| --- | --- |
| Spawn a subagent | `invoke_subagent` with `TypeName: "self"` (full tools, default for code/verification delegates) or `TypeName: "research"` (read-only sandbox, no network). Always provide a distinct 2-5 word `Role`. |
| Custom persona subagent (`poteto-agent`, `comment-sicko`, `ci-watcher`, `thermo-nuclear-code-quality-review`) | Call `define_subagent` once per conversation using the agent's Markdown prompt (with `EnableWriteTools: true` for coding/shell workers, `false` for read-only reviewers), then `invoke_subagent` by that `TypeName` — or pass the agent prompt directly to `invoke_subagent(TypeName: "self")`. |
| Isolated git worktree worker | `invoke_subagent` with `Workspace: "share"` (isolated working copy sharing repo storage — preferred) or `Workspace: "branch"` (isolated clone). Name the base branch/SHA in the prompt. |
| Large parallel fan-out (`swarm`, `arena`, multi-file audits) | Emit multiple `invoke_subagent` calls in one turn (they run asynchronously and wake you on completion — never poll), or use `run_workflow` for large scripted fan-outs / staged pipelines. |
| Follow-up with an existing subagent | `send_message(Recipient: <conversationId>, Message: ...)` only when reusing live state; prefer a fresh `invoke_subagent` by default. Clean up finished/unneeded subagents with `manage_subagents`. |
| Ask structured questions | `ask_question` for multi-choice decisions; plain text for trivial yes/no questions. |
| Track playbook phases / steps | `update_steps` (3-12 concise imperative steps; update alongside tool calls). |
| Run another bundled skill | `read_file` on the sibling `SKILL.md` and follow it. |
| Recurring loop / audit | `schedule` (`CronExpression` or `DurationSeconds`) — never use shell `sleep` loops. Cancel with `manage_task`. |
| Forge / PR operations | Use `gh` via `run_command` (or native PR tools if mounted in the session). |

## Models & `setup-pstack`

- **Config rule path:** `~/.gemini/config/rules/pstack-models.md` (global) or `.agents/rules/pstack-models.md` (project).
- **Available values:** `invoke_subagent` accepts `Model`: `inherit`, `pro`, `flash`, `flash_lite` (plus explicit model labels only when requested by the user).
- **Suggested defaults:**
  - `code` (`feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`) and `judgment and prose`: `inherit` (or `pro` for heavy reasoning)
  - `swarm workers` (mechanical / verification / transcript mining): `flash` (or `flash_lite` for high-volume cheap scans)
  - Diverse panels (`arena runners`, `interrogate reviewers`): use `inherit` / `pro` / `flash` seats, or if running inside T3 Code over Antigravity, follow the [T3 Code adapter](./t3-code.md) to run true cross-provider panels via `delegate_task`.

## Paths & Transcripts

| Concept | Antigravity Path |
| --- | --- |
| Project skills / plugins / rules | `.agents/skills/<name>/SKILL.md`, `.agents/plugins/<plugin>/plugin.json`, `.agents/rules/*.md`, `AGENTS.md`, `GEMINI.md` |
| Global skills / plugins / rules | `~/.gemini/config/skills/`, `~/.gemini/config/plugins/`, `~/.gemini/config/rules/` |
| Session transcripts | `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (compact) and `transcript_full.jsonl` (read specific lines when fields are truncated). Keep searches scoped to the current workspace's conversations. |
| Scratch files / decision trails | `<appDataDir>/brain/<conversation-id>/scratch/` for temporary outputs, or the repo working directory for commit-eligible `decisions.tsv`. |

## Unavailable Features

Antigravity has no Cursor Automations or Bugbot control API. When a step requires one, write `Skipped in Antigravity: <step>. <reason>.` and continue. Bugbot PR comments on GitHub are triaged normally with `gh`.
