# Branches And Remotes

Read this reference for branch lifecycle, upstream tracking, fetch/pull/push, fork remotes, worktrees, tags, or deletion.

## Resolve Topology

Inspect the exact branch, remote, and worktree topology before mutating refs:

```bash
git branch --show-current
git --no-pager branch -vv
git remote -v
git --no-pager status --short --branch
git worktree list --porcelain
```

- Check ahead/behind counts with `git rev-list --left-right --count <upstream>...HEAD`.
- A local remote-tracking ref (`origin/<branch>`) is only as fresh as the last fetch. Use `GIT_TERMINAL_PROMPT=0 git ls-remote <remote> <ref>` for a non-mutating live remote check, or `git fetch <remote>` when updating remote-tracking refs is in scope.
- In fork setups (`origin` vs. `upstream`), verify which remote owns the target base branch and which receives pushes; never assume `origin` is canonical.

## Create, Switch, And Track

- Resolve the base commit/ref before creating a branch (`git rev-parse --short <base>`).
- Prefer `git switch` for branch switching/creation (`git switch -c <branch> <base>`) and `git restore` for path restoration so intent is unambiguous.
- Before switching, check dirty/untracked collisions, submodule status, and whether the target branch is already checked out in another worktree (`git worktree list --porcelain`). When working concurrently without disturbing a dirty tree, consider a dedicated `git worktree add`.
- Verify the new branch tip and upstream separately (`git branch -vv`). Do not assume a same-named remote branch is the intended upstream.

## Synchronize

`git pull` combines fetch with merge or rebase and hides which step failed. When control or diagnosis matters, `git fetch <remote>` first, inspect divergence, then apply fast-forward, merge, or rebase according to repository policy and user intent.

- Prefer `git merge --ff-only <upstream>` (or `git pull --ff-only`) when no merge commit or history rewrite was authorized.
- Rebasing rewrites local commits; check whether those commits are already pushed/published before rebasing.
- Pushing mutates remote refs. Before pushing, verify destination remote, source/target refspec, upstream tracking (`-u`), and authentication.
- **Force push**: require explicit user authorization after identifying the rewrite. First verify the current remote tip (`git ls-remote <remote> refs/heads/<branch>`), then pass the explicit expected OID:
  ```bash
  git push --force-with-lease=refs/heads/<branch>:<expected-oid> --force-if-includes <remote> <local>:<branch>
  ```
  Bare `--force-with-lease` compares against the local remote-tracking ref and loses protection if a recent `fetch` already moved it. Never treat force push as risk-free.

## Worktrees, Tags, And Deletion

- **Branch deletion**: check worktree occupancy, merge status, and unique commits (`git log <base>..<branch> --oneline`) before deleting. Local deletion (`git branch -d/-D`) and remote deletion (`git push <remote> --delete <branch>`) are separate effects requiring separate scope; avoid `-D` unless unmerged loss is explicitly authorized.
- **Worktree removal**: inspect `git -C <worktree-path> status --short --branch` before `git worktree remove` so untracked or modified files in that worktree are not silently lost.
- **Tags**: check whether a tag already exists remotely or backs a release before moving or deleting it. Create annotated tags non-interactively with `git tag -a <tag> -m "<message>"`.
- Verify all ref changes afterward with `git show-ref`, `git --no-pager branch -vv`, `git tag -l`, or `git ls-remote` as appropriate.

GitHub branch protection, rulesets, linked issue branches, and PR base/head metadata are hosted state; route those parts to the `github` skill.
