---
name: specification
description: Rewrite a ticket as a clarified user story with acceptance criteria, split it when it holds several, and publish it to the project's tracker. Use when the user runs /specification, with or without a ticket.
argument-hint: '[ticket]'
---

# Specification

Rewrite one ticket as a user story. A run handles one ticket and starts four agents at most: three analysts and one reviewer. A ticket in `To define` only holds an idea: clarify it with the user, then write the **what** and the **why**. The **how** belongs to `/plan`.

The only writes are the tracker changes below and drafts in your scratchpad; repository files stay unchanged.

Read `docs/agents/issue-tracker.md` first: it says how to do each tracker operation named here. If it is missing, stop and tell the user to run `/start-project`.

## 1. Read

Without an argument, list the tickets and take the `To define` ticket with the lowest number; say which one. When none is in `To define`, say so and stop.

Read the ticket and its comments, `docs/brief.md`, and the other tickets that are not done. A ticket past `To define` was already specified: show it and ask whether to rewrite it. A ticket that is `Planned` or later needs the user's confirmation, and one that is done is left alone.

## 2. Analyse

Run the product, code and risks analysts of [references/analysts.md](references/analysts.md) in parallel, with the ticket, the brief and the other tickets in their prompts. Merge their reports as that file describes, and show the merged findings to the user.

## 3. Clarify

Ask the questions that come from the merged reports, at most four per round, with concrete options and your recommendation first. Ask nothing the reports already answer.

Under `/deliver`, take your recommendation as the answer to each question instead of asking it, and keep the list of questions with the option taken. A question without a clear recommendation is still asked of the user.

Done when each remaining unknown can go to `Open questions` without changing the acceptance criteria.

## 4. Draft

Split so that each ticket is valuable on its own, testable, and small enough for one pull request. Prefer several small tickets. The first one keeps the original ticket; each other one becomes a new ticket.

Fill [templates/user-story.md](templates/user-story.md) for each one, with a short imperative title. Discuss in the user's language; write the tickets in English unless `docs/agents/delivery.md` names another language.

Pick the form of the acceptance criteria:

- **Gherkin** when the behaviour is observable in the app and `docs/agents/delivery.md` has an end-to-end test command. Follow [references/gherkin-guidelines.md](references/gherkin-guidelines.md).
- **Checklist** otherwise: one verifiable outcome per item.

## 5. Lint

Write each ticket to `<slug>.md` in your scratchpad, and its Gherkin alone to `<slug>.feature`. Run from the repository root until both pass:

```sh
npx --yes markdownlint-cli2@0.24.0 --config .claude/skills/specification/lint/.markdownlint-cli2.jsonc <slug>.md
npx --yes gherkin-lint@4.2.4 -c .claude/skills/specification/lint/gherkin-lintrc.json <slug>.feature
```

A leftover `<placeholder>` fails the first one: fill it or remove its line.

## 6. Approve

Under `/deliver`, first list each question of step 3 with the option taken, so the user can change one before approving. Show every ticket in full and wait for approval; after a change, lint and show again.

## 7. Check readiness

Run the reviewer of [references/definition-of-ready.md](references/definition-of-ready.md) once, on the approved drafts. It sees only the drafts and the definition of ready. Show its verdict for each draft.

A draft that fails keeps its text: add each failed point under `## Open questions`, as the question the reviewer wrote, and lint it again. Do not fix it in this run.

## 8. Publish

1. Rewrite the original ticket with the first draft, and move it to `Todo` when it is ready, or leave it in `To define` when it is not.
2. Create each other ticket in `Todo` when it is ready, or in `To define` when it is not, linked to the first one as `Link split tickets` describes.
3. Read each one back.

After a failed or uncertain write, read before retrying, so nothing is created twice.

Report the link and state of each ticket, then the next step: `/plan <ticket>` for a ready ticket, `/specification <ticket>` again for one left in `To define`. End by telling the user to run `/clear` before the next ticket, so that the next run starts from an empty context.
