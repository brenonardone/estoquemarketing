// Teste do app da Expedição: abre, importa uma planilha fictícia, conta, registra perdido e confere que não há erro de JavaScript.
// Uso: node tests/smoke_expedicao.js [expedicao/index.html]   (LIBS_DIR=pasta opcional para servir o xlsx sem internet)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');

const arquivo = path.resolve(process.argv[2] || 'expedicao/index.html');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
  if (process.env.LIBS_DIR) {
    const xl = process.env.LIBS_DIR + '/xlsx-0.18.5/package/dist/xlsx.full.min.js';
    await ctx.route(/^https?:/, (r) => r.request().url().endsWith('xlsx.full.min.js')
      ? r.fulfill({ path: xl, contentType: 'application/javascript' }) : r.fulfill({ status: 200, body: '' }));
  }
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('dialog', (d) => d.accept());
  // Tela de senha: precisa aparecer e esconder o app; depois o teste entra gravando o acesso como o app faz.
  {
    const fs = require('fs');
    const m = /var ACESSO=\{k:'([^']+)',s:'[0-9a-f]+',h:'([0-9a-f]+)'/.exec(fs.readFileSync(arquivo, 'utf8'));
    if (!m) throw new Error('Tela de senha não encontrada no arquivo.');
    await page.goto('file://' + arquivo, { waitUntil: 'load' });
    await page.waitForSelector('#gate input', { timeout: 10000 });
    await page.fill('#gate #glog', 'ninguem');
    await page.fill('#gate #gsen', 'senha-errada');
    await page.click('#gate button');
    await page.waitForFunction(() => /incorret/.test(document.querySelector('#gate .ge').textContent), null, { timeout: 15000 });
    await page.evaluate(([k, h]) => localStorage.setItem(k, h), [m[1], m[2]]);
  }
  await page.goto('file://' + arquivo);
  await page.waitForFunction(() => window.XLSX, null, { timeout: 30000 });

  // planilha fictícia no formato do Relatório de Posições Ocupadas
  const csv = 'Codigo do produto,Descrição,Lote,Posição de baixa,Quantidade,Alocado\n' +
    '10001,PRODUTO TESTE A,L1,A01,120,A0101\n10002,PRODUTO TESTE B,L2,A02,80,A0102\n10003,PRODUTO TESTE C,L3,A03,5,A0201\n';
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'exp-')), 'teste.csv');
  fs.writeFileSync(tmp, csv);
  await page.setInputFiles('#xfile', tmp);
  await page.waitForSelector('#xok');
  if ((await page.innerText('.card1 .end')).trim() !== 'A0101') erros.push('primeiro endereço errado');
  await page.click('#xok');
  await page.waitForTimeout(900);
  await page.click('#xno'); await page.fill('#xq', '3'); await page.click('#xdv');
  await page.waitForTimeout(1300);
  await page.click('.tabs button[data-t="x"]');
  await page.fill('#pa', 'A9999'); await page.click('#padd');
  const abas = (await page.innerText('.tabs')).replace(/\s+/g, ' ');
  console.log(abas);
  if (!/Contados \(2\)/.test(abas) || !/Perdidos \(1\)/.test(abas)) erros.push('contagens não registradas: ' + abas);
  // Modo Marketing: a chave troca para a contagem cega de Marketing (tela de importar) e volta.
  await page.click('#gm_mk');
  await page.waitForTimeout(500);
  if (!/Marketing · contagem cega/.test(await page.innerText('#view')) || !(await page.$('#mfile'))) erros.push('modo Marketing não abriu');
  await page.click('#gm_ex');
  await page.waitForTimeout(500);
  if (!/Perdidos \(1\)/.test(await page.innerText('#view'))) erros.push('não voltou para a Expedição com as contagens');
  await browser.close();
  if (erros.length) { console.error('Erros:\n' + erros.join('\n')); process.exit(1); }
  console.log('App da Expedição ok.');
})().catch((e) => { console.error(e); process.exit(1); });
