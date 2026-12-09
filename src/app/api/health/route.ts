export function GET() {
  return Response.json({
    status: 'ok',
    service: 'exchange-web',
    version: '0.1.0',
    dataSource: 'mock',
  });
}
