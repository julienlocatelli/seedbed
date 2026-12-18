# New app

The repository holds no app yet. The goal is an empty app **online**, before any feature: every later ticket then ships on a chain that already works.

## 1. Know what to build

Read `docs/brief.md`. Without it, tell the user to run `/discover` first, or ask for the app's purpose, users, platforms and constraints.

## 2. Choose the stack

Propose two or three stacks that fit the brief and recommend one. For each, give the cost, the hosting, the limits when usage grows and the mobile support. Check versions, prices and limits against the current official documentation, and link it.

The user may impose another stack: state the risks you see, then follow it. Leave out every part the app does not need, such as a database or sign-in.

Record the choice, its reasons and the rejected options in `docs/adr/0001-stack.md`.

## 3. Create the skeleton

Use the stack's official generator. The skeleton holds one page, one passing test, and the checks workflow. List the environment variables in `.env.example`, without secret values.

Done when a fresh clone starts by following the README alone.

## 4. Put it online

List the accounts and secrets the host needs and where to create each one. The user creates them and stores the secrets with the host or in GitHub secrets. State the expected monthly cost, and wait for approval before creating any resource.

Done when the production URL shows the empty app over HTTPS and the hosting configuration is committed.
