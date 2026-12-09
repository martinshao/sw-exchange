import { getMarketSnapshot } from '@/infrastructure/api/market-repository';
import { MarketDashboard } from '@/features/markets';
export async function HomePage() {
  return <MarketDashboard markets={await getMarketSnapshot()} />;
}
