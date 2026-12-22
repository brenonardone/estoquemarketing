#!/usr/bin/env python3
"""Embute tesseract/modelo.html (código do Tesseract 3D, sem dados) em Marketing_GLP.html.

O modelo fica em base64 na linha `var TESS="...";`. A aba Tesseract troca os marcadores
/*__TESS_D__*/, /*__TESS_FI__*/, /*__TESS_CAT__*/ e /*__TESS_CIMG__*/ pelos dados
carregados no aparelho (armazenagem_.xlsx, catálogo e fotos).
Uso: python3 tools/gerar_tesseract.py
"""
import base64, pathlib, re

raiz = pathlib.Path(__file__).resolve().parent.parent
modelo = (raiz / 'tesseract' / 'modelo.html').read_text(encoding='utf-8')
for m in ('/*__TESS_D__*/null', '/*__TESS_FI__*/{}', '/*__TESS_CAT__*/{}', '/*__TESS_CIMG__*/{}'):
    assert modelo.count(m) == 1, 'marcador ausente no modelo: ' + m
p = raiz / 'Marketing_GLP.html'
app = p.read_text(encoding='utf-8')
linha = re.compile(r'^var TESS="[A-Za-z0-9+/=]*";$', re.M)
assert len(linha.findall(app)) == 1, 'linha var TESS não encontrada'
b64 = base64.b64encode(modelo.encode('utf-8')).decode('ascii')
p.write_text(linha.sub(lambda _: 'var TESS="' + b64 + '";', app), encoding='utf-8')
print('Tesseract embutido em Marketing_GLP.html')
