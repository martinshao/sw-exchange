import { expect, it } from 'vitest';
import { getMarketSnapshot } from '@/infrastructure/api/market-repository';
it('isolates each snapshot from mutations by other callers', async () => {
  const first = await getMarketSnapshot();
  first[0].price = 0;
  first[0].history[0] = 0;
  const next = await getMarketSnapshot();
  expect(next[0].price).toBe(97284.6);
  expect(next[0].history[0]).toBe(32);
});
