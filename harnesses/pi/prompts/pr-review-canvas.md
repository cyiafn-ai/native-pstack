---
description: "Generate an interactive PR review walkthrough as an HTML page. Fetches PR data via gh API, categorizes files into core vs mechanical changes, adds reviewer annotations, and renders diffs with moved-code detection. Use when the user pastes a GitHub PR URL and asks for a review, walkthrough, or summary, or says \"review this PR\"."
---

Load and follow the `pr-review-canvas` skill from `team-kit/skills/pr-review-canvas/SKILL.md` (and the pi.dev harness adapter in `team-kit/docs/harness/pi.md` when delegating or configuring models).

Task / arguments: $ARGUMENTS
