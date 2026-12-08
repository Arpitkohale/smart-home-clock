import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;const file=path==='/'?'index.html':path.slice(1);if(!['index.html','control.html','sw.js','manifest.json','version.json','clock-icon.svg'].includes(file)){res.writeHead(404).end();return}res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':file.endsWith('.json')?'application/json':'image/svg+xml');res.end(await readFile(file))}catch{res.writeHead(404).end()}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true});
try{
for(const timezoneId of ['Europe/London','Asia/Kolkata','Australia/Sydney','America/New_York']){
 const context=await browser.newContext({timezoneId,viewport:{width:1340,height:800}});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForTimeout(1500);
 assert.ok(await page.locator('#time').innerText());
 await page.locator('#gear').click();
 await page.locator('#easy-calm').click();
 assert.equal(await page.locator('#motion').isChecked(),false);
 await page.locator('#easy-auto').click();
 assert.equal(await page.locator('#motion').isChecked(),true);
 await page.locator('#easy-close').click();
 assert.equal(await page.locator('#panel').isVisible(),false);
 assert.deepEqual(errors,[]);
 await context.close();
 console.log('Browser smoke passed:',timezoneId);
}
}finally{await browser.close();server.close()}
