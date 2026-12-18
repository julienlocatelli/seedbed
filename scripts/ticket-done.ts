import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DoneError, moveTicketToDone } from './notion-done.ts';

const configPath = join(import.meta.dir, '..', '.claude', 'notion.json');
const eventPath = process.env.GITHUB_EVENT_PATH;

try {
  await moveTicketToDone({
    token: process.env.NOTION_TOKEN,
    readConfig: () =>
      existsSync(configPath) ? readFileSync(configPath, 'utf8') : undefined,
    event: eventPath ? JSON.parse(readFileSync(eventPath, 'utf8')) : {},
    log: (line) => console.log(line),
    fetch,
  });
} catch (error) {
  if (!(error instanceof DoneError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
