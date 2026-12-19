# Delivery

## App

Seedbed is a GitHub template repository: a base toolchain and the development-flow skills, for developers who start a project from it. It holds no application, so nothing is deployed.

- Stack: TypeScript on Bun workspaces, tools pinned by mise; no app, no database
- Brief: `docs/brief.md`, unknown (not written yet)

## Commands

Run from the repository root. `none` means the project has no such command. When `bun` is not on the `PATH`, prefix each command with `mise exec --`.

| Need                       | Command                                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install                    | `mise install && bun install --frozen-lockfile`                                                                                                                         |
| Start locally              | none                                                                                                                                                                    |
| Build                      | none                                                                                                                                                                    |
| Unit and integration tests | `bun run test`                                                                                                                                                          |
| End-to-end tests           | none                                                                                                                                                                    |
| Lint and format check      | `bun run lint && bun run format:check && bun run knip && bun run lint:gherkin && bun run lint:story "**/*.md" "#node_modules" "#.agents/**" "#.claude/**/templates/**"` |

The `checks` workflow runs the same commands on every pull request into `main`. `.agents/` holds skill copies generated for other agents and ignored by git: leave it out of the Markdown lint locally, as the CI never sees it.

## Environments

| Environment | URL                                          | Deployed by       |
| ----------- | -------------------------------------------- | ----------------- |
| Production  | <https://github.com/julienlocatelli/seedbed> | Merge into `main` |
| Preview     | none                                         | none              |

- Host: GitHub, repository `julienlocatelli/seedbed`, marked as a template
- Variables: `NOTION_TOKEN`, a GitHub repository secret read by the `Ticket done` workflow, and passed in the shell to `bun run setup`

## Check a release

1. The released version is the latest commit on `main`: `git log origin/main -1`.
2. On `main`, run the Install command, then every test and lint command above; all pass.

## Roll back

Revert the merge commit on a branch, `git revert -m 1 <merge commit>`, and merge it through a pull request. Projects already created from the template keep the version they were created from.

<!-- SEED-30 existing-draft probe -->
