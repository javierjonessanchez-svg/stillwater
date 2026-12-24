// node shot.cjs A [scale] : photographs A/index.html, every .phone (390x844) into A/shots/N.png and one sheet A/sheet.png
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const d = path.join(__dirname, process.argv[2]), sc = +process.argv[3] || 1;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 2500, height: 900 }, deviceScaleFactor: sc });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto('file://' + d + '/index.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  fs.mkdirSync(d + '/shots', { recursive: true });
  const L = await p.$$('.phone');
  for (let i = 0; i < L.length; i++) await L[i].screenshot({ path: `${d}/shots/${i + 1}.png` });
  await p.screenshot({ path: d + '/sheet.png', fullPage: true });
  console.log(L.length, 'phones');
  await b.close();
})();
