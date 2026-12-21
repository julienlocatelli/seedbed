---
name: deliver
description: Take one ticket from its state to an open pull request, running each step skill in its own context, and with --auto turn on its auto-merge.
argument-hint: <ticket> [--auto]
disable-model-invocation: true
---

# Deliver

Drive one ticket through the step skills, each in its own subagent, so that the user only answers their questions and approvals. Every question and approval of a step goes to the user, and nothing is written without their answer, unless the user passed `--auto`: then you answer them, as section 2 says.

Read `docs/agents/issue-tracker.md` for the tracker operations. If it is missing, stop and tell the user to run `/start-project`. [docs/adr/0001-deliver-steps-in-resumable-subagents.md](../../../docs/adr/0001-deliver-steps-in-resumable-subagents.md) says why the steps run this way.

## 1. Pick the step

Read the ticket and map its state to the step:

| State                | Step                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| To define            | `/specification <ticket>`                                                                                                      |
| Todo                 | `/plan <ticket>`                                                                                                               |
| Planned, In progress | `/implement <ticket>`, which hands over to `/pull-request`                                                                     |
| Review               | Report the pull request. With `--auto`, turn on auto-merge as section 4 says; without it, the review and the merge stay manual |
| Done                 | Report the ticket and leave it alone                                                                                           |

## 2. Run the step

Start a `general-purpose` subagent in the foreground with this prompt, and nothing else from this conversation:

```text
Run the <skill> skill on ticket <ticket>, with the Skill tool.
You run under /deliver and cannot ask the user yourself. Whenever the skill asks the user a question or waits for an approval, end your turn with:
NEEDS_USER
<the question or the draft, in full, as the skill would show it>
You will be resumed with the user's answer, word for word.
When the skill finishes or stops, end your turn with:
STEP_DONE or STEP_STOPPED
<what happened, the ticket's state, and the step the skill names next>
```

Each `NEEDS_USER` turn is a relay: show its content to the user unchanged, wait for the answer, and resume the same subagent with `SendMessage`, passing the answer word for word. Approve nothing on the user's behalf.

With `--auto`, answer each `NEEDS_USER` yourself instead: the option the skill recommends for a question, `approved` for a draft, a slice or a pull request. Show the user one line per answer you gave, and keep the pull request's push and opening in that list. A failed check or write still stops the run, as section 3 says.

Under `--auto`, never accept a limitation. When `/implement` names a criterion it cannot prove, answer that the run stops, so no pull request is opened, and report that criterion to the user. Only the user accepts a limitation, in a run without `--auto`.

Done when the subagent ends with `STEP_DONE` or `STEP_STOPPED`.

## 3. Go on or stop

Read the ticket again.

- When `STEP_DONE` came back and the state moved forward, go back to step 1 for the next step.
- When `/specification` split the ticket, go on with the original ticket only, and list the others with their state: each one can be delivered in its own run.
- Otherwise stop: the user declined, a check failed or a write failed. Report the step, the ticket's state, the reason, and the next step. Running `/deliver <ticket>` again resumes from that state.

At `Review` with `--auto`, turn on auto-merge as section 4 says before the report.

At `Review` or `Done`, report the ticket, its pull request and its state. With `--auto`, also list every answer you gave for the user, and say whether auto-merge is on and what the merge still waits for.

## 4. Turn on auto-merge

Only with `--auto`, once the ticket is at `Review`. Run these calls with `gh` from the repository.

1. Read the pull request: `gh pr view <pr> --json number,url,state,isDraft`. When it is a draft or not open, leave it as it is and report why auto-merge stays off.
2. Check the repository settings and the default branch's rules with the calls in [references/auto-merge.md](references/auto-merge.md). When a setting or a rule is missing, stop at `Review`: name each one missing, and leave the pull request open without auto-merge.
3. Turn on auto-merge with the merge-commit method: `gh pr merge <pr> --auto --merge`. Never pass `--admin`: it bypasses the rules the merge must wait for.
4. Read it back: `gh pr view <pr> --json state,autoMergeRequest`. When `state` is `MERGED`, the pull request was merged already: report it and stop. When `autoMergeRequest.mergeMethod` is not `MERGE`, stop and report the output.
5. List what the merge still waits for:
   - the checks not passed yet, with `gh pr view <pr> --json statusCheckRollup --jq '.statusCheckRollup[] | select((.conclusion // .state) as $c | ["SUCCESS", "NEUTRAL", "SKIPPED"] | index($c) | not) | {name: (.name // .context), status, conclusion: (.conclusion // .state)}'`, a running check shown as running;
   - the unresolved review threads, with the query in [../pull-request/references/review-threads.md](../pull-request/references/review-threads.md), each with its author, file and line.

   With neither, say that GitHub merges the pull request once it has checked it.
