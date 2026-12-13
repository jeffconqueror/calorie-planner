const {chromium,expect}=require('@playwright/test');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    page.on('dialog',d=>d.accept());
    await page.clock.setFixedTime(new Date(2026,11,13,12));
    await page.goto(pathToFileURL('index.html').href);
    await page.click('#backupToggle');
    await page.fill('#backupText',JSON.stringify({
      lang:'zh',startDate:'2026-08-18',endDate:'2026-12-09',
      log:{started:'2026-08-18',entries:{'2026-12-08':71.9,'2026-12-09':71.9}}
    }));
    await page.click('#backupLoad');
    const rows=page.locator('#logBody tr');
    await page.click('#continueWeigh');
    const original=await rows.first().textContent();
    async function weigh(date,value){
      const input=page.locator('[data-weigh="'+date+'"]');
      await input.fill(value);
      await input.press('Tab');
    }
    await weigh('2026-12-10','71.9');
    await weigh('2026-12-13','70.8');
    await expect(rows).toHaveCount(2);
    await expect(rows.last().locator('td')).toHaveText([/第 17 周/, '2/7', '71.4', '—', '—']);
    await expect(rows.first()).toHaveText(original);
    const chart=page.locator('#trajSvg');
    await expect(chart.locator('text').last()).toHaveText('71.4');
    await expect(chart.locator('title')).toContainText('12月13日');
    const hit=page.locator('#trajHit');
    await hit.scrollIntoViewIfNeeded();
    const box=await hit.boundingBox();
    await page.mouse.move(box.x+box.width-1,box.y+box.height/2);
    await expect(page.locator('#trajTip')).toContainText('你的周均 71.4');
    await page.reload();
    await expect(rows.last().locator('b')).toHaveText('71.4');
    await weigh('2026-12-13','71.1');
    await expect(rows.last().locator('b')).toHaveText('71.5');
    await page.click('[data-unweigh="2026-12-10"]');
    await expect(rows.last().locator('td')).toHaveText([/第 17 周/,'1/7','71.1','—','—']);
    await page.clock.setFixedTime(new Date(2026,11,17,12));
    await page.reload();
    await weigh('2026-12-17','71.2');
    await expect(rows.last().locator('td')).toHaveText([/第 18 周/,'1/7','71.2','—','—']);
    await expect(chart.locator('text').last()).toHaveText('71.2');
    const points=await chart.locator('polyline').evaluate(el=>Array.from(el.points,p=>p.x));
    expect(points.length).toBe(3);
    expect(points[2]).toBeGreaterThan(points[1]);
    expect(points[1]).toBeGreaterThan(points[0]);
    console.log('Post-plan weigh-ins, edits, deletion, reload and weekly rollover passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
