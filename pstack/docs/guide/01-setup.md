# Set up pstack

In this page you install `pstack` (and companion `team-kit`), pick which models pstack uses, and run your first task. Setup is one install command plus a short conversation.

## Install `pstack` and `team-kit`

Install using your harness's native package manager or the included cross-harness CLI (see [`docs/harness/`](../harness/README.md)):

- **Claude Code:** `/plugin marketplace add <owner>/native-pstack` → `/plugin install pstack@native-pstack` and `/plugin install team-kit@native-pstack` (commands take a `pstack:` or `team-kit:` prefix).
- **Antigravity:** `node scripts/install.mjs --harness antigravity` (installs native `plugin.json` bundles into `~/.gemini/config/plugins/` or workspace `.agents/plugins/`).
- **OpenAI Codex:** `codex plugin marketplace add <owner>/native-pstack` or `node scripts/install.mjs --harness codex`.
- **pi.dev:** `pi install git:github.com/<owner>/native-pstack` or `node scripts/install.mjs --harness pi`.
- **T3 Code:** `node scripts/install.mjs --harness t3-code` (installs into `~/.t3/skills` and `~/.t3/agents`, unlocking cross-provider panels via `delegate_task`).
- **Cursor:** `/add-plugin pstack` and `/add-plugin team-kit` (or `node scripts/install.mjs --harness cursor`).
- **Universal (`npx skills` / OpenCode / others):** `npx skills add <owner>/native-pstack` or `node scripts/install.mjs --harness agents`.

## Pick your models

Run:

```text
/setup-pstack
```

[`/setup-pstack`](../../skills/setup-pstack/SKILL.md) detects the models available in your active harness, asks for a reasoning budget, shows you each role (code delegates, judgment, the review panels, swarm workers), and asks what you want. Answer the questions. It writes your harness's `pstack-models` rule file (for example `~/.claude/rules/pstack-models.md`, `~/.gemini/config/rules/pstack-models.md`, `~/.t3/pstack-models.md`, `~/.codex/pstack-models.md`, `~/.pi/agent/pstack-models.md`, or `~/.cursor/rules/pstack-models.mdc`).

The `large` budget uses each harness adapter's top reasoning tier (`xhigh` for primary roles, `high` for swarm workers). `medium` lowers each role one level and `small` lowers it two, spending fewer tokens.

You only override what you care about. A role with no line in the rule keeps the harness adapter's default. To restore a default, delete that role's line. A rerun of `/setup-pstack` keeps any role you customized.

Set a role to `inherit-parent` or `auto` to inherit your parent session model (omitting any subagent model override). For panel roles (`arena runners`, `interrogate reviewers`) the value is a comma-separated list, and one subagent runs per entry, so list length sets panel size. Setup also configures `swarm workers`, the default model for every `/swarm` worker unless a race names a model per arm.

## Accept the verification offers, or don't

At the end of setup, `/setup-pstack` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes a project-local skill (`.agents/skills/verify-<app>/` by default, or your project's existing skills directory) that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to pstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, start a new session or thread. The model rule applies to new sessions.

## Keep the cost in check

pstack spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `/setup-pstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with cheaper, faster models in the code roles is a good split.
- Set a role to `auto` or `inherit-parent` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Save `/poteto-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the phase checklist. Its first items are the matched playbook's steps copied in — the Feature playbook for this prompt.

From here you can type normal follow-ups. Start each new non-trivial task with `/poteto-mode` (or keep it active across turns if your harness supports persistent modes, such as Custom Modes in Cursor via Option+Enter / Alt+Enter).

Next: [Route work through `/poteto-mode`](./02-poteto-mode.md).
