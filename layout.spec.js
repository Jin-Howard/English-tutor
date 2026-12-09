// 화면 크기: 작은 폰, 글씨를 키운 폰(화면 확대)에서도 가로로 넘치지 않고 로고와 메뉴 이름이 한 줄
const { test, expect, seed, open } = require('./helpers');

for (const [w, h] of [[360, 780], [280, 600]]) {  // 280 = 360폭 폰에서 글씨 130%로 화면이 확대된 경우
  test.describe(`폭 ${w}px`, () => {
    test.use({ viewport: { width: w, height: h } });
    for (const scr of ['menu', 'setup', 'vocab', 'hist']) {
      test(`${scr}: 가로 넘침 없음`, async ({ page }) => {
        await seed(page);
        await open(page);
        if (scr !== 'menu') await page.click(`#tabs .tab[data-s=${scr}]`);
        await page.waitForTimeout(300);
        const r = await page.evaluate(s => {
          const hd = document.querySelector(`#${s} .hd .brand`);
          const rows = [...document.querySelectorAll(`#${s} .slist .sl`)].filter(e => e.offsetParent);
          return {
            over: document.documentElement.scrollWidth - innerWidth,
            brand: hd ? Math.round(hd.getBoundingClientRect().height) : 0,
            tall: rows.filter(e => e.getBoundingClientRect().height > 44).map(e => e.textContent.trim()),
          };
        }, scr);
        expect(r.over).toBeLessThanOrEqual(0);
        expect(r.brand).toBeLessThan(40);  // 로고 한 줄
        expect(r.tall).toEqual([]);  // 설정 항목 이름 한 줄
      });
    }
  });
}
