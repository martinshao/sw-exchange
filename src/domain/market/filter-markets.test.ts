import { describe, expect, it } from 'vitest';
import { filterMarkets } from './filter-markets';
import { marketFixtures } from '@mocks/fixtures/markets';
describe('market search', () => {
  it('matches names, symbols and pairs case-insensitively', () => {
    expect(filterMarkets(marketFixtures, '  bitcoin ')).toHaveLength(1);
    expect(filterMarkets(marketFixtures, 'eth/usdt')[0].symbol).toBe('ETH');
  });
  it('returns all for blank input and none for an unknown asset', () => {
    expect(filterMarkets(marketFixtures, ' ')).toHaveLength(6);
    expect(filterMarkets(marketFixtures, 'unknown')).toEqual([]);
  });
});
