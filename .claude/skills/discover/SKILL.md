---
name: discover
description: Turn a loose backlog into a product brief and an ordered list of tickets.
disable-model-invocation: true
---

# Discover

Read the whole backlog at once and write `docs/brief.md`, the shared view of the app that `/specification` starts from. Tickets may be a bare title: that is expected.

Read `docs/agents/issue-tracker.md` for the tracker. If it is missing, tell the user to run `/start-project`; on an empty repository, continue with the tickets the user gives you.

## 1. Gather

Read every ticket that is not done, with its comments. Read the app's code when there is one: what it already does answers many tickets. Note duplicates, contradictions, tickets already done in the code, and steps the main journey needs that no ticket covers.

Done when each ticket is accounted for: kept, duplicate, already done or unclear.

## 2. Ask

Ask only what the tickets and the code leave open, at most four questions per round, with your recommendation first. Cover the users, the platforms, the main journeys and the constraints: data kept, offline use, languages, budget, legal duties.

Done when the remaining unknowns would not change the order of the tickets.

## 3. Write the brief

Fill [templates/brief.md](templates/brief.md), in the language of the tickets. Each statement comes from a ticket, the code or an answer; mark anything else `assumption`. On a later run, update the brief and show what changed.

Order the tickets so that the first version covers one complete journey. Anything that protects users' work or data comes before comfort.

## 4. Review and publish

Show the brief in full and wait for approval. Then write `docs/brief.md`, and create the missing tickets the user accepted, in `To define`. Leave existing tickets as they are: report duplicates and let the user close them.

Finish with the first ticket to run: `/specification <ticket>`.
