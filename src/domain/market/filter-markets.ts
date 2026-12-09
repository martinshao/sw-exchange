import type { Market } from './types';
export function filterMarkets(
  markets: readonly Market[],
  query: string,
): Market[] {
  const value = query.trim().toLocaleLowerCase();
  return markets.filter(({ symbol, name, pair }) =>
    [symbol, name, pair].some((text) =>
      text.toLocaleLowerCase().includes(value),
    ),
  );
}
