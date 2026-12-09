import { test, expect } from '@playwright/test';
test('dashboard boots, filters assets and switches chart', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveURL(/zh-CN/);
  await expect(
    page.getByRole('heading', { name: '发现市场的每一次变化' }),
  ).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(6);
  await page.getByRole('textbox', { name: '搜索币种' }).fill('ethereum');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByRole('button', { name: '查看 ETH 行情' }).click();
  await expect(page.getByLabel('走势图币种')).toHaveValue('ETH');
  await page.getByRole('button', { name: '1周', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '1周', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('textbox', { name: '搜索币种' }).fill('no-such-coin');
  await expect(page.getByText('没有找到“no-such-coin”')).toBeVisible();
  await page
    .getByRole('button', { name: '清空搜索', exact: true })
    .last()
    .click();
  await expect(page.locator('tbody tr')).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
  await page.goto('/zh-CN');
  await page.screenshot({
    path: testInfo.outputPath('dashboard.png'),
    fullPage: false,
    scale: 'css',
  });
});
test('module routes and APIs are reachable', async ({ page, request }) => {
  for (const [route, title] of [
    ['trade', '现货交易'],
    ['assets', '资产总览'],
    ['kyc', '身份认证'],
    ['account', '个人中心'],
    ['login', '登录'],
  ]) {
    await page.goto(`/zh-CN/${route}`);
    await expect(
      page.getByRole('heading', { name: title, exact: true }),
    ).toBeVisible();
  }
  const health = await request.get('/api/health');
  expect(health.ok()).toBe(true);
  expect(await health.json()).toMatchObject({
    status: 'ok',
    dataSource: 'mock',
  });
  const markets = await request.get('/api/markets');
  expect((await markets.json()).data).toHaveLength(6);
  expect((await request.get('/en/markets')).status()).toBe(404);
});
