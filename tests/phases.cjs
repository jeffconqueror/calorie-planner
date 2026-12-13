const {chromium,expect}=require('@playwright/test');
const {pathToFileURL}=require('node:url');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.route('https://**/*',r=>r.abort());
  await page.clock.setFixedTime(new Date(2026,11,13,12));
  await page.goto(pathToFileURL('index.html').href);
  const backup=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):{
   lang:'zh',mode:'diet',startDate:'2026-08-18',endDate:'2026-12-09',
   log:{started:'2026-08-18',continuedOn:'2026-12-09',entries:{'2026-12-09':72,'2026-12-13':71}},
   workouts:[{id:'test',date:'2026-12-12',name:'Squat',exercises:[{key:'squat',name:'Squat',sets:[{weightKg:100,reps:5,done:true}]}]}]
  };
  await page.click('#backupToggle');await page.locator('#backupFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await expect(page.locator('#journalHistory details')).toHaveCount(backup.workouts.length);
  await page.click('#newPhase');await page.selectOption('#phaseMode','bulk');await page.fill('#phaseTarget','76');
  await page.click('#phaseSubmit');await page.reload();
  await expect(page.locator('#phaseOverview')).toContainText('增肌');
  await expect(page.locator('#phaseHistory details').last()).toContainText('减脂');
  await page.click('#backupToggle');const after=JSON.parse(await page.inputValue('#backupText'));
  expect(after.log.entries).toEqual(backup.log.entries);expect(after.workouts.length).toBe(backup.workouts.length);
  expect(after.phaseHistory[0].endDate).toBe(backup.endDate);
  expect(after.phaseHistory[0].closedOn).toBe('2026-12-12');
  expect(after.log.continuedOn).toBeUndefined();expect(after.kcalOverride).toBeNull();
  await page.setViewportSize({width:390,height:844});await page.click('#appNav [data-app-screen=stats]');
  await expect(page.locator('#phasePanel')).toBeVisible();
  expect(errors).toEqual([]);console.log('Imported backup, archived phase, retained all weigh-ins and workouts, checked mobile history');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
