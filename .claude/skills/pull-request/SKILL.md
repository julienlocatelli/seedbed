---
name: pull-request
description: Publish an implemented ticket as a GitHub pull request, with its evidence and a link to the ticket, then work through its unresolved review threads. Use when /implement hands over a ticket, when the user asks to open its pull request, or when its pull request has review comments to address.
argument-hint: <ticket>
---

# Pull request

Push the ticket's branch, open its pull request, then fix or answer its unresolved review threads. Running this skill authorizes a commit, a normal push of that branch, the creation or update of its pull request, and the replies to its review threads that the user approves. Merging and releasing stay with the user and `/deploy`: the skill leaves the pull request open.

Read `docs/agents/issue-tracker.md` for the tracker operations and `docs/agents/delivery.md` for the commands.

When the branch already has an open pull request with unresolved review threads, start at section 4.

## 1. Check the scope

1. Read the ticket. Its number must match the one in the branch name `<type>/<number>-<slug>`; ask the user otherwise.
2. Require every task done and every check passing. A limitation the user accepted in `/implement` makes the pull request a draft.
3. Read the full diff against the default branch. Stage by explicit path only what belongs to the ticket, and look for secrets, private data and generated files.

## 2. One commit

Squash the ticket's local commits into one, `<type>(<ticket number>): <summary>`, with the slices listed in the body and the ticket's link. Commits already pushed are rewritten only with the user's approval, using `--force-with-lease`; without it, add a commit.

## 3. Publish

1. Push the branch. On a rejected push, stop and report.
2. Look for an existing pull request on the branch, and update it rather than open a second one. Keep what other people wrote in it. A draft whose body has an `## Accepted limitation` heading stays a draft and keeps that section, also when this skill runs without `/implement` before it. When no limitation was accepted and the draft's body has no such heading, mark it ready for review with `gh pr ready`.
3. Write the body with the [pr](../pr/SKILL.md) skill, or the repository's own template. Include the link to the ticket as `Link a pull request` describes, the evidence of each criterion, and the preview URL when there is one. State an accepted limitation at the top of the body, under the heading `## Accepted limitation`: that heading is what keeps the pull request a draft on a later run.
4. With no limitation accepted, open the pull request ready for review: `gh pr create` without `--draft`. With an accepted limitation, open it with `gh pr create --draft`.
5. Read the pull request back with `gh pr view --json url,headRefOid,isDraft,statusCheckRollup`: its URL, its head commit, whether it is a draft, and its checks. Report a running check as running.

## 4. Review threads

Work through the pull request's unresolved review threads, with the calls in [references/review-threads.md](references/review-threads.md).

1. List the unresolved threads, each with its author, file, line and comment, before changing anything. With none, say so and go to the report: nothing changes.
2. Read the code each thread points at, then propose either a fix, with its diff, or a reply explaining why nothing changes. Wait for the user's approval of each proposal; they may edit or skip any.
3. Apply the approved fixes and run every test and lint command. A failing check stops here with nothing committed: report its output.
4. Commit the fixes as one commit, `<type>(<ticket number>): <summary>`, and push it as a normal push on top of the branch.
5. Reply to each handled thread: a fix names the commit that addresses it, `Fixed in <short sha>.`, and an approved explanation is posted as written.
6. Resolve each handled thread opened by a bot. A thread opened by a person stays open, for its author to resolve.

That is one round. After a round that pushed, read the threads again and start a new round with the unresolved ones. After three rounds with threads still unresolved, stop and report the remaining ones.

## Report

Report the pull request, its state, whether it is a draft or ready for review, the threads handled and those left, and the next step: review, merge, then `/deploy`.
