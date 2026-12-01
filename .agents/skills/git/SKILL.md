---
name: git
description: >-
  Inspect and manage local Git repositories, including working-tree and index state,
  staging, diffs, commits, amend, branches, remotes, worktrees, tags, stash, bisect,
  history, push/fetch/pull synchronization, and merge, rebase, cherry-pick, or revert
  conflicts. Use when working with local Git state or Git CLI commands. Use `github`
  instead for GitHub issues, comments, pull requests, reviews, Actions/CI checks,
  releases, or repository settings.
---

# Git

Manage the exact local repository state and ownership scope requested by the user. Keep GitHub-hosted collaboration in the `github` skill.

## Establish State And Run Non-Interactively

Before any write, identify the repository root and inspect enough state to predict its effect without flooding context:

```bash
git rev-parse --show-toplevel
git --no-pager status --short --branch
git --no-pager diff --stat
git --no-pager diff --staged --stat
```

Inspect path-scoped full diffs, upstreams, worktrees, unmerged entries, or active sequencer state when relevant. Treat staged, unstaged, untracked, ignored, stashed, and other-worktree content as separate scopes; unexplained content is user-owned.

Run Git non-interactively so commands never hang:
- Use `git --no-pager` on log, diff, show, or branch listings.
- Pass `-m`, `-F -`, `--no-edit`, or `GIT_EDITOR=true` on commit, amend, tag, revert, and `--continue` commands.
- Use `GIT_TERMINAL_PROMPT=0` when diagnosing remote auth failures so Git fails fast instead of waiting for credentials.

## Authorization Boundary

| Scope | Examples | Rule |
| --- | --- | --- |
| Read-only inspection | `status`, `diff`, `log`, `show`, `blame`, `branch -vv`, `ls-remote`, `worktree list` | Proceed directly when it serves the request. |
| Scoped local write | Commit (only when explicitly requested), switch/create branch, merge, rebase, cherry-pick, revert, fetch, fast-forward sync | Authorized only for the named operation and explicit path/hunk scope; never bundle unrelated cleanup or history rewrites. |
| High-impact or hard-to-recover write | Discard/`restore`/`checkout --`, `reset --hard`, `clean`, `--abort`, `--skip`, branch/tag deletion, force push, published-history rewrite, `reflog expire`, hook bypass | Resolve the exact target and impact first; require explicit user authorization. |

Additional guardrails:
- Never hide a dirty tree with an automatic `git stash` unless authorized.
- Never run `git add .` or `git add -A` when unrelated changes may exist.
- Never add AI attribution, unrequested trailers, or `--no-verify` unless explicitly requested.

## Stop Conditions

Stop and ask before mutating further when:
- Requested path/hunk ownership cannot be separated safely from pre-existing user edits.
- A pre-commit or commit-msg hook modifies files or fails unexpectedly (inspect the new state before retrying; do not silently expand the commit).
- A target branch is checked out in another worktree, or commits targeted for rewrite are already published without explicit rewrite authorization.

## Route The Operation

- Diffs, staging (including non-interactive hunk staging), commits, amend, history diagnosis, blame, bisect: read [references/commits-and-history.md](references/commits-and-history.md).
- Branch creation/switching, upstream tracking, fetch/pull/push, fork remotes, worktrees, tags, deletion: read [references/branches-and-remotes.md](references/branches-and-remotes.md).
- Merge, rebase, cherry-pick, revert, apply, or stash conflicts and recovery: read [references/conflicts-and-recovery.md](references/conflicts-and-recovery.md).

Load more than one reference only when the task genuinely crosses those modes. When a task also creates/merges PRs, checks CI, or touches hosted branches/releases, load the `github` skill for the hosted portion and keep both evidence surfaces separate.

## Verify And Report

After a write, re-read `git --no-pager status --short --branch` and verify the changed object with the relevant `show`, `diff`, `log`, `show-ref`, or `worktree list` command. Report:
- repository root and operation;
- changed refs, commits, index/worktree paths, or remaining conflicts;
- checks run and their outcomes;
- preserved dirty state and any residual risk.

Do not claim a remote GitHub result from local state alone; verify hosted state through `github` (`gh`).
