# Issue tracker: Linear

Issues are in Linear: team **TTK**, project **Atomic Habits**. GitHub issues are not used. Statuses and the path from issue to merge are in the skill [linear-workflow](../../.claude/skills/linear-workflow/SKILL.md). This file is about calling the tracker.

## Access

Through the Linear MCP server (`https://mcp.linear.app/mcp`), which each person connects with their own login. The tool names depend on the client, so match by meaning:

| Operation | Tool name, usually |
|---|---|
| Read an issue and its comments | `RetrieveEntities`, or `get_issue` with `list_comments` |
| Search | `SearchEntities` and `ListIssues`, or `list_issues` |
| Create or change an issue | `CreateIssue` and `UpdateIssue`, or `save_issue` |
| Comment | `PostComment`, or `save_comment` |

Check how your tool treats labels before you change them: some add and remove, others replace the whole list.

## Conventions

- Ids are `TTK-<n>`. Branches are `<type>/ttk-<n>-<slug>`. PR titles carry the id, and the PR is attached to the issue as a link.
- A new issue gets the project, a parent epic, one type label (`Feature`, `Improvement`, `Bug`) and a "done when". It starts in `Backlog`.
- To close: `Done` when merged, `Canceled` with a comment when dropped.

## When a skill says…

- **"publish to the issue tracker"**: create a Linear issue under the right epic.
- **"fetch the ticket"**: read the issue and its comments.
- **"blocked by"**: use Linear's own relation, not a line of text.

**PRs as a request surface: no.** A PR from outside is reviewed on GitHub and does not go through triage.
