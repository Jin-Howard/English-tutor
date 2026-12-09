// 홈: 시작, 오늘의 목표 3상태, 오늘의 수업, 자유 대화(통화·채팅), 이번 주 학습(기록 탭)
const { test, expect, seed, fakeLive, open } = require('./helpers');

const todaySec = sec => `(() => { const d = new Date(); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); localStorage.setItem('talksec', JSON.stringify({ [k]: ${sec} })); })()`;

test('앱이 켜지고 오늘의 목표, 오늘의 수업, 자유 대화가 보임', async ({ page }) => {
  await seed(page);
  await open(page);
  await expect(page.locator('#t-main')).toHaveText('오늘의 목표 통화 10분');
  await expect(page.locator('#ls-title')).toHaveText('병원 가기');  // 레벨 2, 목표 병원 → 병원 유닛부터
  await expect(page.locator('#ls-go')).toHaveText('시작하기');
  await expect(page.locator('#m-call')).toContainText('통화');
  await expect(page.locator('#m-chat')).toContainText('채팅');
  await expect(page.locator('#m-rev')).toBeHidden();  // 복습할 게 없으면 숨김
  await expect(page.locator('#menu #w-dots')).toHaveCount(0);  // 이번 주 학습은 기록 탭으로
});

test('오늘의 수업: 시작하기는 유닛 화면, 하던 유닛이 있으면 이어서', async ({ page }) => {
  await seed(page, { extra: { course: { u: { cafe: { used: [0], turns: 2, role: false, quiz: null, tries: 0, done: false } } } } });
  await open(page);
  await expect(page.locator('#ls-title')).toHaveText('카페 주문');  // 목표(병원)보다 하던 유닛 먼저
  await expect(page.locator('#ls-go')).toHaveText('이어서 하기');
  await page.click('#ls-go');
  await expect(page.locator('#unit')).toBeVisible();
  await expect(page.locator('#ubody')).toContainText('카페 주문');
});

test('레벨 코스를 다 하면 레벨 확인으로 안내', async ({ page }) => {
  await seed(page);
  await page.addInitScript(() => { if (localStorage.getItem('__c')) return; localStorage.setItem('__c', '1');
    const u = {}; ['intro', 'cafe', 'route', 'clinic', 'shop', 'school2', 'church2', 'exam2'].forEach(id => { u[id] = { used: [], turns: 0, role: true, quiz: 1, tries: 1, done: true }; });
    localStorage.setItem('course', JSON.stringify({ u })); });
  await open(page);
  await expect(page.locator('#ls-title')).toHaveText('레벨 2 코스를 다 했어요');
  await expect(page.locator('#ls-go')).toHaveText('레벨 확인하기');
});

for (const [sec, main, sub] of [[240, '오늘 4분 통화했어요', '목표까지 6분 남았어요'], [660, '오늘 목표 달성!', '11분 말했어요']]) {
  test(`오늘의 목표: ${sec}초 통화`, async ({ page }) => {
    await seed(page);
    await page.addInitScript(todaySec(sec));
    await open(page);
    await expect(page.locator('#t-main')).toHaveText(main);
    await expect(page.locator('#t-sub')).toContainText(sub);
  });
}

test('가운데 탭 버튼은 통화를 연다', async ({ page }) => {
  await seed(page);
  await fakeLive(page);
  await open(page);
  await page.click('#fab');
  await expect(page.locator('#call')).toHaveClass(/\bon\b/);
  await expect(page.locator('#cl-state')).not.toHaveText('');
});

test('채팅하기는 채팅 화면을 연다', async ({ page }) => {
  await seed(page);
  await open(page);
  await page.click('#m-chat');
  await expect(page.locator('#inp')).toBeVisible();
  await expect(page.locator('#barcall')).toBeVisible();
});

test('이번 주 학습은 기록 탭에: 오늘 동그라미가 다른 날과 같은 줄', async ({ page }) => {
  await seed(page);
  await open(page);
  await page.click('#tabs .tab[data-s=hist]');
  await expect(page.locator('#w-empty')).toBeVisible();  // 이번 주 기록이 없으면 안내
  const tops = await page.evaluate(() => [...document.querySelectorAll('#w-dots .dy i')].map(i => Math.round(i.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('자유 대화: 통화, 채팅 버튼이 한 줄에 나란히', async ({ page }) => {
  await seed(page);
  await open(page);
  const [call, chat] = await Promise.all(['#m-call', '#m-chat'].map(x => page.locator(x).boundingBox()));
  expect(Math.round(call.y)).toBe(Math.round(chat.y));
  expect(call.x).toBeLessThan(chat.x);
});
