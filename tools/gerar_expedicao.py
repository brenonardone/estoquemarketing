#!/usr/bin/env python3
"""Gera expedicao/index.html (app só da contagem de Expedição / P.A.).

Copia o bloco da Contagem guiada (Expedição, Perdidos e Marketing com planilha) de
Marketing_GLP.html para dentro de expedicao/modelo.html, para os dois apps usarem o
mesmo código de contagem.
Uso: python3 tools/gerar_expedicao.py
"""
import pathlib

raiz = pathlib.Path(__file__).resolve().parent.parent
app = (raiz / 'Marketing_GLP.html').read_text(encoding='utf-8')
ini, fim = '// ---- Expedição (P.A.)', '// ---- fim do bloco copiado para o app dos conferentes'
assert app.count(ini) == 1 and app.count(fim) == 1, 'marcadores do bloco da Contagem guiada não encontrados'
bloco = app[app.index(ini):app.index(fim)].rstrip() + '\n'
modelo = (raiz / 'expedicao' / 'modelo.html').read_text(encoding='utf-8')
assert modelo.count('/*__EXPEDICAO__*/') == 1
(raiz / 'expedicao' / 'index.html').write_text(modelo.replace('/*__EXPEDICAO__*/', bloco), encoding='utf-8')
print('expedicao/index.html gerado')
