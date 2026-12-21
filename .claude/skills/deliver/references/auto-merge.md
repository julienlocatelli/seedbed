# Auto-merge rules on GitHub

Auto-merge only waits for what the default branch enforces. Before turning it on, check that the repository allows it and that the branch requires the `checks` status check and resolved review threads. Run these calls with `gh` from the repository.

## Repository settings

```sh
gh api repos/{owner}/{repo} --jq '{default_branch, allow_auto_merge, allow_merge_commit}'
```

| Setting              | Needed | Missing means                                              |
| -------------------- | ------ | ---------------------------------------------------------- |
| `allow_auto_merge`   | `true` | The repository does not allow auto-merge                   |
| `allow_merge_commit` | `true` | The repository does not allow the merge-commit method      |

Use `default_branch` as `<branch>` below.

## Rules on the default branch

A rule can come from a ruleset or from classic branch protection. Read both, and count a rule as present when either one has it.

Rulesets:

```sh
gh api repos/{owner}/{repo}/rules/branches/<branch> --jq '{
  checks: [.[] | select(.type == "required_status_checks") | .parameters.required_status_checks[].context] | index("checks") != null,
  threads: [.[] | select(.type == "pull_request") | .parameters.required_review_thread_resolution] | any
}'
```

Classic branch protection. A `404` with `Branch not protected` means there is none: count both rules as absent from it.

```sh
gh api repos/{owner}/{repo}/branches/<branch>/protection --jq '{
  checks: ([.required_status_checks.contexts[]?, .required_status_checks.checks[]?.context] | index("checks") != null),
  threads: (.required_conversation_resolution.enabled == true)
}'
```

| Rule                      | Present when                    | Missing means                                                  |
| ------------------------- | ------------------------------- | -------------------------------------------------------------- |
| Required `checks`         | `checks` is `true` in either    | `<branch>` does not require the `checks` status check          |
| Resolved review threads   | `threads` is `true` in either   | `<branch>` does not require review threads to be resolved      |

Any other error stops the check: report its output, and leave auto-merge off.
