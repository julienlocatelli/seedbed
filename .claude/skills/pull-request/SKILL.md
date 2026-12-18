---
name: pull-request
description: Publish an implemented ticket as a GitHub pull request, with its evidence and a link to the ticket. Use when /implement hands over a ticket, or when the user asks to open its pull request.
argument-hint: <ticket>
---

# Pull request

Push the ticket's branch and open its pull request. Running this skill authorizes a commit, a normal push of that branch, and the creation or update of its pull request. Merging and releasing stay with the user and `/deploy`.

Read `docs/agents/issue-tracker.md` for the tracker operations and `docs/agents/delivery.md` for the commands.

## 1. Check the scope

1. Read the ticket. Its number must match the one in the branch name `<type>/<number>-<slug>`; ask the user otherwise.
2. Require every task done and every check passing. A limitation the user accepted makes the pull request a draft.
3. Read the full diff against the default branch. Stage by explicit path only what belongs to the ticket, and look for secrets, private data and generated files.

## 2. One commit

Squash the ticket's local commits into one, `<type>(<ticket number>): <summary>`, with the slices listed in the body and the ticket's link. Commits already pushed are rewritten only with the user's approval, using `--force-with-lease`; without it, add a commit.

## 3. Publish

1. Push the branch. On a rejected push, stop and report.
2. Look for an existing pull request on the branch, and update it rather than open a second one. Keep what other people wrote in it.
3. Write the body with the [pr](../pr/SKILL.md) skill, or the repository's own template. Include the link to the ticket as `Link a pull request` describes, the evidence of each criterion, and the preview URL when there is one. State a limitation at the top.
4. Read the pull request back: its URL, its head commit and its checks. Report a running check as running.

Report the pull request, its state and the next step: review, merge, then `/deploy`.
