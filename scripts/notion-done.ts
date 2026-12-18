// Moves the Notion ticket linked in a merged pull request to Done.
// Run by .github/workflows/ticket-done.yml through scripts/ticket-done.ts.

import { NOTION_VERSION } from './notion-setup.ts';

const API = 'https://api.notion.com/v1';

type PullRequestEvent = {
  pull_request?: { number?: number; merged?: boolean; body?: string | null };
};

export type DoneIo = {
  token: string | undefined;
  readConfig: () => string | undefined;
  event: PullRequestEvent;
  log: (line: string) => void;
  fetch: typeof fetch;
};

export class DoneError extends Error {}

type Json = Record<string, unknown>;

export async function moveTicketToDone(io: DoneIo): Promise<void> {
  const pullRequest = io.event.pull_request ?? {};
  const name = `Pull request #${pullRequest.number ?? '?'}`;
  if (!pullRequest.merged) {
    io.log(`::notice::${name} was closed without merging: nothing to move.`);
    return;
  }
  const board = readBoard(io.readConfig());
  if (!board) {
    io.log(
      '::notice::No .claude/notion.json: this project is not tracked in Notion, nothing to move.',
    );
    return;
  }
  if (!io.token)
    throw new DoneError(
      'The NOTION_TOKEN secret is not set. Add it in the repository: Settings → Secrets and variables → Actions, with a Notion integration that can update the board.',
    );
  const ticket = findTicket(pullRequest.body ?? '');
  if (!ticket) {
    io.log(`::notice::${name} links no Notion ticket: nothing to move.`);
    return;
  }
  const link = `https://www.notion.so/${ticket.replaceAll('-', '')}`;

  const notion = async (method: string, path: string, body?: Json) => {
    const response = await io.fetch(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${io.token}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await response.json().catch(() => ({}))) as Json;
    if (!response.ok)
      throw new DoneError(
        `Notion API ${method} ${path} failed (${response.status}): ${String(data.message ?? 'no message')}`,
      );
    return data;
  };

  const page = await notion('GET', `/pages/${ticket}`);
  const parent = page.parent as { data_source_id?: string } | undefined;
  if (normalize(parent?.data_source_id) !== board.id) {
    io.log(
      `::notice::${link} is not a ticket of the ${board.project} board: nothing moved.`,
    );
    return;
  }
  await notion('PATCH', `/pages/${ticket}`, {
    properties: { Status: { status: { name: 'Done' } } },
  });
  io.log(`Moved ${link} to Done.`);
}

function readBoard(
  raw: string | undefined,
): { project: string; id: string } | undefined {
  if (raw === undefined) return undefined;
  let config: { project?: string; board?: { dataSource?: string } };
  try {
    config = JSON.parse(raw);
  } catch {
    throw new DoneError('.claude/notion.json is not valid JSON.');
  }
  const id = normalize(config.board?.dataSource);
  if (!id)
    throw new DoneError(
      '.claude/notion.json has no board.dataSource: run bun run setup, or fix the file.',
    );
  return { project: config.project ?? 'project', id };
}

// Data source IDs come as collection://<uuid> in the config and as a bare UUID from the API.
function normalize(id: string | undefined): string {
  return (id ?? '')
    .replace('collection://', '')
    .replaceAll('-', '')
    .toLowerCase();
}

// The first Notion page link in the body: notion.so or app.notion.com, with or without dashes.
function findTicket(body: string): string | undefined {
  const match = body.match(
    /https:\/\/(?:[\w-]+\.)?notion\.(?:so|com)\/\S*?([0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12})(?![0-9a-f])/i,
  );
  if (!match) return undefined;
  const id = match[1]!.replaceAll('-', '').toLowerCase();
  return `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`;
}
