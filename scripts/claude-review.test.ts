import { describe, expect, test } from 'bun:test';

const root = `${import.meta.dir}/..`;

type Step = { name?: string; uses?: string; run?: string; if?: string };
type Job = { if?: string; steps: Step[] };
type Workflow = { jobs: Record<string, Job> };

async function workflow(): Promise<Workflow> {
  const text = await Bun.file(
    `${root}/.github/workflows/claude-review.yml`,
  ).text();
  return Bun.YAML.parse(text) as Workflow;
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
});
