# Issues And Comments

Read this reference for issue triage, issue creation or editing, comments, attachments, labels, assignments, milestones, state transitions, or linked development branches.

## Read The Full Decision Surface

Use `gh issue view <number-or-url> --json ...` for structured fields and include `comments` when discussion affects the decision. For lists (`gh issue list`), constrain `-R`, `--state`, `--label`, `--assignee`, `--author`, or `--search` rather than pulling unrelated issues.

Distinguish observed GitHub fields from conclusions inferred from prose: an open issue does not prove work is unstarted, and a closing keyword (`Fixes #123`) does not prove a PR has merged.

## Write Deliberately

- **Create / edit**: preserve requested title and body, applying only specified metadata. Use `--body-file` or `--body-file -` (stdin) for Markdown containing backticks, `$()`, quotes, or multiline blocks.
- **Comments**: distinguish creating a new comment from `--edit-last` or `--delete-last` on the authenticated user's last comment. For non-interactive deletion, `--delete-last` requires `--yes`. Re-read the thread to verify authorship, placement, and body.
- **Attachments (`--attach`)**: `gh issue create`, `gh issue edit`, and `gh issue comment` support repeated `--attach <file>[#alt text]` for images and videos (verify exact syntax and limits with `--help`). Videos take no `#alt text`. If the body already references the local path, `gh` rewrites it; unreferenced attachments are appended. **Partial-failure warning**: if some attachments fail to upload, `gh` may still create or update the issue/comment with the remaining content—always re-fetch the issue/comment and report upload failures separately.
- **State and wider-impact mutations**: closing (`--reason completed|not planned`) and commenting are separate mutations. Transfer, delete, lock, pin, milestone, and project changes affect broader coordination and require explicit scope.

Do not expose tokens or private data in command arguments, output, or comment bodies.

## Linked Branches And API Fallback

`gh issue develop` creates/links a hosted branch and can also mutate local Git when `--checkout` is passed. Keep hosted branch linkage in this skill and handle local checkout, dirty-tree safety, and branch verification through `git`. Prefer `--checkout --worktree <path>` when isolating a new branch from a dirty working tree. Verify both hosted and local surfaces when both changed.

For sub-issues, blockers, projects, issue types, reactions, or fields absent from high-level commands, check current `gh` help and use `gh api` with real node/database IDs—never guess GraphQL node IDs from issue numbers.
