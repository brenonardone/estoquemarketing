// Teste de fumaça: abre o app no Chromium, passa por todas as telas e falha se houver erro de JavaScript.
// Uso: node tests/smoke.js [arquivo.html]   (LIBS_DIR=pasta opcional para servir three.js/xlsx sem internet)
const { chromium } = require('playwright');
const path = require('path');

const arquivo = path.resolve(process.argv[2] || 'Marketing_GLP.html');
const telas = ['dashboard', 'estoque', 'enderecos', 'ficha', 'protheus', 'telemetria', 'inventario-cego', 'contagem-guiada', 'mapa-3d'];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  if (process.env.LIBS_DIR) {
    const L = process.env.LIBS_DIR;
    const map = {
      'three.min.js': L + '/three-0.128.0/package/build/three.min.js',
      'OrbitControls.js': L + '/three-0.128.0/package/examples/js/controls/OrbitControls.js',
      'xlsx.full.min.js': L + '/xlsx-0.18.5/package/dist/xlsx.full.min.js',
    };
    await ctx.route(/^https?:/, (r) => {
      const k = Object.keys(map).find((k) => r.request().url().endsWith(k));
      return k ? r.fulfill({ path: map[k], contentType: 'application/javascript' }) : r.fulfill({ status: 200, body: '' });
    });
  }
  const page = await ctx.newPage();
  const erros = [];
  let tela = 'carregamento';
  page.on('pageerror', (e) => erros.push(`[${tela}] ${e.message}`));

  await page.goto('file://' + arquivo, { waitUntil: 'load' });
  await page.waitForTimeout(2000);
  for (const t of telas) {
    tela = t;
    await page.evaluate((t) => { location.hash = t; }, t);
    await page.waitForTimeout(1200);
    const n = (await page.innerText('#view')).trim().length;
    const frame = await page.$('#view iframe');
    console.log(`${t}: ok (${frame ? 'iframe' : n + ' caracteres'})`);
    if (!n && !frame) erros.push(`[${t}] tela vazia`);
  }

  // Contagem guiada: alterna os dois modos
  tela = 'contagem-guiada';
  await page.evaluate(() => { location.hash = 'contagem-guiada'; });
  await page.waitForTimeout(500);
  for (const m of ['#gm_ex', '#gm_mk']) { await page.click(m); await page.waitForTimeout(400); }

  await browser.close();
  if (erros.length) { console.error('\nErros de JavaScript:\n' + erros.join('\n')); process.exit(1); }
  console.log('\nTodas as telas abriram sem erro.');
})().catch((e) => { console.error(e); process.exit(1); });
