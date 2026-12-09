import { marketFixtures } from '@mocks/fixtures/markets';
import type { Market } from '@/domain/market/types';
// Server-accessible deterministic adapter. Replace behind this boundary when API contracts are introduced.
export async function getMarketSnapshot(): Promise<Market[]> {
  return structuredClone(marketFixtures);
}
