---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration."
disable-model-invocation: true
---

# Swarm

For harness-specific parallel fan-out, worktree isolation, and model syntax, read the adapter for your active harness under [`docs/harness/`](../../docs/harness/README.md).

## Start

Open a checklist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Pick the worker model from the `swarm workers` line in your harness's `pstack-models` rule (or the active harness adapter's default mechanical/verification model). For `auto` or `inherit-parent`, omit the model override so workers run on the parent model. If your harness rejects a configured model, fall back to the harness adapter default, then the closest valid model of the same family, then omit the override, and say so. For a model race, name each arm's model up front. Pick each subagent's reasoning level for the job, per the Subagents section of the **poteto-mode** skill.
4. Give each worker its own isolated writable output (dedicated git worktree or isolated output directory) when it writes. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Spawn all N general-purpose workers in parallel in one turn, each isolated in its own worktree or sandbox (or cloud worker if the harness provides one) with the step 3 model (left unset for `auto` or `inherit-parent`). Run in the shared local workspace only when the worker is read-only or requires access to local host state that an isolated environment cannot reach.

When a worker must start from a non-default pushed branch, name that base branch or commit SHA explicitly in its brief (or pass the harness's base-branch parameter).

Every brief stands alone. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
