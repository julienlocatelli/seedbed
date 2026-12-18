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

| Path        | Content                                         |
| ----------- | ----------------------------------------------- |
| `apps/`     | Applications, one bun workspace each            |
| `packages/` | Shared packages, one bun workspace each         |
| `features/` | Gherkin scenarios of the stories                |
| `.claude/`  | Development-flow skills and their configuration |
| `.github/`  | The `checks` workflow and its documentation     |

## Scripts

| Command                | Checks                                                     |
| ---------------------- | ---------------------------------------------------------- |
| `bun run lint`         | ESLint, with the TypeScript rules                          |
| `bun run format`       | Formats the files with Prettier                            |
| `bun run format:check` | Fails when a file is not formatted                         |
| `bun run knip`         | Unused files, exports and dependencies                     |
| `bun run lint:story`   | Markdown files given as arguments, with the stories' rules |
| `bun run test`         | Unit tests (`bun test`)                                    |
| `bun run lint:gherkin` | `.feature` files, with the stories' rules                  |

To lint every Markdown file like the CI does:

```sh
bun run lint:story "**/*.md" "#node_modules" "#.claude/**/templates/**"
```

The skills' templates are left out: their `<placeholder>` lines fail the lint on purpose, so that a story or board drafted from them cannot pass with a placeholder left in.

## Development flow

The skills in `.claude/skills/` take an app from loose tickets to production:

```mermaid
flowchart TD
  SP["/start-project"] --> DI["/discover"]
  SP -.->|writes| AG[/"docs/agents/<br>issue-tracker.md, delivery.md"/]
  DI -.->|writes| BR[/"docs/brief.md"/]
  DI -->|"creates missing tickets"| T0(["Ticket: To define"])
  T0 --> SPEC["/specification"]
  SPEC -.->|"sets"| T1(["Ticket: Specified"])
  SPEC -->|"one or more stories"| S0(["Story: To define"])
  S0 -->|"/plan<br>tasks and branch"| S1(["Story: To do"])
  S1 -->|"/implement<br>slice by slice"| S2(["Story: Doing"])
  S2 -->|"/pull-request"| S3(["Story: Review"])
  S3 -->|"merge, by you"| S4(["Story: Done"])
  S4 -.->|"all its stories done"| T2(["Ticket: Done"])
  S4 --> DEP["/deploy"]
  DEP -->|"release, then check"| PROD[("Production")]
  PROD -.->|"check fails"| RB["Rollback,<br>then a new ticket"]
```

`/specification` starts from `docs/brief.md`, and every skill reads `docs/agents/`. Each skill shows what it will write and waits for your approval first. `docs/agents/issue-tracker.md` maps the states to the tracker's labels or statuses.

| Skill                     | Does                                                                        |
| ------------------------- | --------------------------------------------------------------------------- |
| `/start-project`          | Connects a repository to the flow: an existing app, or a new one put online |
| `/discover`               | Turns the whole backlog into a product brief and an order of work           |
| `/specification <ticket>` | Turns a ticket into user stories                                            |
| `/plan <story>`           | Splits a story into slices and tasks, and names its branch                  |
| `/implement <story>`      | Builds the story slice by slice, with tests                                 |
| `/pull-request <story>`   | Opens the pull request with its evidence                                    |
| `/deploy`                 | Releases, checks production, and rolls back if a check fails                |

They rely on the generic skills `pr`, `tdd`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling` and `writing-for-agents`.

### Use the flow in another repository

The skills name no tracker, stack or host, so they work outside this template. Pull requests are opened on GitHub. From this repository, copy them into the project, then run `/start-project` there:

```sh
mkdir -p <project>/.claude
cp -R .claude/skills <project>/.claude/
```

`/start-project` writes two files that the other skills read:

| File                           | Holds                                                                   |
| ------------------------------ | ----------------------------------------------------------------------- |
| `docs/agents/issue-tracker.md` | Where tickets, stories and tasks live: GitHub Issues, Notion or another |
| `docs/agents/delivery.md`      | The app's commands, environments, release and rollback                  |

To support another tracker, add a file with the same headings to `.claude/skills/start-project/trackers/`.

### Set up Notion

Only for projects tracked in Notion. `bun run setup` asks for the project name and a Notion page, and creates three databases under that page:

| Database | Properties                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| Backlog  | `Name`, `ID` (`BL-<n>`), `Status` (To define, In progress, Done), `Assign`, `Date`                                  |
| Stories  | `Name`, `TASK` (`TASK-<n>`), `Status` (To Define, To Do, Doing, Review, Done 🙌), `Branch`, `Date Created`, `Tasks` |
| Tasks    | `Name`, `#`, `Slice`, `Status` (To Do, Doing, Done), `Story`                                                        |

`Tasks` and `Story` are the two sides of one relation. Each story published by `/specification` gets a Kanban board of its own tasks under `# To Do`. The Notion API cannot create database templates, so `/specification` adds the board instead of a "New Task" template.

The setup reaches Notion through an integration token:

1. In Notion, open **Settings → Connections → Develop or manage integrations**, choose **New integration** and give it the **Read**, **Update** and **Insert content** capabilities.
2. Copy its **Internal Integration Secret**.
3. Open the page that will hold the databases, then **••• → Connections**, and add the integration.
4. Run the setup with the secret, then commit `.claude/notion.json`:

   ```sh
   NOTION_TOKEN=<secret> bun run setup
   ```

Running it again on a configured project changes nothing. Without a token, or without access to the page, it stops and prints these steps. If it fails after creating some databases, it lists them: delete them in Notion before running it again.
