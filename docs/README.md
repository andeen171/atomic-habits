# Internal docs

For people and agents who change the code. The [documentation site](https://atomic-habits-docs.vercel.app) (source in [apps/docs](../apps/docs/AGENTS.md)) is for users and self-hosters.

Read only the row you need.

| If you are changing… | Read |
|---|---|
| Any code | [standards.md](standards.md), and the `AGENTS.md` of the folder you are in |
| Names, copy, or a domain word you do not know | [glossary.md](glossary.md) · [ADR 0001: language](adr/0001-language-policy.md) |
| The look or behavior of a screen | [design.md](design.md) |
| Architecture, entry points, where code goes | [monorepo.md](monorepo.md) |
| A schema, a collection, sync, the backup file | [packages/core/AGENTS.md](../packages/core/AGENTS.md#compatibility) · [v2 spec](specs/atomic-v2.md) §2 |
| Habit rules, monthly goal, level-up, blueprint | [annex H](specs/annex-h-habits.md) |
| Recurring and setup tasks | [annex T](specs/annex-t-tasks.md) |
| The journal and reviews | [annex J](specs/annex-j-journal.md) |
| Trackers (expenses, reading, timer, photos…) | [annex K](specs/annex-k-trackers.md) |
| Accounts, plans, AI beta, photo backup | [annex C](specs/annex-c-cloud.md) |
| The web or desktop app | [apps/web.md](apps/web.md) · [AGENTS.md](../apps/web/AGENTS.md) |
| The mobile app | [apps/native.md](apps/native.md) · [AGENTS.md](../apps/native/AGENTS.md) |
| The server | [apps/server.md](apps/server.md) · [AGENTS.md](../apps/server/AGENTS.md) · [README](../apps/server/README.md) |
| The documentation site | [apps/docs.md](apps/docs.md) · [AGENTS.md](../apps/docs/AGENTS.md) |
| The production server | [deploy/README.md](../deploy/README.md) (one VM) · [deploy/railway.md](../deploy/railway.md) (Railway and Turso) |
| The Play Store listing or a Play release | [play-store/README.md](play-store/README.md) |
| Dependencies or versions | [stack.md](stack.md) |
| A GitHub workflow, a preview build | skill [ci-release](../.claude/skills/ci-release/SKILL.md) |

When two docs disagree about v2, the main spec beats its annexes: they were written first, and the spec records what changed. The code and its tests beat both. Fix the doc you caught.

## Where a new rule goes

- A trap in one area: that area's `AGENTS.md`.
- A coding rule for the whole repo: [standards.md](standards.md).
- How something looks or behaves: [design.md](design.md).
- A decision that is costly to undo and has real alternatives: a new file in `adr/`, numbered in sequence.
- A new domain word: [glossary.md](glossary.md), in the change that adds the string.

Write each rule once and link to it.
