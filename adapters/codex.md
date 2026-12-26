# OpenAI Codex Adapter

Read this file once per session in OpenAI Codex (CLI, app, or IDE extension) when running orchestration or meta skills from `pstack` or `team-kit`.

## Tool Mapping

| Capability | OpenAI Codex |
| --- | --- |
| Spawn a subagent | Native multi-agent delegation (`spawn_agent` / subagent tool when enabled in your Codex session). If subagent tools are unavailable in a constrained CLI run, execute sequentially in isolated git worktrees or spawn parallel `codex exec` workers when permitted, and state the fallback. |
| Read-only explorer subagent | Spawn a subagent with an explicit read-only brief (`"do not edit files"`) or read-only sandbox profile, and check `git status` afterward. |
| Isolated git worktree worker | Create a git worktree (`git worktree add <dir> -b <branch> <base>`) per parallel worker so concurrent edits never collide, and remove it when done. |
| Named plugin agents (`poteto-agent`, `comment-sicko`, `ci-watcher`, `thermo-nuclear-code-quality-review`) | Read the agent's Markdown file under `<package>/agents/<name>.md` and inject its instructions into the spawned subagent's prompt. |
| Ask structured questions | Use Codex's interactive question prompt if available; otherwise ask concisely in plain text. |
| Track playbook phases / steps | Use Codex's plan/checklist update tool (`update_plan`) if available; otherwise maintain a compact phase list in your reply. |
| Run another bundled skill | Invoke via `$skill-name` / `/skills` or read the sibling `SKILL.md` directly and follow it. |
| Recurring loop / audit | Use Codex's scheduled automation/loop feature when available, or run an explicit bounded check loop and report status. |
| Forge / PR operations | Use `gh` (or `origin pr` if available). |

## Models & `setup-pstack`

- **Config rule path:** `~/.codex/pstack-models.md` (global) or `.agents/rules/pstack-models.md` (project). Reference it from `~/.codex/AGENTS.md` or project `AGENTS.md` if you want it auto-loaded in every session.
- **Available values:** Inspect your active Codex model catalog (`~/.codex/config.toml` or `codex` model list) and reasoning effort levels (`xhigh`, `high`, `medium`, `low`). Write each role as `<model> <effort>` or `inherit-parent`.
- **Suggested defaults:**
  - `code` (`feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`) and `judgment and prose`: `inherit-parent` (or your primary Codex frontier model at `xhigh`, stepped down to `high`/`medium` by budget)
  - `swarm workers`: fast/mini Codex model at `medium`/`high` (or `inherit-parent`)
  - Diverse panels (`arena runners`, `interrogate reviewers`): run distinct available Codex models/reasoning tiers, or run inside [T3 Code](./t3-code.md) for cross-provider panels. Note when cross-vendor diversity is unavailable.

## Paths & Transcripts

| Concept | Codex Path |
| --- | --- |
| Project skills / rules | `.agents/skills/<name>/SKILL.md`, `AGENTS.md` |
| Global skills / plugins | `~/.agents/skills/`, `~/.codex/skills/`, `.agents/plugins/marketplace.json` |
| Session history / transcripts | `~/.codex/sessions/` (JSONL rollouts). Filter strictly to sessions matching the active workspace `cwd` before reading. |

## Unavailable Features

Codex has no Cursor Automations or Bugbot control API. When a step requires one, write `Skipped in Codex: <step>. <reason>.` and continue. Bugbot PR comments on GitHub are triaged normally with `gh`.
