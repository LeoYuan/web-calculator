const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.goto('http://localhost:5174/');
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/calc-01-initial.png' });

  await page.getByTestId('btn-1').click();
  await page.getByTestId('btn-2').click();
  await page.getByTestId('btn-+').click();
  await page.getByTestId('btn-3').click();
  await page.getByTestId('btn-4').click();
  await page.getByTestId('btn-equals').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/calc-02-calculation.png' });

  await page.getByTestId('btn-clear').click();
  await page.getByTestId('btn-5').click();
  await page.getByTestId('btn-/').click();
  await page.getByTestId('btn-0').click();
  await page.getByTestId('btn-equals').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/calc-03-error.png' });

  await page.getByTestId('btn-clear').click();
  await page.getByTestId('btn-2').click();
  await page.getByTestId('btn-*').click();
  await page.getByTestId('btn-3').click();
  await page.getByTestId('btn-equals').click();
  await page.getByTestId('btn-4').click();
  await page.getByTestId('btn-+').click();
  await page.getByTestId('btn-5').click();
  await page.getByTestId('btn-equals').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/calc-04-history.png' });

  await page.getByTestId('theme-toggle').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/calc-05-light.png' });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByTestId('theme-toggle').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/calc-06-mobile.png', fullPage: true });

  await page.getByTestId('history-toggle').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/calc-07-mobile-history.png', fullPage: true });

  await browser.close();
  console.log('Screenshots saved');
})();
