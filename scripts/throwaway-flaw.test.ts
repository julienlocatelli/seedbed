import { expect, test } from 'bun:test';

import { average } from './throwaway-flaw.ts';

test('average is a function', () => {
  expect(typeof average).toBe('function');
});
