# Repository And Automation

Read this reference for hosted branch state, default branch, protection and rulesets, GitHub Actions workflow runs and CI logs, releases, repository metadata/settings, or `gh api` fallback.

## Hosted Branches And Rules

Use GitHub API data for current hosted refs and rules; local `origin/*` refs may be stale. Before creating, renaming, or deleting a hosted branch, resolve its exact SHA, default-branch status, open PRs, branch protection / rulesets, and release or deployment dependencies.

Branch protection and repository rulesets can overlap. Inspect both effective constraints and bypass permissions before proposing or applying a change. Mutating rules, default branch, visibility, archive state, collaborators, webhooks, secrets, variables, environments, or security settings requires explicit authorization and post-write re-read verification.

## Workflow Runs And Checks

- Identify workflow name, run ID, attempt, event, `headSha`, failed job, and concise error excerpt before concluding or rerunning.
- **Inspect failed logs efficiently**: start with `gh run view <run-id> --log-failed` (or `--job <databaseId> --log-failed`) instead of pulling full logs from passing jobs.
- Distinguish `pending`, `skipped`, `neutral`, `cancelled`, `timed_out`, infrastructure failure, and test failure. A passing workflow on a different SHA or outside the required check set does not prove a PR gate is green.
- **Rerun authorization and `--job` ID trap**: rerunning is a remote write that consumes runners or triggers deployments—require explicit authorization and verify the **new** attempt rather than the old one. Never pass the job number from a GitHub web URL to `gh run rerun --job` (returns `404 NOT FOUND`); retrieve the real `databaseId` first:
  ```bash
  gh run view <run-id> --json jobs --jq '.jobs[] | {name, databaseId}'
  ```

## Releases And Tags

Treat tag creation, release creation, asset upload, draft publication, prerelease status, and release deletion as separate effects. Before publishing, verify repository, tag/target commit, title/body (`--notes-file`), assets, `--draft`/`--prerelease` flags, and existing releases. Afterward, re-read the release and report its canonical URL and published state.

Local Git tag operations belong to the `git` skill; verify both local and hosted refs when a workflow changes both.

## API Fallback (`gh api`)

Prefer stable high-level `gh` commands. When falling back to `gh api`:
- Inspect `gh api --help` and the target endpoint/schema first.
- Use `-f` / `--raw-field` for plain strings and `-F` / `--field` for typed values (numbers, booleans, `null`, or `@<file>` / `@-` from stdin).
- **Method trap**: adding any `-f` or `-F` flag switches the default HTTP method from `GET` to `POST`. Always pass `--method GET` explicitly when sending query parameters on a read, and pass `--method` explicitly on writes (`POST`/`PATCH`/`PUT`/`DELETE`).
- Use `--paginate` (and `--slurp` when combining paginated JSON arrays/objects into one JSON array) whenever completeness matters.
- For GraphQL mutations, query real node IDs from the target repository first and re-query the mutated object afterward. Avoid printing sensitive response fields.
