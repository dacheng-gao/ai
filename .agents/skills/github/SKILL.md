---
name: github
description: >-
  Inspect and manage GitHub-hosted repositories through `gh`, including issues,
  comments, pull requests, code reviews and inline review threads, GitHub Actions
  checks and CI logs, workflow runs, hosted branches and rulesets, releases,
  repository settings, GitHub URLs, and multi-account `gh` authentication. Use when
  reading or mutating hosted GitHub collaboration state. Use `git` instead for
  local worktree, index, commit, branch, remote-tracking, or conflict state.
---

# GitHub

Use GitHub (`gh`) as the authority for hosted collaboration state. Keep local repository mutations in the `git` skill.

## Use The CLI Non-Interactively As The Authority

Before declaring an operation or flag unsupported, inspect the installed CLI with `gh <command> --help` (or `gh help <topic>`) and follow its exact flags and limits—`gh` capabilities vary by version and extensions; do not rely on memory or GitHub web UI assumptions. Prefer documented high-level commands over `gh api`.

Prevent interactive hangs in agent shells:
- Supply required flags (`--title`, `--body-file`, `--base`, `--head`, `--yes`, merge method, etc.) explicitly; use `GH_PROMPT_DISABLED=1` when you want missing parameters to fail fast instead of prompting.
- Pass multiline or shell-sensitive Markdown via `--body-file` or `--body-file -` (stdin), never unescaped shell interpolation.

## Resolve Context And Account

Before relying on remote data or running any write:
1. Resolve host, `owner/repo`, and resource number or canonical URL. Prefer an explicit URL or `-R [HOST/]OWNER/REPO`; in fork workspaces (`origin` + `upstream`), never assume `gh`'s default repo matches the intended target.
2. Verify identity before writes (or whenever repo owner/config differs from the active account). If multiple accounts are logged in or an account mismatch occurs, read [references/multi-account-auth.md](references/multi-account-auth.md)—never run `gh auth switch`.
3. Prefer `--json <exact-fields>` with `--jq` for stable facts. Use `gh api` only when high-level commands omit a needed field or mutation, verifying endpoint identity first.

## Authorization Boundary

| Scope | Examples | Rule |
| --- | --- | --- |
| Read-only inspection | `view`, `list`, `diff`, `checks`, `status`, `run view --log-failed`, read-only `gh api` | Proceed directly when it serves the request. |
| Scoped remote write | Create/edit issue or PR, post comment, submit review, label, assign, close/reopen | Require explicit user intent for that exact mutation and target; preserve user wording. |
| High-impact remote write | Merge, auto-merge, admin bypass, workflow rerun, release publish/delete, hosted branch deletion, ruleset/settings/visibility/transfer/lock/delete | Re-read target identity, current state, and prerequisites first; require explicit authorization for each distinct effect. |

Treat comment, approve, request-changes, thread resolve, merge, auto-merge, admin bypass, branch deletion, release publication, and workflow rerun as separate effects—authorization for one never implies another.

## Watch Cross-Boundary Commands

These `gh` commands can also mutate local Git state—coordinate with the `git` skill and check local worktree state before invoking them:
- `gh pr create` (may push local commits or create a fork if no upstream exists—even with `--dry-run`)
- `gh pr merge -d` / `--delete-branch` (deletes both remote and local branches and switches the local checkout)
- `gh pr checkout` / `gh issue develop --checkout` (creates/switches local branches; prefer `--worktree <path>` or `--detach` when the current working tree is dirty)

## Stop Conditions

Stop and report or ask before writing when:
- Target `owner/repo`, host, or authenticated account is ambiguous.
- A PR's head SHA changed since inspection, `mergeable` is still `UNKNOWN`, or required checks/rulesets block the requested merge.
- A partial failure leaves remote state changed (for example, some `--attach` uploads fail while the issue/PR/comment is still created or updated).

## Route The Resource

- Issues, comments, attachments, labels, assignments, state changes, linked branches: read [references/issues-and-comments.md](references/issues-and-comments.md).
- PR inspection, diffs, comments, reviews, inline review threads, checks, checkout, updates, merges: read [references/pull-requests-and-reviews.md](references/pull-requests-and-reviews.md).
- Hosted branches, protection/rulesets, Actions/workflow runs and logs, releases, settings, `gh api` fallback: read [references/repository-and-automation.md](references/repository-and-automation.md).
- Multi-account auth, per-command token injection, account/permission mismatches: read [references/multi-account-auth.md](references/multi-account-auth.md).

Load more than one reference only when the request genuinely crosses those resources.

## Verify And Report

After any remote write, re-fetch the resource and verify the intended field, comment, review, check, ref, or release. Report the canonical URL, exact `owner/repo` and resource, observed post-write state, and any permission, check, queue, or eventual-consistency limitation.

Never infer GitHub state from local remote-tracking refs, and never infer local Git state from GitHub metadata.
