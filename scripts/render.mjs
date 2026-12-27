import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const {url,stop} = await serve();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  await page.goto(url+'/resume/');
  await page.emulateMedia({media:'print'});
  await page.evaluate(()=>document.fonts.ready);
  const file = await page.locator('[download]').getAttribute('href');
  await page.pdf({path:'public'+file,preferCSSPageSize:true,printBackground:true,tagged:true});

  await page.emulateMedia({media:'screen'});
  await page.goto(url+'/');
  await page.addStyleTag({content:`
    body {width:1200px;height:630px}
    header,footer,.skip,.hero-actions,.section,.hero-art figcaption,.summary {display:none}
    .hero {height:630px;padding:0;gap:22px;grid-template-columns:1.3fr 1fr}
    .hero h1 {font-size:88px}
    .hero-text .position {font-size:18px}
    .hero-text .position:before {display:none}
    .intro {font-size:30px}
  `});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'public/social.png'});
} finally {
  await browser.close();
  stop();
}
