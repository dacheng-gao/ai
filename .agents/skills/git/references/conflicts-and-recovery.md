# Conflicts And Recovery

Read this reference whenever Git reports unmerged entries or an operation such as merge, rebase, cherry-pick, revert, apply, or stash pop is incomplete.

## Identify The Active Operation

Start with:

```bash
git --no-pager status --short --branch
git --no-pager status
git ls-files -u
```

Determine the exact in-progress operation via `git rev-parse --git-path` (works in both normal repos and linked worktrees, where `.git` is a file rather than a directory):
- Merge: `MERGE_HEAD`
- Rebase: `rebase-merge` or `rebase-apply` (and `REBASE_HEAD`)
- Cherry-pick: `CHERRY_PICK_HEAD`
- Revert: `REVERT_HEAD`
- Bisect: `BISECT_LOG`

Do not guess the continuation or abort command from conflict markers alone.

## Resolve Semantics

For each unmerged path:

1. Inspect stages with `git ls-files -u -- <path>` and view versions with `git show :1:<path>` (base), `:2:<path>` (`ours`), and `:3:<path>` (`theirs`).
2. Keep the stage direction straight before choosing or combining changes:
   - **Merge / cherry-pick / revert**: `:2:` (`--ours`) = current `HEAD` before the operation; `:3:` (`--theirs`) = incoming branch or picked commit.
   - **Rebase**: `:2:` (`--ours`) = the upstream/`--onto` branch being rebased onto; `:3:` (`--theirs`) = the local commit being replayed. Never invoke `git checkout --ours/--theirs` blindly.
3. Resolve the combined behavior—including rename/delete, modify/delete, binary, file-mode, and submodule pointer conflicts.
4. Remove all conflict markers, run focused checks/tests for the affected code, then stage only the resolved path (`git add -- <path>`).
5. Run `git diff --check`, inspect `git --no-pager diff --staged --stat` (and hunks as needed), and verify `git ls-files -u` is empty before continuing.

Do not overwrite pre-existing user edits while resolving an operation. If ownership cannot be separated safely, stop and ask about that path.

## Continue, Skip, Or Abort

Continue only when the original operation was requested or continuation is explicitly authorized. Resolving conflicts does not authorize dropping a commit, accepting an empty result, editing the rebase todo list, or bypassing hooks.

- Keep continuation non-interactive when the existing commit message is intended: `GIT_EDITOR=true git rebase --continue`, `GIT_EDITOR=true git cherry-pick --continue`, or `git merge --continue --no-edit` (pass `-m`/`-F -` when a new message is needed).
- `--skip` discards the current patch's effect and requires explicit authorization.
- `--abort` or destructive recovery rewinds operation state and requires explicit authorization after stating what will be restored or lost.
- If a commit becomes empty during rebase/cherry-pick, determine whether its changes are already upstream or were accidentally dropped before deciding to drop or keep it.
- After each continuation step, re-check `git status --short --branch` and `git ls-files -u` because subsequent commits may conflict independently.

At completion, verify the resulting commit graph and diff against the intended base, run relevant checks, and report any leftover stash entries, backup refs, rerere recordings, or untracked files.
