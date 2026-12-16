---
name: start-project
description: Connect a repository to the development flow, whether it already holds an app or is empty.
disable-model-invocation: true
---

# Start a project

Make a repository ready for the flow. The other skills know no tracker, stack or host: they read them from two files this skill writes.

| File | Holds |
| --- | --- |
| `docs/agents/issue-tracker.md` | Where tickets, stories and tasks live, and how to read and move them |
| `docs/agents/delivery.md` | The app's commands, environments, release and rollback |

Talk with the user in their language; write the files in English. A value you did not observe or get from the user is written as `unknown`, so the gap stays visible.

## 1. Read the repository

Read the README, the manifests, the CI and hosting configuration, the recent commits and the source layout. Then pick the branch:

- **The repository holds an app:** adopt it. Keep its stack, package manager and conventions, even when they differ from the seedbed template.
- **It holds none:** follow [references/new-app.md](references/new-app.md), then come back here.

Done when you can name the app's purpose, its stack, each command that works, and where it is online.

## 2. Compare with reality

Run the install, build, test and lint commands. Open the production URL when there is one. List every place where the repository and reality disagree, for example a README that names another host than the one serving the app. Ask the user which is right.

Read the names of environment variables from `.env.example` or the code. Values stay in `.env`, unread.

## 3. Choose the tracker

Ask where the work is tracked, and recommend GitHub Issues when the repository is on GitHub and nothing else is in use. Copy the matching file to `docs/agents/issue-tracker.md` and fill it in:

- [trackers/github.md](trackers/github.md)
- [trackers/notion.md](trackers/notion.md)

For another tool, write a file with the same headings: they are the operations the flow calls.

Follow the file's `Setup` section. Creating labels or databases changes a shared space: show what will be created and wait for approval.

## 4. Describe the delivery

Fill [templates/delivery.md](templates/delivery.md) into `docs/agents/delivery.md`.

## 5. Close the safety gaps

The flow releases on the strength of automated checks. Report which of these are missing:

- a check workflow that builds and tests each pull request
- at least one automated test of the app's main journey
- a known way to return to the previous version

Propose each missing one as a ticket, in this order, ahead of any feature. Create the tickets once the user agrees.

## 6. Hand over

Show both files in full. Once approved, commit them on a branch `chore/start-project` and tell the user the next step: `/discover` for a loose backlog, or `/specification <ticket>` for one ticket.
