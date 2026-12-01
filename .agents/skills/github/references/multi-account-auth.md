# Multi-Account Authentication

Read this reference when multiple `gh` accounts are logged in on the host, when the target repository belongs to a non-active account, before writes in a multi-account environment, or when a `gh` command fails with a permission/visibility error caused by an account mismatch.

## Keep The Active Account Stable

Treat the user's active `gh` account (typically their primary personal account) as global host state. Do not run `gh auth switch` to work around a repository account mismatch—switching mutates global state and races with concurrent terminals or agent sessions.

Instead, inject a per-command token for the resolved account via `GH_TOKEN` (or `GH_ENTERPRISE_TOKEN` for GitHub Enterprise Server), which overrides the active account for that single invocation only.

## Inspect Configured Accounts Safely

`gh auth status` exits with code `1` if **any** configured account on any host has an expired or broken token—even when your target account is healthy. Prefer:

```bash
gh auth status --json hosts
# or scope to one host:
gh auth status --hostname <host>
```

`--json hosts` always exits `0` unless there is a fatal error and exposes host, login, active state, and scopes without printing tokens.

## Resolve The Target Account

Resolve the intended GitHub host and login in this order before invoking `gh`:

1. **Repository Git config convention (when set)**: run `git config --get github.user` inside the target repository. (`github.user` is an opt-in user/repo convention—not populated by Git or `gh` by default—that automatically honors global defaults, `includeIf` profiles, and `--local` overrides when configured.)
2. **Exact owner match (fallback)**: if `github.user` is unset and the target repository owner exactly matches an authenticated login for that host in `gh auth status --json hosts`, use that login.
3. **Ask when ambiguous**: if `github.user` is unset and the owner is an organization or cannot be mapped unambiguously, list the candidate account names from `gh auth status --json hosts` and ask the user which account to use. Never probe accounts in a loop.

Check whether the resolved login is already the active account for the target host. If it is, run `gh` normally without fetching a token.

## Per-Command Token Injection

When the resolved account differs from the active account:

```bash
# For github.com, *.ghe.com, or github.localhost:
gh_token="$(gh auth token --hostname "$gh_host" --user "$gh_user")" && [ -n "$gh_token" ] && GH_TOKEN="$gh_token" gh <subcommand> ...

# For GitHub Enterprise Server (any other host):
gh_token="$(gh auth token --hostname "$gh_host" --user "$gh_user")" && [ -n "$gh_token" ] && GH_ENTERPRISE_TOKEN="$gh_token" gh <subcommand> ...
```

- Always verify both the exit status of `gh auth token` and `[ -n "$gh_token" ]` before running `gh`; an empty `GH_TOKEN` can silently fall back or fail with a misleading error.
- For non-repo commands targeting `-R [HOST/]OWNER/REPO`, remember that `git config --get github.user` outside a repo returns only the global default; resolve the explicit user for the target repo/host instead.

## Credential And Safety Rules

- Never print, echo, log, trace (`set -x`), or return `$gh_token`, `$GH_TOKEN`, or `$GH_ENTERPRISE_TOKEN`.
- Never `export GH_TOKEN` across unrelated commands; keep it prefixed to the single `gh` invocation.
- Never pass tokens via command-line arguments (such as `-H "Authorization: Bearer ..."`), which expose secrets in process listings.
- Do not combine `GH_TOKEN` / `GH_ENTERPRISE_TOKEN` with `gh auth login`, `gh auth logout`, or `gh auth switch`.
- If a command still fails with a scope or permission error under the intended account, report the exact account, host, and error rather than silently trying another account.
