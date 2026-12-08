// T37.34 (8-dic-2026): the media kit PDF was untagged (Tagged: no) and carried an old text with a long dash.
// Rebuilt from /partners/media-kit with Chromium's tagged PDF (structure tree, document language, outline).
// Usage: NODE_PATH=$(npm root -g) node tools/t37/mediakit_pdf.cjs [base] [out]
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8787', out = process.argv[3] || 'public/top3hotels-media-kit.pdf';
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(base + '/partners/media-kit', { waitUntil: 'load' });
  await pg.emulateMedia({ media: 'print' });
  await pg.addStyleTag({ content: 'header.top,footer,.skip,.t15foot,.sharebar,[data-recent],#t3-consent,.consent,.pill-social,.socialpill{display:none!important}' });
  await pg.pdf({ path: out, format: 'A4', printBackground: true, tagged: true, outline: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  await b.close(); console.log('ok', out);
})();
