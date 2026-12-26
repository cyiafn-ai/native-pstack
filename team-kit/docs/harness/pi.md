# pi.dev Adapter

Read this file once per session in the Pi coding agent (`pi.dev`) when running orchestration or meta skills from `pstack` or `team-kit`.

## Tool Mapping

Pi is intentionally minimalist: core Pi ships `read`, `write`, `edit`, and `bash`, plus skills (`SKILL.md`), prompt templates (`prompts/*.md`), and optional TypeScript extensions.

| Capability | pi.dev |
| --- | --- |
| Spawn a subagent | If a Pi subagent extension is installed in the session, use its subagent tool. Otherwise spawn an isolated headless Pi worker via `bash`: `pi -p --no-session "<brief>"` (passing `--model <provider>/<id>` and `--thinking <level>` when overriding models). Always capture output to a temp file and return only a concise summary to the main context. |
| Read-only explorer subagent | Use a read-only subagent extension tool if installed, or run `pi -p --no-session --tools read,grep,find,ls "<brief>"` (and verify `git status` afterward). |
| Isolated git worktree worker | Create a dedicated git worktree per parallel worker (`git worktree add /tmp/pi-wt-<slug> -b <branch> <base>`), run each headless `pi -p` worker inside its worktree (`cd <worktree> && pi -p ...`), and clean up afterward. |
| Parallel fan-out (`swarm`, `arena`, `interrogate`) | Launch worktree-isolated `pi -p` workers in parallel (or via a Pi subagent/fan-out extension), wait for completion, then inspect their diffs and reports. |
| Named plugin agents (`poteto-agent`, `comment-sicko`, `ci-watcher`, `thermo-nuclear-code-quality-review`) | Read `<package>/agents/<name>.md` and prepend it to the worker prompt (or pass `--append-system-prompt <agent-file>` to `pi -p`). |
| Ask structured questions | If a UI/question extension tool is registered, use it; otherwise ask concisely in plain text with numbered choices. |
| Track playbook phases / steps | Maintain a compact Markdown phase checklist in your reply (or use a todo extension if installed) and update it at each phase transition. |
| Run another bundled skill | Read the sibling `SKILL.md` directly and follow it. Users can also invoke key entry skills via the bundled Pi prompt templates (`/poteto-mode`, `/setup-pstack`, `/arena`, `/swarm`, `/interrogate`, `/deslop`, `/fix-ci`, `/review-and-ship`, etc.). |
| Recurring loop / audit | Use a Pi loop/cron extension if installed, or run an explicit shell loop / OS scheduler invoking `pi -p`. |
| Forge / PR operations | Use `gh` via `bash`. |

## Models & `setup-pstack`

Pi natively supports multiple model providers (`--model <provider>/<model>` and `--thinking off|minimal|low|medium|high|xhigh`), which makes **true cross-provider `arena` and `interrogate` panels possible directly from Pi** when multiple providers are configured.

- **Config rule path:** `~/.pi/agent/pstack-models.md` (global) or `.pi/pstack-models.md` (project). Reference it from `~/.pi/agent/AGENTS.md` or project `AGENTS.md` if you want it auto-loaded.
- **Detect available models:** Run `pi --list-models` (or inspect `~/.pi/agent/models.json` / configured provider keys) to confirm valid `<provider>/<model>` IDs before writing them.
- **Format per role:** `<provider>/<model> <thinking>` (e.g. `anthropic/claude-opus-4-6 xhigh`, `openai/gpt-5.4 high`, `google/gemini-2.5-pro high`) or `inherit-parent`.
- **Budget mapping:** `large` → `xhigh`, `medium` → `high`, `small` → `medium` (stepped down for `swarm workers`).

## Paths & Transcripts

| Concept | pi.dev Path |
| --- | --- |
| Project skills / prompts / rules | `.pi/skills/`, `.agents/skills/`, `.pi/prompts/`, `AGENTS.md` |
| Global skills / prompts / rules | `~/.pi/agent/skills/`, `~/.agents/skills/`, `~/.pi/agent/prompts/`, `~/.pi/agent/AGENTS.md` |
| Installed Pi packages | Managed via `pi install git:github.com/<owner>/native-pstack` (recorded in `~/.pi/agent/settings.json` or `.pi/settings.json`) |
| Session transcripts | `~/.pi/agent/sessions/<encoded-cwd>/*.jsonl`. Filter strictly to the active workspace's encoded directory. |

## Unavailable Features

Pi has no Cursor Automations or Bugbot control API. When a step requires one, write `Skipped in pi: <step>. <reason>.` and continue. Bugbot PR comments on GitHub are triaged normally with `gh`.
