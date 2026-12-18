import { describe, expect, test } from 'bun:test';

import { NOTION_VERSION } from './notion-setup.ts';
import { moveTicketToDone, type DoneIo } from './notion-done.ts';

const TICKET = '40974e4626fd815e8b9cf76341ca963f';
const TICKET_ID = '40974e46-26fd-815e-8b9c-f76341ca963f';
const BOARD = '40974e46-26fd-8050-acff-000b4e009cd7';

type Call = { method: string; path: string; body?: Record<string, unknown> };

// A fake Notion API: pages live on the board unless listed in `elsewhere`.
function fakeNotion(options: { elsewhere?: string[] } = {}) {
  const calls: Call[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    const path = url.replace('https://api.notion.com/v1', '');
    const method = init.method ?? 'GET';
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    expect((init.headers as Record<string, string>)['Notion-Version']).toBe(
      NOTION_VERSION,
    );
    const id = path.match(/^\/pages\/(.+)$/)?.[1];
    const reply = (status: number, data: unknown) =>
      new Response(JSON.stringify(data), { status });
    if (!id) return reply(404, { message: `unexpected ${method} ${path}` });
    if (method === 'GET') {
      const parent = options.elsewhere?.includes(id) ? 'other-board' : BOARD;
      return reply(200, {
        id,
        parent: { type: 'data_source_id', data_source_id: parent },
      });
    }
    if (method === 'PATCH') return reply(200, { id });
    return reply(404, { message: `unexpected ${method} ${path}` });
  }) as typeof fetch;
  return { calls, fetch: fetcher };
}

function io(overrides: Partial<DoneIo> = {}) {
  const lines: string[] = [];
  const notion = fakeNotion();
  const value: DoneIo = {
    token: 'secret',
    readConfig: () =>
      JSON.stringify({
        project: 'Seedbed',
        parentPage: 'https://www.notion.so/p',
        board: {
          database: 'https://www.notion.so/b',
          dataSource: `collection://${BOARD}`,
        },
        tasks: {
          database: 'https://www.notion.so/t',
          dataSource: 'collection://t',
        },
      }),
    event: {
      pull_request: {
        number: 9,
        merged: true,
        body: `Ticket: https://app.notion.com/p/${TICKET} (SEED-4)\n\n## Summary`,
      },
    },
    log: (line) => lines.push(line),
    fetch: notion.fetch,
    ...overrides,
  };
  return { value, lines, calls: notion.calls };
}

const patches = (calls: Call[]) => calls.filter((c) => c.method === 'PATCH');

const merged = (body: string) => ({
  pull_request: { number: 9, merged: true, body },
});

describe('moveTicketToDone', () => {
  test('moves the ticket linked in the merged pull request to Done', async () => {
    const run = io();

    await moveTicketToDone(run.value);

    expect(patches(run.calls)).toEqual([
      {
        method: 'PATCH',
        path: `/pages/${TICKET_ID}`,
        body: { properties: { Status: { status: { name: 'Done' } } } },
      },
    ]);
    expect(run.lines.at(-1)).toBe(
      `Moved https://www.notion.so/${TICKET} to Done.`,
    );
  });

  test.each([
    `https://www.notion.so/team/Move-a-ticket-${TICKET}?pvs=4`,
    `https://app.notion.com/p/${TICKET_ID}`,
  ])('reads the ticket from %s', async (link) => {
    const run = io({
      event: {
        pull_request: { number: 9, merged: true, body: `Ticket: ${link}` },
      },
    });

    await moveTicketToDone(run.value);

    expect(patches(run.calls).map((c) => c.path)).toEqual([
      `/pages/${TICKET_ID}`,
    ]);
  });

  test('leaves the board alone when the body links no ticket, and says so', async () => {
    const run = io({ event: merged('No ticket for this one.') });

    await moveTicketToDone(run.value);

    expect(run.calls).toEqual([]);
    expect(run.lines).toEqual([
      '::notice::Pull request #9 links no Notion ticket: nothing to move.',
    ]);
  });

  test('leaves a page outside the board alone, and says so', async () => {
    const notion = fakeNotion({ elsewhere: [TICKET_ID] });
    const run = io({ fetch: notion.fetch });

    await moveTicketToDone(run.value);

    expect(patches(notion.calls)).toEqual([]);
    expect(run.lines).toEqual([
      `::notice::https://www.notion.so/${TICKET} is not a ticket of the Seedbed board: nothing moved.`,
    ]);
  });

  test('passes with a notice when the project has no .claude/notion.json', async () => {
    const run = io({ readConfig: () => undefined, token: undefined });

    await moveTicketToDone(run.value);

    expect(run.calls).toEqual([]);
    expect(run.lines).toEqual([
      '::notice::No .claude/notion.json: this project is not tracked in Notion, nothing to move.',
    ]);
  });

  test('fails naming the secret when NOTION_TOKEN is missing', async () => {
    const run = io({ token: undefined });

    await expect(moveTicketToDone(run.value)).rejects.toThrow(
      'The NOTION_TOKEN secret is not set',
    );
    expect(run.calls).toEqual([]);
  });

  test('does nothing for a pull request closed without merging', async () => {
    const run = io({
      event: { pull_request: { number: 9, merged: false, body: '' } },
    });

    await moveTicketToDone(run.value);

    expect(run.calls).toEqual([]);
    expect(run.lines).toEqual([
      '::notice::Pull request #9 was closed without merging: nothing to move.',
    ]);
  });
});
