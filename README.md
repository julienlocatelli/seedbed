# seedbed

A GitHub template repository with a base toolchain: mise, bun workspaces, ESLint, Prettier, knip, Markdown and Gherkin lints, and a required `checks` workflow on pull requests. It holds no application code.

## Start a project

1. On GitHub, open this repository and choose **Use this template → Create a new repository**.
2. Clone the new repository, then install the tools and the dependencies:

   ```sh
   mise install
   bun install
   ```

3. Make the `checks` workflow a required status check on `main`, as described in [.github/README.md](.github/README.md).

## Layout

| Path        | Content                                                                            |
| ----------- | ---------------------------------------------------------------------------------- |
| `apps/`     | Applications, one bun workspace each                                               |
| `packages/` | Shared packages, one bun workspace each                                            |
| `features/` | Gherkin scenarios of the tickets                                                   |
| `.claude/`  | Development-flow skills and their configuration                                    |
| `.github/`  | The `checks`, `Claude review` and `Ticket done` workflows, and their documentation |

## Scripts

| Command                | Checks                                                     |
| ---------------------- | ---------------------------------------------------------- |
| `bun run lint`         | ESLint, with the TypeScript rules                          |
| `bun run format`       | Formats the files with Prettier                            |
| `bun run format:check` | Fails when a file is not formatted                         |
| `bun run knip`         | Unused files, exports and dependencies                     |
| `bun run lint:story`   | Markdown files given as arguments, with the tickets' rules |
| `bun run test`         | Unit tests (`bun test`)                                    |
| `bun run lint:gherkin` | `.feature` files, with the tickets' rules                  |

To lint every Markdown file like the CI does:

```sh
bun run lint:story "**/*.md" "#node_modules" "#.claude/**/templates/**"
```

The skills' templates are left out: their `<placeholder>` lines fail the lint on purpose, so that a ticket or board drafted from them cannot pass with a placeholder left in.

## Development flow

The skills in `.claude/skills/` take an app from loose tickets to production:

```mermaid
flowchart TD
  SP["/start-project"] --> DI["/discover"]
  SP -.->|writes| AG[/"docs/agents/<br>issue-tracker.md, delivery.md"/]
  DI -.->|writes| BR[/"docs/brief.md"/]
  DI -->|"creates missing tickets"| T0(["To define"])
  SH["/deliver"] -.->|"runs each step from<br>the ticket's state"| T0
  T0 -->|"/specification<br>rewrites, may split"| T1(["Todo"])
  T1 -->|"/plan<br>tasks and branch"| T2(["Planned"])
  T2 -->|"/implement<br>slice by slice"| T3(["In progress"])
  T3 -->|"/pull-request"| T4(["Review"])
  T4 -.->|"/pull-request<br>fixes or answers<br>review threads"| T4
  T4 -->|"merge, by you or by<br>auto-merge under /deliver --auto;<br>Ticket done workflow"| T5(["Done"])
  T5 --> DEP["/deploy"]
  DEP -->|"release, then check"| PROD[("Production")]
  PROD -.->|"check fails"| RB["Rollback,<br>then a new ticket"]
```

Each piece of work is one ticket that moves across one board, through the states above. `/specification` starts from `docs/brief.md`, and every skill reads `docs/agents/`. Each skill shows what it will write and waits for your approval first. `docs/agents/issue-tracker.md` maps the states to the tracker's labels or statuses.

| Skill                     | Does                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `/start-project`          | Connects a repository to the flow: an existing app, or a new one put online                                                                    |
| `/discover`               | Turns the whole backlog into a product brief and an order of work                                                                              |
| `/specification [ticket]` | Rewrites a ticket as a user story, checked by analyst and reviewer agents; without a ticket, takes the next one in `To define`                 |
| `/plan <ticket>`          | Splits a ticket into slices and tasks, and names its branch                                                                                    |
| `/implement <ticket>`     | Builds the ticket slice by slice, with tests                                                                                                   |
| `/pull-request <ticket>`  | Opens the pull request with its evidence, then fixes or answers its review threads, with your approval                                         |
| `/deliver <ticket>`       | Runs the steps above in order from the ticket's state, each in its own context, up to the pull request; with `--auto`, turns on its auto-merge |
| `/deploy`                 | Releases, checks production, and rolls back if a check fails                                                                                   |

Once the pull request is open, `/pull-request` reads its unresolved review threads, from people or bots. It lists them, proposes a fix or a reply for each, and after your approval commits and pushes the fixes once the checks pass, then replies to each thread with the commit. It resolves only the threads a bot opened, leaving the others to their author, and stops after three rounds with threads still open. It never merges.

The pull request is opened ready for review, so reviewers and bots can act on it at once. It is a draft only when you accepted a limitation in `/implement`, a criterion left unproven: the limitation heads its body under `## Accepted limitation`, and a later run leaves it a draft. A draft without that heading is marked ready. `/deliver --auto` never accepts a limitation: on an unproven criterion it stops before the pull request and names the criterion.

Without `--auto`, `/deliver` stops at `Review`: the review and the merge are yours. With `--auto`, it ends by turning on auto-merge for the pull request, with a merge commit, and reports what the merge still waits for: the running checks and the unresolved review threads. GitHub then merges the pull request once the `checks` job passes and every review thread is resolved, and the `Ticket done` workflow moves the ticket to `Done`. Auto-merge waits only for what the default branch enforces, so `/deliver --auto` first checks that the repository allows auto-merge and that the branch requires the `checks` status check and resolved review threads, as [.github/README.md](.github/README.md) sets up. When one is missing, it stops at `Review`, names it, and leaves the pull request without auto-merge.

They rely on the generic skills `pr`, `tdd`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling` and `writing-for-agents`.

### Use the flow in another repository

The skills name no tracker, stack or host, so they work outside this template. Pull requests are opened on GitHub. From this repository, copy them into the project, then run `/start-project` there:

```sh
mkdir -p <project>/.claude
cp -R .claude/skills <project>/.claude/
```

`/start-project` writes two files that the other skills read:

| File                           | Holds                                                                |
| ------------------------------ | -------------------------------------------------------------------- |
| `docs/agents/issue-tracker.md` | Where tickets and their tasks live: GitHub Issues, Notion or another |
| `docs/agents/delivery.md`      | The app's commands, environments, release and rollback               |

To support another tracker, add a file with the same headings to `.claude/skills/start-project/trackers/`.

### Set up Notion

Only for projects tracked in Notion. `bun run setup` asks for the project name, the ticket prefix and a Notion page, and creates two databases under that page:

| Database | Properties                                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Board    | `Name`, `TASK` (`<prefix>-<n>`), `Status` (To define, Todo, Planned, In progress, Review, Done), `Branch`, `Assign`, `Tasks` |
| Tasks    | `Name`, `#`, `Slice`, `Status` (To Do, Doing, Done), `Ticket`                                                                |

`Tasks` and `Ticket` are the two sides of one relation. The Notion API cannot set a status's default option, so the setup ends with one step by hand: on the board, click the `Status` property and set `To define` as its default.

The setup reaches Notion through an integration token:

1. In Notion, open **Settings → Connections → Develop or manage integrations**, choose **New integration** and give it the **Read**, **Update** and **Insert content** capabilities.
2. Copy its **Internal Integration Secret**.
3. Open the page that will hold the databases, then **••• → Connections**, and add the integration.
4. Run the setup with the secret, then commit `.claude/notion.json`:

   ```sh
   NOTION_TOKEN=<secret> bun run setup
   ```

Running it again on a configured project changes nothing. A `.claude/notion.json` from the previous model, with backlog, stories and tasks databases, stops the setup with an explanation. Without a token, or without access to the page, it stops and prints these steps. If it fails after creating a database, it lists it: delete it in Notion before running it again.

### Move tickets to Done on merge

The `Ticket done` workflow moves the Notion ticket linked in a merged pull request to `Done`. It reads `.claude/notion.json` and a `NOTION_TOKEN` repository secret:

1. Give the integration access to the board: on the board, **••• → Connections**. It needs the **Read** and **Update content** capabilities.
2. Store its secret in the repository: `gh secret set NOTION_TOKEN`, or **Settings → Secrets and variables → Actions**.

Without `.claude/notion.json`, as in a project tracked in GitHub Issues, the workflow passes with a notice. Without the secret, it fails and names it. It is not a required check, so it never blocks a merge.

### Review pull requests with Claude

The `Claude review` workflow reviews each pull request into `main` from a branch of the repository, when it is opened or pushed to. Claude posts its findings as inline comments, then a short summary comment. It reads a `CLAUDE_CODE_OAUTH_TOKEN` repository secret:

1. Create a token with your Claude subscription: `claude setup-token`.
2. Store it in the repository: `gh secret set CLAUDE_CODE_OAUTH_TOKEN`, or **Settings → Secrets and variables → Actions**.

Each review uses your Claude subscription and sends the pull request's diff to Anthropic. Pull requests from forks are not reviewed, and their runs never receive the secret. Pull requests from Dependabot are not reviewed either, and a draft is reviewed once it is marked ready for review. Without the secret, the workflow fails and names it. It is not a required check, so it never blocks a merge. Its inline comments are review threads, though: the ruleset keeps a pull request from merging until they are resolved, which `/pull-request` does for the threads a bot opened.
