---
name: implement
description: Implement a planned ticket one vertical slice at a time, with tests, committing each approved slice. Use when the user runs /implement <ticket>.
argument-hint: <ticket>
---

# Implement

Work through a planned ticket, one slice at a time. The ticket's acceptance criteria and tasks are the scope.

Read `docs/agents/issue-tracker.md` for the tracker operations and `docs/agents/delivery.md` for the commands. If one is missing, stop and tell the user to run `/start-project`.

## 1. Start

1. Read the ticket and its tasks. Without tasks, send the user to `/plan`. Continue only when the ticket is `Planned` or `In progress`.
2. Prepare the branch recorded by `/plan`. When it exists, switch to it and resume. Otherwise fetch, and create it from the up-to-date default branch. Uncommitted changes that are not from this ticket stop the run: ask the user what to do with them.
3. Run the project's checks before changing anything. A check that already fails is reported now, so it is not mistaken for your own regression.
4. Move the ticket to `In progress`.

## 2. Build each slice

Start at the first slice with a task left to do.

1. Do its tasks, following the [tdd](../tdd/SKILL.md) skill. For a Gherkin ticket, write the slice's scenarios first and see them fail.
2. Run every check `docs/agents/delivery.md` lists, then use the slice in the running app as the user would.
3. Show the result, the checks with their outcome, and a summary of the diff. Wait for approval.
4. Mark the tasks done and commit the slice alone: `<type>(<ticket number>): <imperative summary>`, with `feat`, `fix`, `chore`, `docs`, `refactor` or `test` as type.

Commit hooks and checks always run. When one fails or the work is blocked, stop with the slice uncommitted and its tasks open, and report the output and what would unblock it. The next run resumes there.

When the plan does not fit, propose the task to add or remove and wait for approval. A change to the acceptance criteria goes back to `/specification`.

## 3. Prove the criteria

Once every task is done, read the ticket again and find evidence for each criterion: a passing test, a command's output, or an observed run. A Gherkin scenario is proven only by its own passing run.

Show each criterion with its evidence, or `not proven`. Tick the proven ones in the ticket. A criterion not proven stops the run here, unless the user accepts the limitation: name each unproven criterion, and recommend stopping rather than accepting it. An accepted limitation goes to `/pull-request` with the evidence, and makes its pull request a draft.

## 4. Hand over

Run the [pull-request](../pull-request/SKILL.md) skill with the ticket and the evidence. Once the pull request exists, move the ticket to `Review`.
