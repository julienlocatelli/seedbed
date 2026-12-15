---
name: deploy
description: Release the merged stories to production, check the result, and roll back if it fails.
disable-model-invocation: true
---

# Deploy

Release what is on the default branch. Read `docs/agents/delivery.md` for the environments, the release check and the rollback, and `docs/agents/issue-tracker.md` for the stories. If one is missing, stop and tell the user to run `/start-project`. If the rollback is `unknown`, stop and ask the user to complete it.

## 1. Prepare

1. Fetch, and find the version online and the commit to release. When the host deploys each merge by itself, that commit may be online already: say so, skip step 2, and go to step 3.
2. List what the release contains: stories, migrations, new variables.
3. Check that the commit's checks passed and that each new variable exists in production. Compare names only.
4. Name each migration that deletes or rewrites data, and whether rollback stays possible after it. Such a migration needs a recent backup and its own approval.

Done when every item is checked, or reported as a blocker. A blocker stops the release.

## 2. Release

Show the list, the target and the rollback, and wait for an explicit yes to this release. An earlier approval does not count. Then run the release as `delivery.md` describes.

## 3. Check

Run `Check a release` from `delivery.md` against production: the version online, then the main journey. Use test data that is recognizable, and avoid steps that reach real people, such as sending an email to a customer.

Show the evidence of each check. A check you could not run is reported as not run.

## 4. Roll back when a check fails

Show the failure and propose the rollback. Once approved, run it and repeat step 3 on the restored version. Then create a ticket with the evidence.

## 5. Report

Give the version, the URL, the stories released and the checks. When `delivery.md` proved wrong or incomplete, propose the correction.
