---
name: setup-pstack
description: Configure which models pstack uses per role and at what reasoning budget. Detects your available models in the active harness and writes a persistent config rule that overrides skill defaults. Use for /setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.
---

# Setup pstack

Write the active harness's persistent `pstack-models` rule file that sets pstack's model per role.

Read the adapter for your active harness under [`docs/harness/`](../../docs/harness/README.md) first to confirm:
- How to detect available models and reasoning/effort values in this harness.
- The exact model value format (e.g. `<model> <effort>` in Claude Code, `<providerInstanceId>:<model> [<effort>]` in T3 Code, `<provider>/<model> <thinking>` in Pi, `inherit|pro|flash|flash_lite` in Antigravity, or Cursor slugs in Cursor).
- The exact config file path (`~/.claude/rules/pstack-models.md`, `~/.gemini/config/rules/pstack-models.md`, `~/.codex/pstack-models.md`, `~/.pi/agent/pstack-models.md`, `~/.t3/pstack-models.md`, `~/.cursor/rules/pstack-models.mdc`, or `.agents/rules/pstack-models.md` for project scope).

## Steps

### 1. Detect available models

Enumerate the models and effort/thinking tiers you can actually pass to a subagent in this session (for example: `orchestrator_capabilities` in T3 Code, the `Agent` tool schema in Claude Code, `invoke_subagent` `Model` enum in Antigravity, `pi --list-models` in Pi, Codex config/catalog in Codex, or available `Task` model slugs in Cursor).

If you cannot detect any programmatically, ask the user to paste the model identifiers they have access to. Never write a real model identifier you have not confirmed is available. The aliases `inherit-parent` and `auto` are always valid even though they are not detected model IDs.

### 2. Load current state

If the harness's `pstack-models` file already exists, read it and treat its `# budget` line and its role values as the current choices. Otherwise start from the harness adapter's suggested defaults. Drop any retired role lines that are not in the canonical role list in step 5 (such as `hardest tasks`, `architect runners`, `reflect tooling`, or `why investigators`), and tell the user which lines were dropped.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Use your harness's structured user-question tool when available (otherwise plain text). Offer these three options with these exact labels, and name the current budget if the config file records one. With no existing config, say that `large` matches the defaults:

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the harness adapter's defaults, keeping any role the user previously customized by family, list, or alias (`inherit-parent`, `auto`). Map the budget along the effort ladder `xhigh` > `high` > `medium` > `low` (or the harness's closest tier equivalents):

- `large` keeps each role's default effort (typically `xhigh` for primary roles, `high` for `swarm workers`).
- `medium` lowers each role one step.
- `small` lowers each role two steps (clamped at the lowest valid tier).
- `inherit-parent` and `auto` do not change.

If a computed model/effort pair is not in the detected set, pick the highest valid effort at or below the target for that model family, or mark the role as needing a user choice.

**(c) Show the roles and confirm.** Display every role with its mapped model, marking any unavailable value as needing a choice, and listing any retired lines dropped in step 2. Ask whether to accept as-is or adjust specific roles, offering the detected models plus `inherit-parent` and `auto` (meaning: run on the parent session's model).

- For panel roles (`arena runners`, `interrogate reviewers`), the value is a comma-separated list; one subagent runs per entry, so list length sets the fan-out count. Prefer distinct vendors when the harness supports multi-provider delegation.
- `arena cross-judge pool` is also a comma-separated list, but Arena runs one judge: the first entry from a vendor other than the parent's. An `inherit-parent` or `auto` entry never acts as a cross-vendor judge.
- `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 4. Validate

Every real model identifier written must be in the detected set for the active harness. `inherit-parent` and `auto` always pass. If a chosen real model is unavailable, stop and ask again.

### 5. Write the rule

Write the harness's `pstack-models` file (including Cursor YAML frontmatter `description` + `alwaysApply: true` **only** when writing `~/.cursor/rules/pstack-models.mdc`; plain Markdown everywhere else). Never write role lines into `CLAUDE.md` or `AGENTS.md` (though on Codex/Pi you may tell the user to reference the file from `AGENTS.md` if desired). Overwrite the whole file so re-runs stay idempotent.

Canonical body shape:

```text
# pstack model configuration. One line per role. Delete a line to fall back to the harness default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit the model override). Alias entries in a panel list still count toward its fan-out.
# defaults: 3
# budget: large (xhigh)
feature, refactoring: <primary-model-or-inherit-parent>
bug-fix: <primary-model-or-inherit-parent>
perf-issue: <primary-model-or-inherit-parent>
hillclimb: <primary-model-or-inherit-parent>
judgment and prose: <primary-model-or-inherit-parent>
arena runners: <panel-model-1>, <panel-model-2>, <panel-model-3>
arena cross-judge pool: <judge-model-1>, <judge-model-2>
swarm workers: <fast-or-mechanical-model>
interrogate reviewers: <panel-model-1>, <panel-model-2>, <panel-model-3>
```

### 6. Confirm

Tell the user the exact path written and note that it applies to new sessions. Re-running `/setup-pstack` updates it.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill or an existing verification harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with `create-verification-skill`." On yes, run the **create-verification-skill** skill. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with `create-formal-verification-skill`." On yes, run the **create-formal-verification-skill** skill. On no, move on without pushing.
