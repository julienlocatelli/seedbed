import { describe, expect, test } from 'bun:test';

const root = `${import.meta.dir}/..`;

type Step = {
  name?: string;
  uses?: string;
  run?: string;
  if?: string;
  with?: Record<string, string>;
};
type Job = { if?: string; steps: Step[] };
type Workflow = {
  on: Record<string, unknown>;
  permissions: Record<string, string>;
  jobs: Record<string, Job>;
};

const path = `${root}/.github/workflows/claude-review.yml`;

async function workflow(): Promise<Workflow> {
  return Bun.YAML.parse(await Bun.file(path).text()) as Workflow;
}

// The job's `if`, split on `&&`: every clause must hold for the review to run.
function condition(parsed: Workflow): string[] {
  return (parsed.jobs['claude-review'].if ?? '')
    .split('&&')
    .map((clause) => clause.trim());
}

describe('claude-review workflow', () => {
  test('its job is not the required checks job', async () => {
    const { jobs } = await workflow();
    expect(Object.keys(jobs)).toEqual(['claude-review']);

    const ruleset = await Bun.file(
      `${root}/.github/checks-ruleset.json`,
    ).json();
    const required = ruleset.rules
      .filter(
        (rule: { type: string }) => rule.type === 'required_status_checks',
      )
      .flatMap(
        (rule: { parameters: { required_status_checks: unknown[] } }) =>
          rule.parameters.required_status_checks,
      );
    expect(required).toEqual([{ context: 'checks' }]);
  });

  test('a missing secret fails, naming it, before the action runs', async () => {
    const { steps } = (await workflow()).jobs['claude-review'];
    const guard = steps.findIndex((step) => step.run?.includes('::error::'));
    const action = steps.findIndex((step) =>
      step.uses?.startsWith('anthropics/claude-code-action@'),
    );
    expect(guard).toBeGreaterThanOrEqual(0);
    expect(steps[guard].run).toContain('CLAUDE_CODE_OAUTH_TOKEN');
    expect(steps[guard].run).toContain('exit 1');
    expect(action).toBeGreaterThan(guard);
  });

  test('a pull request from a fork is skipped and never sees the secret', async () => {
    const parsed = await workflow();
    expect(Object.keys(parsed.on)).toEqual(['pull_request']);
    expect(condition(parsed)).toContain(
      'github.event.pull_request.head.repo.full_name == github.repository',
    );

    const secret = 'secrets.CLAUDE_CODE_OAUTH_TOKEN';
    const { jobs, ...topLevel } = parsed;
    expect(JSON.stringify(topLevel)).not.toContain(secret);
    for (const [name, job] of Object.entries(jobs))
      expect(JSON.stringify(job).includes(secret)).toBe(
        name === 'claude-review',
      );
  });

  test('the review can only comment, with read access to the code', async () => {
    const parsed = await workflow();
    expect(parsed.permissions).toEqual({
      contents: 'read',
      'pull-requests': 'write',
    });
    const action = parsed.jobs['claude-review'].steps.find((step) =>
      step.uses?.startsWith('anthropics/claude-code-action@'),
    );
    const tools = action?.with?.claude_args
      ?.match(/--allowedTools "([^"]+)"/)?.[1]
      .split(',');
    expect(tools).toEqual([
      'mcp__github_inline_comment__create_inline_comment',
      'Bash(gh pr comment:*)',
      'Bash(gh pr diff:*)',
      'Bash(gh pr view:*)',
    ]);
  });

  test('a pull request from Dependabot is skipped', async () => {
    expect(condition(await workflow())).toContain(
      "github.actor != 'dependabot[bot]'",
    );
  });

  test('a draft is skipped until it is marked ready for review', async () => {
    const parsed = await workflow();
    expect(condition(parsed)).toContain('!github.event.pull_request.draft');
    const trigger = parsed.on.pull_request as { types: string[] };
    expect(trigger.types).toContain('ready_for_review');
  });
});
