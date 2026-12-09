import { getMarketSnapshot } from '@/infrastructure/api/market-repository';
export async function GET() {
  return Response.json({ data: await getMarketSnapshot(), source: 'mock' });
}
