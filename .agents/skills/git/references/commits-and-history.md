# Commits And History

Read this reference for diff inspection, staging, commit creation, staged-only commits, amend/rewrite, blame, bisect, or history diagnosis.

## Inspect The Correct Snapshot

- Working tree vs. index: `git --no-pager diff --stat`, then `git --no-pager diff -- <paths>`
- Index vs. `HEAD`: `git --no-pager diff --staged --stat`, then `git --no-pager diff --staged -- <paths>`
- Commit contents: `git --no-pager show --stat --oneline <commit>` and `git --no-pager show --format=fuller <commit>`
- Branch series: resolve `git merge-base <base> <head>`, then inspect `git --no-pager log --oneline <base>..<head>` and `git --no-pager diff <base>...<head>`
- Reworked series: use `git --no-pager range-diff <old-base>..<old-head> <new-base>..<new-head>` when patch identity matters.

Do not infer staged content from the working-tree diff. Do not infer a multi-commit branch from only its tip commit.

## Stage And Create A Commit

1. Confirm the user explicitly requested a commit and resolve its ownership scope.
2. Inspect status and both `--stat` diffs. If the request is staged-only, derive scope exclusively from `git diff --staged` and do not stage anything else.
3. Stage only requested paths: `git add -- <path>...`.
   - **Non-interactive partial hunk staging**: do not run interactive `git add -p`. Instead, extract only the intended hunks into a valid unified patch (starting from `git diff -- <path>`), apply it to the index with `git apply --cached --unidiff-zero` (or `git apply --cached` on intact hunks), and verify with `git --no-pager diff --staged -- <path>`. If hunks cannot be cleanly isolated without risk, stop and ask the user.
4. Re-check `git --no-pager diff --staged --stat`, relevant hunks, and `git diff --staged --check`.
5. Derive the message from the actual staged index using Conventional Commits (`<type>[(<scope>)][!]: <summary>`, e.g., `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`, `perf`, `style`), unless the user or a repository rule/hook explicitly requires another format. Preserve user-requested wording, and use recent commits (`git --no-pager log -n 5 --oneline`) for scope naming hints when helpful. For multiline or shell-sensitive messages, pipe via stdin: `git commit -F - <<'EOF'`.
6. Commit without bypassing hooks. If a hook fails or rewrites files, inspect `git status --short` and `git diff` before retrying—never silently sweep hook edits into an unrelated commit or blindly re-run. If commit signing fails (`commit.gpgsign`), report the exact signing error rather than disabling signing without authorization.
7. Verify the created commit with `git --no-pager show --stat --oneline HEAD` and confirm the remaining index/worktree state with `git status --short --branch`.

An empty index blocks an ordinary commit; never work around it with `--allow-empty`. A failed commit does not guarantee nothing changed—always re-read status.

## Amend And Rewrite

- `git commit --amend` replaces the `HEAD` commit object and rewrites history if `HEAD` is already published. Confirm that amend, content scope, and message intent are authorized.
- Keep the existing message explicitly with `--no-edit`, or pass `-m`/`-F -` to update it so Git never opens an editor. Preserve author metadata unless asked to change it.
- Record the previous `HEAD` OID (`git rev-parse HEAD`) before amending so you can compare old vs. new (`git show` / `git range-diff`) afterward.
- Interactive rebase, commit splitting, squash rewrites, and filter operations require an explicit commit range, target transformation, published-status check, and dependent branch/worktree check. Never run bare `git rebase -i` without a non-interactive `GIT_SEQUENCE_EDITOR` plan.

## Diagnose History

Check `git rev-parse --is-shallow-repository` when history looks unexpectedly truncated—shallow clones can break `merge-base`, `log`, `blame`, and `bisect`.

Useful targeted evidence commands:
- Follow file renames: `git --no-pager log --follow --oneline -- <path>`
- First-parent merge timeline: `git --no-pager log --first-parent --oneline <range>`
- Pickaxe search for added/removed string or regex: `git --no-pager log -S "<text>"` or `-G "<regex>"`
- Unmerged patch equivalence across branches: `git cherry -v <upstream> <head>`
- Regression hunting: define a deterministic good/bad check for `git bisect`, record skipped/untestable commits, and always finish with `git bisect reset` so no bisect state is left active.

Treat history commands as evidence, not as substitutes for reproducing runtime behavior.
