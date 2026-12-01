const {chromium}=require('/tmp/orca-guide-qa/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const ctx=await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const page=await ctx.newPage(), errors=[], results=[];
 page.on('pageerror',e=>errors.push(e.message));
 const ok=(name,pass)=>{results.push({name,pass});if(!pass)throw Error(name);};
 await page.goto('http://127.0.0.1:4173');await page.evaluate(()=>document.fonts.ready);
 ok('37 feature cards',await page.locator('.feature-card').count()===37);
 await page.locator('#copy-brief').click();await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('已複製'));
 ok('Clipboard content',(await page.evaluate(()=>navigator.clipboard.readText())).includes('Worker A / Claude Code'));
 await page.getByRole('tab',{name:/監督協作/}).click();ok('Supervised tab',await page.locator('#mode-panel').textContent().then(t=>t.includes('持續追蹤')));
 await page.locator('#open-search').click();await page.locator('#global-search').fill('worker-release');await page.locator('#search-results').getByText('06 / 每個 worker 都要有下一步').click();ok('Search jumps to lesson',await page.locator('#lesson-content h3').textContent().then(t=>t.startsWith('06')));
 await page.locator('#open-search').click();await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('#search-dialog').open);ok('Escape closes search',true);
 for(const width of [1440,1024,768,390,320]){await page.setViewportSize({width,height:900});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));ok('No overflow '+width,await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));if(width===1440||width===390)await page.screenshot({path:'.worklog/orca-guide/verified-'+width+'.png',animations:'disabled'});}
 await page.setViewportSize({width:390,height:844});await page.locator('#menu-button').click();ok('Mobile menu opens',await page.locator('#menu-button').getAttribute('aria-expanded')==='true');await page.locator('nav a[href="#builder"]').click();ok('Mobile menu closes',await page.locator('#menu-button').getAttribute('aria-expanded')==='false');
 await page.locator('#implementation-agent').selectOption('codex');await page.locator('#workspace-mode').selectOption('isolated');ok('Brief updates',await page.locator('#brief-text').textContent().then(t=>t.includes('Worker A / Codex')&&t.includes('兩個獨立 worktree')));
 await page.locator('#feature-search').fill('zzzzinvalid');ok('No results state',await page.locator('#feature-empty').isVisible());await page.locator('#feature-search').fill('');
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));ok('Print expanded',await page.locator('.feature-card[open]').count()===37&&await page.locator('.lesson-print').count()===9);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));ok('No page errors',errors.length===0);
 fs.writeFileSync('.worklog/orca-guide/browser-checks.json',JSON.stringify({results,errors},null,2));console.log(JSON.stringify(results));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
