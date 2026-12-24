---
name: linear-workflow
description: How work is tracked in Linear for this repo. Use when creating or updating an issue, starting or finishing tracked work, or checking that the board matches GitHub.
---

# Linear workflow

Team **TTK**, project **Atomic Habits**, through the Linear MCP server. The team also holds issues of other projects: always filter by the project.

**The board tells the truth.** Work that ships has an issue, and its status matches what GitHub says.

## Structure

- An **epic** (label `Epic`) groups an area. New work is a child of an epic.
- Every other issue has one type label: `Feature`, `Improvement` or `Bug`.
- Issues are written in Portuguese, for the owner. The repo is public but the board is not: link the board from a PR by its id only.

## Status

`Backlog` → `Todo` (chosen for soon) → `In Progress` (someone is on it) → `In Review` (PR open) → `Done` (merged). `Canceled` and `Duplicate` get a comment that says why.

## From issue to merge

1. **Find the issue.** Search the project first. If there is none, create it under the right epic, with a type label, a priority and a "done when".
2. **Start:** set `In Progress` and read the comments. They often change the scope.
3. **Branch:** `<type>/ttk-<n>-<slug>`. `Feature` → `feat`, `Bug` → `fix`, anything else → `chore`. The slug is English; Linear's suggested branch name follows the Portuguese title. Avoid the `claude/` prefix: a push there publishes preview builds (skill `ci-release`).
4. **PR:** the title carries `(TTK-<n>)`. Attach the PR to the issue as a link and set `In Review`. The rest is the `pr-pipeline` skill.
5. **Leftovers:** a review finding that does not fit the PR becomes a sibling issue under the same epic, and the review thread names it.
6. **Merge:** set `Done` only after `gh pr view <pr> --json state,mergedAt` says `MERGED`.
7. **Epic:** set it `Done` only when every child is `Done` or `Canceled`. List the children first.

Work that was finished without an issue gets one after the fact, with the PR link, in `Done`.

How to call the tracker, and what each tool operation is called: [docs/agents/issue-tracker.md](../../../docs/agents/issue-tracker.md).
