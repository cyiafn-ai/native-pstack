# Cursor Adapter

Read this file once per session in Cursor when running orchestration or meta skills from `pstack` or `team-kit`.

## Tool Mapping

| Capability | Cursor |
| --- | --- |
| Spawn a subagent | `Task` tool (`subagent_type: "generalPurpose"` by default, `run_in_background: true`). |
| Read-only explorer subagent | `Task` with `readonly: true` when no MCP tools are needed; use agent mode (`readonly: false`) whenever the worker needs MCP tools. |
| Named plugin agents | `subagent_type: "poteto-agent"`, `"comment-sicko"`, `"ci-watcher"`, `"thermo-nuclear-code-quality-review"`. |
| Isolated worker / worktree | `Task` with `environment: "cloud"` (and `cloud_base_branch: "<branch>"` for non-default pushed branches) when cloud agents are available, or `environment: "local"` with a dedicated git worktree when local host access is required. |
| File references in briefs | Pass file paths via `file_attachments` or directly in the prompt. |
| Ask structured questions | `AskQuestion`. |
| Track playbook phases / steps | Cursor's built-in todolist tool. |
| Keep `poteto-mode` active across turns | Select `/poteto-mode` from the `/` menu and press `Option+Enter` (macOS) or `Alt+Enter` (Windows) to run it as a Custom Mode. |
| Recurring loop / audit | Cursor's `/loop` command (e.g. `/loop 1h`). |
| Author a new skill | Cursor's built-in `/create-skill` (or standard Agent Skills authoring). |
| Forge / PR operations | Use `gh` (or `origin pr` if available). |

## Models & `setup-pstack`

- **Config rule path:** `~/.cursor/rules/pstack-models.mdc` with frontmatter `description: pstack per-role model choices (overrides skill defaults)` and `alwaysApply: true`.
- **Detect available models:** Enumerate valid `Task` tool model slugs available in the current session (plus `inherit-parent` and `auto`). Never write a slug you have not verified is available.
- **Effort ladder:** `xhigh` > `high` > `medium` > `low`. Budget `large` keeps defaults (`xhigh` for primary roles), `medium` lowers one step (`high`), `small` lowers two steps (`medium`).
- **Panel diversity:** Select runners from distinct model vendors available in your Cursor entitlement (e.g., Anthropic Claude, OpenAI GPT/Codex, Google Gemini) so `arena` and `interrogate` panels and the `arena cross-judge pool` maintain vendor diversity. If `Task` rejects a slug, fall back to the role default, then nearest valid slug in the same family, then omit `model`, and note it.

## Paths & Transcripts

| Concept | Cursor Path |
| --- | --- |
| Project / user skills | `.cursor/skills/<name>/SKILL.md`, `~/.cursor/skills/<name>/SKILL.md` |
| Installed plugins | `~/.cursor/plugins/` (`.cursor-plugin/plugin.json`) |
| Persistent rules | `.cursor/rules/*.mdc`, `~/.cursor/rules/*.mdc` |
| Workspace transcripts | `~/.cursor/projects/<slug>/agent-transcripts/<uuid>/<uuid>.jsonl`, where `<slug>` drops the leading `/` and replaces every `/` with `-` (e.g. `/Users/you/proj` → `Users-you-proj`). Read only the active workspace directory. |

## Cursor-Specific Integrations

- **Bugbot:** Automated PR review comments from Bugbot are triaged skeptically via `gh` using `pstack/skills/poteto-mode/references/bugbot-triage.md`.
- **Cursor Automations:** Supported by `make-bot-ui` (`update_state` webhook routines, `api2.cursor.sh/automations`, `SendToUser` secret requests) and the optional `pstack/automations/benny/` pack.
