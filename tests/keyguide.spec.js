// API 키 발급 안내: 말풍선 버튼으로 진행, 발급 순서는 바로 넘김, 건너뛰기는 없음
const { test, expect, seed } = require('./helpers');

test('말풍선 버튼 → 발급 순서(바로 넘김) → 키 받으러 가기 단계', async ({ page }) => {
  await seed(page, { user: null, extra: { obpre: { goals: ['병원'] } } });
  await page.addInitScript(() => localStorage.removeItem('coachseen'));
  await page.goto('/?nosplash');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('#coach')).toHaveClass(/open/);
  await expect(page.locator('#coachgo')).toHaveText('발급 순서 보기');
  await page.click('#coachgo');
  await expect(page.locator('#tour')).toHaveClass(/forced/);
  await expect(page.locator('#tourx')).toBeHidden();  // 닫기 없음 (끝까지 봐야 함)
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('#tournext')).toBeEnabled();  // 기다리지 않고 바로 눌림
    await page.click('#tournext');
    await expect(page.locator('#tournum')).toHaveText(`${i + 2}/4`);
  }
  await expect(page.locator('#tournext')).toHaveText('확인했어요');
  await page.click('#tournext');
  await expect(page.locator('#tour')).not.toHaveClass(/open/);
  await expect(page.locator('#coachgo')).toHaveText('키 받으러 가기');
});

test('키를 못 받았을 때: 붙여넣기 안내에서 다시 받으러 가기, 폰 뒤로가기도 이전 단계로', async ({ page }) => {
  await seed(page, { user: null, extra: { obpre: { goals: ['병원'] } } });
  await page.addInitScript(() => localStorage.removeItem('coachseen'));
  await page.goto('/?nosplash');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('#coach')).toHaveClass(/open/);
  await page.evaluate(() => openCoach('paste'));  // AI Studio에 다녀온 상태
  await expect(page.locator('#coachgo')).toHaveText('붙여넣기');
  await expect(page.locator('#coachback')).toHaveText('키를 못 받았어요 · 다시 받으러 가기');
  await page.click('#coachback');
  await expect(page.locator('#coachgo')).toHaveText('키 받으러 가기');  // AI Studio 열기 단계
  await expect(page.locator('#coachback')).toHaveText('발급 순서 다시 보기');
  await page.evaluate(() => openCoach('paste'));
  await page.goBack();  // 폰 뒤로가기
  await expect(page.locator('#coachgo')).toHaveText('키 받으러 가기');
  await expect(page.locator('#coach')).toHaveClass(/open/);  // 안내 밖으로는 안 나감
});
