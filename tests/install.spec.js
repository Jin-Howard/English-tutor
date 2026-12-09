// 설치 먼저: 폰 브라우저로 처음 열면 설치 화면, API 키 안내는 설치한 앱 안에서
const { test, expect, seed, open } = require('./helpers');

const AND = 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const NEW = { user: null, extra: { obpre: { goals: ['병원'] } } };  // 키 없음, 목표는 고른 상태 (설정 화면에서 시작)

// 크롬이 보내는 설치 신호 흉내
const fakePrompt = page => page.evaluate(() => {
  const e = new Event('beforeinstallprompt');
  e.prompt = () => { window.__prompted = true; };
  e.userChoice = Promise.resolve({ outcome: 'accepted' });
  window.dispatchEvent(e);
});

test.describe('안드로이드', () => {
  test.use({ userAgent: AND });

  test('처음이면 설치 화면, 설치 신호가 오면 버튼 하나로', async ({ page }) => {
    await seed(page, NEW);
    await open(page);
    await expect(page.locator('#igate')).toBeVisible();
    await expect(page.locator('#ig-steps li')).toHaveCount(3);  // 신호 전에는 메뉴 순서 안내
    await expect(page.locator('#ig-go')).toBeHidden();
    await fakePrompt(page);
    await expect(page.locator('#ig-go')).toBeVisible();
    await expect(page.locator('#ig-steps li')).toHaveCount(0);
    await page.click('#ig-go');
    await expect(page.locator('#ig-t')).toHaveText('설치됐어요');
    await expect(page.locator('#ig-web')).toHaveText('이 창에서 계속 쓰기');
    expect(await page.evaluate(() => window.__prompted)).toBe(true);
  });

  test('설치 화면이 있는 동안 키 안내는 멈추고, 웹으로 고르면 이어서 시작', async ({ page }) => {
    await seed(page, NEW);
    await page.addInitScript(() => localStorage.removeItem('coachseen'));
    await page.goto('/?nosplash');
    await page.waitForFunction(() => window.__ready === true);
    await page.waitForTimeout(600);  // 스플래시가 걷히고 코치마크가 뜰 시점
    await expect(page.locator('#coach')).not.toHaveClass(/open/);
    await page.click('#ig-web');
    await expect(page.locator('#igate')).toBeHidden();
    await expect(page.locator('#coach')).toHaveClass(/open/);
    await page.reload();
    await page.waitForFunction(() => window.__ready === true);
    await expect(page.locator('#igate')).toBeHidden();  // 한 번 고르면 다시 안 뜸
  });

  test('키를 이미 넣고 쓰던 사람은 설치 화면 없음', async ({ page }) => {
    await seed(page);
    await open(page);
    await expect(page.locator('#igate')).toBeHidden();
  });
});

test.describe('아이폰', () => {
  test.use({ userAgent: IPH });

  test('공유 → 홈 화면에 추가 순서 안내', async ({ page }) => {
    await seed(page, NEW);
    await open(page);
    await expect(page.locator('#igate')).toBeVisible();
    await expect(page.locator('#ig-t')).toHaveText('홈 화면에 추가해 주세요');
    await expect(page.locator('#ig-steps li')).toHaveCount(3);
    await expect(page.locator('#ig-go')).toBeHidden();
  });
});

test('PC 브라우저는 설치 화면 없음', async ({ page }) => {
  await seed(page, NEW);
  await open(page);
  await expect(page.locator('#igate')).toBeHidden();
});
