---
name: plan
description: Split a specified ticket into vertical slices and technical tasks, published to the project's tracker. Use when the user runs /plan <ticket>.
argument-hint: <ticket>
---

# Plan

Turn one ticket into tasks that `/implement` can work through. The ticket's acceptance criteria are the scope.

The only writes are the tracker changes below and drafts in your scratchpad; repository files stay unchanged.

Read `docs/agents/issue-tracker.md` for the tracker operations and `docs/agents/delivery.md` for the commands. If one is missing, stop and tell the user to run `/start-project`.

## 1. Read

Read the ticket and its tasks. Continue only when it is `Not started`; send a ticket in `To define` to `/specification`. Existing tasks mean a re-plan: see below. Then read the code the ticket touches, until you can name the files each task changes.

## 2. Draft

Follow [references/slicing.md](references/slicing.md):

1. Cut the ticket into vertical slices, each named as an outcome the user can see and tied to the criteria it proves. The slice with the most value comes first.
2. List each slice's tasks, tests included. A migration, a new variable or a new external service is its own task.
3. Label a horizontal slice as spike, foundation or reusable component, and justify it in one sentence.
4. Name the branch `<type>/<ticket number>-<slug>`: a type among `feature`, `fix`, `chore` and `docs`, and a slug of one to four lowercase words. A ticket that already has a branch keeps it.

Write the draft with [templates/board.md](templates/board.md). Done when every criterion is proven by at least one slice.

## 3. Review and publish

Show the board, the branch, what each slice depends on, and every cost or account the plan introduces. Wait for approval.

Then publish the tasks and the branch, move the ticket from `Not started` to `Planned`, and read it back to compare with the board. After a failed or uncertain write, read before retrying.

Report the next step: `/implement <ticket>`.

## Re-plan

Show the existing tasks with their state, and ask whether to add to them or replace them. Tasks in progress or done are kept, and the branch keeps its name. Before publishing, show which tasks are kept, changed and removed.
