import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { serve } from './serve.mjs';

const local = process.env.TEST_ORIGIN ? undefined : await serve();
const origin = local?.url || new URL(process.env.TEST_ORIGIN).origin;
const failures = [];
const links = new Set();
const pages = new Set(['/','/work/','/resume/','/404.html']);
const anchors = new Set();
const widths = [320,360,390,768,1024,1440];

async function checkSite(engine) {
  const browser = await engine.launch();
  console.log(engine.name(), browser.version());
  const chromiumRun = engine === chromium;
  try {
    const context = await browser.newContext({baseURL:origin,reducedMotion:'reduce'});
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror',e=>failures.push(e.message));
    page.on('console',m=>{if (m.type()==='error') failures.push(m.text())});
    page.on('response',r=>{if(r.status()>=400)failures.push([r.url(),r.status()])});
    await page.goto('/work/');
    const allCount = await page.locator('.work-card').count();
    assert.ok(allCount>=4);
    for (const path of await page.locator('a[href^="/work/"]').evaluateAll(as=>as.map(a=>a.pathname))) pages.add(path);
    for (const path of pages) {
      await page.goto(path);
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('h1').count(),1,path);
      for (const width of widths) {
        await page.setViewportSize({width,height:820});
        const overflow = await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth);
        if (overflow>0) failures.push([path,width,'horizontal overflow',overflow]);
      }
      if (!chromiumRun) continue;
      if (path === '/resume/') {
        const pages = JSON.parse(await readFile('src/data/resume.json','utf8'));
        assert.equal(await page.locator('.cv-sheet').count(),pages.length);
        assert.equal(await page.locator('.cv-sheet a').count(),pages.flatMap(p=>p.links).length);
        await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
        const download = page.waitForEvent('download');
        await page.locator('a[download]').click();
        const file = await download;
        assert.equal(file.suggestedFilename(),'Gaurav_Singh_Resume.pdf');
        assert.ok((await readFile('public/Gaurav_Singh_Resume.pdf')).equals(await readFile(await file.path())));
      }
      const info = await page.evaluate(()=>({
        ids:[...document.querySelectorAll('[id]')].map(e=>location.pathname+'#'+e.id),
        links:[...document.links].map(a=>a.getAttribute('href')),
        scripts:[...document.scripts].filter(s=>s.type!=='application/ld+json').map(s=>s.textContent).join(''),
        canonical:document.querySelector('link[rel=canonical]')?.href,
        robots:document.querySelector('meta[name=robots]')?.content,
        image:document.querySelector('meta[property="og:image"]')?.content
      }));
      for(const id of info.ids) anchors.add(id);
      for(const href of info.links) {
        assert.ok(href && href!=='#');
        if(!href.startsWith('mailto:')) links.add(new URL(href,origin+path).href);
      }
      if (path==='/404.html'||!info.canonical) assert.match(info.robots,/noindex/);
      if (info.canonical) {
        assert.equal(new URL(info.canonical).pathname,path);
        assert.equal(info.image,new URL('/social.png',info.canonical).href);
        if (!local && !info.robots) assert.equal(info.canonical,origin+path);
      }
      console.log(path, gzipSync(info.scripts).length,'gzip bytes inline JS');
      if(!process.env.SKIP_AXE) {
        const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        for(const v of result.violations)failures.push([path,v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]);
      }
    }
    await page.goto('/work/');
    const input=page.getByRole('searchbox');
    const shown=page.locator('.work-card:visible');
    await page.getByRole('button',{name:'Scientific ML'}).click();
    await input.fill('Casanovo');
    assert.equal(await shown.count(),1);
    await input.fill('Kahiye');
    assert.equal(await shown.count(),0);
    await page.getByRole('button',{name:'Reset filters'}).click();
    assert.equal(await shown.count(),allCount);
    await page.setViewportSize({width:390,height:844});
    await page.goto('/');
    assert.ok(await page.locator('.hero-art').isVisible());
    await page.mouse.move(100,200);
    assert.equal(await page.locator('.expression').evaluate(el=>getComputedStyle(el).transform),'none');
    const menu=page.locator('.menu');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip:focus-visible').count(),1);
    await menu.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#navigation a:focus').count(),1);
    await page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'),'false');
    assert.ok(await menu.evaluate(el=>el===document.activeElement));
    await menu.click();
    await page.mouse.click(12,410);
    assert.equal(await menu.getAttribute('aria-expanded'),'false');
    await page.locator('.theme').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto');
    if(chromiumRun) {
      await context.grantPermissions(['clipboard-write','clipboard-read']);
      await page.locator('.copy').click();
      await page.getByText('Email copied').waitFor();
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.locator('.email-row a').innerText());
    }
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
    await page.locator('.copy').click();
    await page.getByText('Clipboard unavailable.',{exact:false}).waitFor();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.locator('.hero-art').scrollIntoViewIfNeeded();
    await page.mouse.move(20,120);
    await page.waitForFunction(()=>document.querySelector('.expression').style.transform.startsWith('translate(-'));
    await page.mouse.move(380,450);
    await page.waitForFunction(()=>/^translate\([1-9]/.test(document.querySelector('.expression').style.transform));
    const disabled=await browser.newPage({javaScriptEnabled:false,baseURL:origin,viewport:{width:320,height:600}});
    await disabled.goto('/work/');
    assert.equal(await disabled.locator('.work-card:visible').count(),allCount);
    assert.ok(await disabled.locator('nav a:visible').count()>=5);
    assert.equal(await disabled.locator('.toolbar:visible').count(),0);
    await disabled.goto('/work/casanovo/');
    assert.ok(await disabled.locator('.prose table').isVisible());
    if(chromiumRun) {
      for(const href of links) {
        const u = new URL(href);
        if(u.origin!==origin)continue;
        if(u.hash) assert.ok(anchors.has(u.pathname+u.hash),href);
        if(!pages.has(u.pathname)) {
          const res=await context.request.get(u.href);
          assert.equal(res.status(),200,href);
          if(u.pathname.endsWith('.pdf'))assert.equal((await res.body()).subarray(0,5).toString(),'%PDF-');
        }
      }
      const missing=await context.request.get('/a-missing-page/');
      assert.equal(missing.status(),404);
      assert.match(await missing.text(),/Page not found/);
    }
  } finally {await browser.close()}
}
try {
  await checkSite(chromium);
  if(!process.env.CHROME_ONLY) await checkSite(firefox);
  assert.deepEqual(failures,[]);
  console.log('Passed',pages.size,'pages at',widths.join(', '));
} finally {local?.stop()}
