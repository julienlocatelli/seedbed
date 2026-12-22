# GitHub automation

## Checks

`workflows/checks.yml` runs the repository checks on every pull request into `main`: when it is opened, pushed to, reopened or marked ready for review. A new push cancels the run still going on the same pull request. The job needs no secret.

Each check is its own step, named in the run:

| Step               | Command                                                                   |
| ------------------ | ------------------------------------------------------------------------- |
| Lint               | `bun run lint`                                                            |
| Format check       | `bun run format:check`                                                    |
| Unused code (knip) | `bun run knip`                                                            |
| Unit tests         | `bun run test`                                                            |
| Markdown lint      | `bun run lint:story "**/*.md" "#node_modules" "#.claude/**/templates/**"` |
| Gherkin lint       | `bun run lint:gherkin`                                                    |

Run the same commands from the repository root to check a branch before pushing. Dependencies are installed with `bun install --frozen-lockfile --ignore-scripts`.

## Rules on `main`

`checks-ruleset.json` is the branch ruleset on the default branch. It holds two rules:

| Rule                                  | Effect                                                                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Require status checks to pass         | A pull request whose `checks` job failed or has not finished cannot be merged                                                         |
| Require a pull request before merging | Every change goes through a pull request, which cannot be merged while a review thread is unresolved. No approving review is required |

Repository admins can still bypass both rules from the merge button. Everyone else can only change `main` through a pull request: a direct push is refused.

A project created from this template gets the workflow and the file, but not the ruleset. To create it, run from the new repository:

```sh
gh api repos/{owner}/{repo}/rulesets --method POST --input .github/checks-ruleset.json
```

A repository that already has the ruleset updates it in place, rather than creating a second one. Find its id, then replace it with the file:

```sh
gh api repos/{owner}/{repo}/rulesets --jq '.[] | select(.name == "Require checks on main") | .id'
gh api repos/{owner}/{repo}/rulesets/<id> --method PUT --input .github/checks-ruleset.json
```

`gh api repos/{owner}/{repo}/rules/branches/main` then lists the `required_status_checks` and `pull_request` rules.

## Auto-merge and branch deletion

The ruleset lets GitHub merge a pull request by itself once its checks pass and its review threads are resolved. Two repository settings complete it: allowing auto-merge, so a pull request can be set to merge when it is ready, and deleting the head branch after a merge, so the branches GitHub merges do not pile up. A project created from this template gets neither. Turn them on from the new repository:

```sh
gh repo edit {owner}/{repo} --enable-auto-merge --delete-branch-on-merge
```

Or open **Settings → General → Pull Requests** and check **Allow auto-merge** and **Automatically delete head branches**. `gh api repos/{owner}/{repo} --jq '{allow_auto_merge, delete_branch_on_merge}'` then reports both as `true`.

## Claude review

`workflows/claude-review.yml` reviews every pull request into `main` with Claude: when it is opened, pushed to, reopened or marked ready for review. A new push cancels the review still going on the same pull request. `anthropics/claude-code-action` reads the diff and the description with `gh pr diff` and `gh pr view`, posts each finding as an inline comment, and ends with a summary comment from `gh pr comment`. It may use no other tool.

| Case                         | Result                                                   |
| ---------------------------- | -------------------------------------------------------- |
| Pull request from a branch   | Reviewed, with inline comments and a summary             |
| Pull request from a fork     | Not reviewed: the job is skipped and never sees a secret |
| Pull request from Dependabot | Not reviewed: its runs get no Actions secrets            |
| Draft pull request           | Not reviewed until it is marked ready for review         |
| No `CLAUDE_CODE_OAUTH_TOKEN` | Fails, naming the secret and how to add it               |

The job reads the `CLAUDE_CODE_OAUTH_TOKEN` repository secret, can read the repository, and can write to pull requests. It is not part of the `checks` ruleset: a failure never blocks a merge. Its inline comments are review threads, which the ruleset requires resolved before a merge.

## Ticket done

`workflows/ticket-done.yml` runs when a pull request into `main` is merged. `bun run ticket-done` reads the Notion ticket link in the pull request body, checks that the page is on the board in `.claude/notion.json`, and sets its `Status` to `Done`.

| Case                                        | Result                              |
| ------------------------------------------- | ----------------------------------- |
| Ticket on the board                         | Moved to `Done`                     |
| No `.claude/notion.json`                    | Passes with a notice                |
| No ticket link, or a page outside the board | Passes with a notice, nothing moved |
| No `NOTION_TOKEN` secret                    | Fails, naming the secret            |

The job reads the `NOTION_TOKEN` repository secret and can only read the repository. It is not part of the `checks` ruleset: a failure never blocks a merge. Pull requests from forks run without secrets.
