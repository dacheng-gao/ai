---
name: twg
description: >-
  On-demand router for installed Atlassian Teamwork Graph (`twg`) CLI skills:
  Jira workitems/boards/sprints, Confluence pages/spaces/CQL, Bitbucket PRs,
  Rovo enterprise search, Atlassian Artifacts, status rollups, context discovery,
  ownership routing, operational health/incidents, and `twg` setup. Load this
  skill first whenever Atlassian or company work context is needed, then read
  the upstream root guide and matching companion skill.
---

# Atlassian TWG Skill Router

Routes Atlassian / TWG requests to the upstream `twg` CLI skills stored in `~/.config/twg/skills/` without keeping all 13 TWG skill descriptions in every session's prompt.

## Protocol

1. Expand `~` to the user's home directory so every `read_file` path is absolute.
2. Immediately load the upstream root guide: `~/.config/twg/skills/twg/SKILL.md`.
3. Match the request to the **1–2** narrowest companion skills in the table below and load each via `read_file`.
4. Whenever upstream `twg` docs reference relative paths such as `../twg-<name>/SKILL.md` or `references/<file>.md`, resolve them against `~/.config/twg/skills/twg/` (or the companion skill's own directory under `~/.config/twg/skills/<name>/`), **not** `~/.agents/skills/`.
5. Do not load `twg-code-review` unless the user explicitly invokes `twg-code-review`.

## Installed TWG Skills (`~/.config/twg/skills/`)

| Skill | When to use | Path |
| :--- | :--- | :--- |
| `twg` | Root guide: fast-path commands, Plan First protocol, auth/sandbox guards, batch reads, and general rules. Always read first. | `~/.config/twg/skills/twg/SKILL.md` |
| `twg-jira` | Jira workitems, similar issue/duplicate discovery, projects, boards, sprints, fields, transitions, comments, links, and admin. | `~/.config/twg/skills/twg-jira/SKILL.md` |
| `twg-confluence` | Confluence pages, live docs, whiteboards, databases, spaces, hierarchy, editing, comments, versions, permissions, exports, and CQL. | `~/.config/twg/skills/twg-confluence/SKILL.md` |
| `twg-space-creation` | Create, design, bootstrap, or clone an entire Confluence space (not individual page edits). | `~/.config/twg/skills/twg-space-creation/SKILL.md` |
| `twg-agentic-search` | Deep iterative company knowledge search and internal research with Rovo Search across Confluence, Jira, Drive, Slack, Bitbucket, and GitHub. | `~/.config/twg/skills/twg-agentic-search/SKILL.md` |
| `twg-context-discovery` | Dependency maps, related entities, project-to-repo discovery, person conversations/mentions, and OOO or anchor-based catch-ups. | `~/.config/twg/skills/twg-context-discovery/SKILL.md` |
| `twg-status-rollups` | Personal, manager, direct-report, or org work status rollups and decision-readiness / go-no-go briefs. | `~/.config/twg/skills/twg-status-rollups/SKILL.md` |
| `twg-engineering-work` | Code search, API/package consumers, implementations, reverse dependencies, PR status/reviews, repo contributors, and issue-to-PR links. | `~/.config/twg/skills/twg-engineering-work/SKILL.md` |
| `twg-jira-resolve-merged-work` | Clean up stale or unresolved Jira workitems by matching keys/titles to merged PRs, repos, Rovo/code hits, and assignee activity. | `~/.config/twg/skills/twg-jira-resolve-merged-work/SKILL.md` |
| `twg-operational-health` | On-call handoffs, incident response/investigation, PIRs, reliability reviews, Assets refresh, capacity views, and operational risk readouts. | `~/.config/twg/skills/twg-operational-health/SKILL.md` |
| `twg-responsibility-routing` | Route owners, SMEs, maintainers, reviewers, approvers, decision authorities, Heads of Engineering, or escalation paths. | `~/.config/twg/skills/twg-responsibility-routing/SKILL.md` |
| `twg-artifacts` | Find IDs of prior Atlassian Artifacts or share, publish, send, update, or delete standalone files with coworkers (not Jira/Confluence attachments). | `~/.config/twg/skills/twg-artifacts/SKILL.md` |
| `twg-setup` | Install, upgrade, authenticate, or repair the `twg` CLI, missing skills, or `doctor`/auth issues. | `~/.config/twg/skills/twg-setup/SKILL.md` |
| `twg-code-review` | **Explicit invocation only**: review PRs or local changes with TWG context into JSON and Markdown artifacts. | `~/.config/twg/skills/twg-code-review/SKILL.md` |

> Upstream skill contents stay managed and refreshed by `twg skills refresh` under `~/.config/twg/skills/`, while duplicate discovery links remain quarantined via `twg skills quarantine`.
