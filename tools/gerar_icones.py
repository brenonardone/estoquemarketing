#!/usr/bin/env python3
"""Gera os ícones dos dois apps no padrão do design system (grafite, tinta branca, fio vermelho).

Uso: python3 tools/gerar_icones.py   (precisa de Pillow e da fonte Inter instalada)
Saída: icones/icone-{180,192,512}.png (app completo) e expedicao/icone-{180,192,512}.png (P.A.).
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

raiz = pathlib.Path(__file__).resolve().parent.parent
FONTE = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
FONTE2 = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
GRAFITE, BRANCO, VERMELHO, CINZA = (24, 25, 27), (255, 255, 255), (210, 21, 27), (142, 138, 133)

def icone(lado, sigla, rotulo):
    # Desenha em 1024 e reduz: bordas limpas em todos os tamanhos. Conteúdo dentro da zona segura (80%) do ícone "maskable".
    N = 1024
    im = Image.new('RGB', (N, N), GRAFITE)
    d = ImageDraw.Draw(im)
    f1 = ImageFont.truetype(FONTE, 330 if len(sigla) <= 3 else 290)
    f2 = ImageFont.truetype(FONTE2, 84)
    w = d.textlength(sigla, font=f1)
    x0 = (N - w) / 2
    d.text((x0, 230), sigla, font=f1, fill=BRANCO)
    y = 230 + 360
    d.rectangle([x0 + 6, y, x0 + 6 + 150, y + 22], fill=VERMELHO)
    d.text((x0 + 6, y + 58), rotulo, font=f2, fill=CINZA)
    return im.resize((lado, lado), Image.LANCZOS)

for pasta, sigla, rotulo in (('icones', 'MKT', 'ESTOQUE GLP'), ('expedicao', 'P.A.', 'CONTAGEM')):
    (raiz / pasta).mkdir(exist_ok=True)
    for lado in (180, 192, 512):
        icone(lado, sigla, rotulo).save(raiz / pasta / f'icone-{lado}.png', optimize=True)
print('ícones gerados')
