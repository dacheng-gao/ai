# Pull Requests And Reviews

Read this reference for PR inspection, creation or editing, conversation comments, reviews, inline review threads, checks, local checkout, branch updates, closing, or merging.

## Inspect Before Deciding

Resolve the exact PR (URL, number with `-R`, or branch), then fetch only required fields with `gh pr view --json`:

```bash
gh pr view <pr> --json number,url,state,isDraft,author,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup,autoMergeRequest
```

Add `title,body,commits,files,additions,deletions,comments,reviews,latestReviews,reviewRequests` only when needed.

- Inspect the actual patch via `gh pr diff` or authoritative commits—PR metadata alone is not code-review evidence.
- Check required gates with `gh pr checks <pr> --required`: **exit code `8` means checks are pending**, not failed.
- Right after a push, `mergeable` may report `UNKNOWN` while GitHub computes mergeability asynchronously; do not misreport `UNKNOWN` as a merge conflict—re-check before concluding.

## Keep Comment, Review, And Thread Mutations Distinct

- **Conversation comment**: `gh pr comment` adds a top-level issue-style comment (supports `--body-file`, `--edit-last`, `--delete-last --yes`, and `--attach`). It is not a review approval.
- **Review submission**: `gh pr review --comment | --approve | --request-changes` submits a review state with an optional summary.
- **Inline review comments (REST)**: high-level `gh pr review` does not attach file/line comments. Use `gh api`:
  - Reply to an existing review comment: `POST /repos/{owner}/{repo}/pulls/{pull_number}/comments/{comment_id}/replies`
  - Post a new inline comment or batched review: `POST /repos/{owner}/{repo}/pulls/{pull_number}/comments` or `POST /repos/{owner}/{repo}/pulls/{pull_number}/reviews`, specifying `commit_id` (verified `headRefOid`), `path`, `line`, and `side` (`RIGHT` for additions/head, `LEFT` for deletions/base)—avoid the deprecated `position` field.
- **Review threads (GraphQL)**: listing `isResolved` status, thread node IDs (`PRRT_...`), and resolving/unresolving threads requires GraphQL (`pullRequest.reviewThreads` and `resolveReviewThread` / `unresolveReviewThread`). Replying or pushing code does not resolve a thread.

Read existing reviews and threads before responding. Never claim code changes resolved a thread until both the diff and thread state prove it.

## Create, Edit, Checkout, Or Update A PR

- **Create / edit**: before `gh pr create`, verify base/head repos and branches, commit range, title/body, draft state, and whether a PR already exists. Push local commits via the `git` skill first; `gh pr create` can implicitly push or offer to fork if no upstream exists (even with `--dry-run`). Pass `--base`, `--head`, `--title`, and `--body-file` (or `--fill`) explicitly so it never prompts. Both `gh pr create` and `gh pr edit` support `--attach <file>[#alt text]` (re-fetch afterward to verify no partial upload failure).
- **Checkout**: `gh pr checkout` mutates local Git state; coordinate with the `git` skill and prefer `--worktree <path>` or `--detach` when the current working tree is dirty.
- **Update hosted head**: `gh pr update-branch` updates the PR branch via merge by default or rebase with `--rebase`. Confirm strategy and current `headRefOid`; use the `git` skill instead whenever conflicts or fine-grained local control are needed.

## Merge Safely

Merging requires explicit authorization for the exact PR. Immediately before running `gh pr merge`:

1. Re-read repository, PR number, base/head refs, and `headRefOid`.
2. Verify `isDraft`, `reviewDecision`, `mergeable`, `mergeStateStatus`, required checks (`gh pr checks --required`), and merge-queue / ruleset behavior.
3. Confirm merge method (`--merge`, `--squash`, `--rebase`, or omit for merge-queue repos), commit title/body behavior, and whether branch deletion is desired.
4. Pass `--match-head-commit <headRefOid>` to prevent merging an unreviewed new push.

Guardrails on distinct effects:
- `--delete-branch` (`-d`) deletes **both remote and local branches and switches the local checkout**—verify local worktree state via `git` first, or delete only the remote branch separately if local mutation is undesired.
- `--admin` bypass, `--auto` (auto-merge), and merge-queue enrollment are separate effects requiring explicit intent.
- After the command, re-fetch `state,mergedAt,mergedBy,mergeCommit,autoMergeRequest` and check branch existence as applicable. Enabling `--auto` or entering a merge queue is not proof the PR has already merged.
