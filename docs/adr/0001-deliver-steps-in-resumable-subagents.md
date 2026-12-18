# /deliver runs each step in a subagent that hands its questions back

`/deliver` must run each step skill in its own context, yet every step asks the user questions and approvals. A subagent cannot ask the user itself: Claude Code removes `AskUserQuestion` from subagents. So `/deliver` runs each step as a foreground subagent that receives only the ticket reference. When the step needs the user, the subagent ends its turn with the question or the draft to approve. `/deliver` asks the user in the main conversation and resumes the same subagent with `SendMessage`, which keeps the step's own context. The main conversation sees only the steps' questions and reports, never their reading of the code.

A spike on 2026-12-18 checked it: a resumed subagent still knew the question it had asked before pausing. Subagents can start subagents of their own, up to three layers below the main conversation. So `/specification` keeps its analyst and reviewer agents when it runs under `/deliver`.

## Considered options

- **A skill with `context: fork`:** runs in a subagent too, with the same limit on questions, and in the background by default.
- **The steps in the main conversation:** the contexts would pile up, which SEED-13 rules out.
- **Asking the user to run `/clear` between steps:** the flow would no longer be one command.

The skill was first named `/ship`. It became `/deliver` because Claude Code has a built-in `/ship` skill with the same name, and typing `/ship` could start that one instead.
