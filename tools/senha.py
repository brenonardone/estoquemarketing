#!/usr/bin/env python3
"""Troca a senha de entrada do app completo ou do app da Expedição.

A tela de senha roda só no navegador (o site é estático): ela afasta quem recebe o link
por engano, mas não é uma proteção forte. Use uma senha que não seja usada em mais nada.
Uso:
  python3 tools/senha.py app "nova senha"
  python3 tools/senha.py expedicao "nova senha"
  python3 tools/senha.py app            (gera uma senha aleatória e mostra na tela)
Depois rode python3 tools/gerar_expedicao.py e faça commit.
"""
import hashlib, pathlib, re, secrets, sys

raiz = pathlib.Path(__file__).resolve().parent.parent
ALVO = {'app': raiz / 'Marketing_GLP.html', 'expedicao': raiz / 'expedicao' / 'modelo.html'}
IT = 200000

def aleatoria():
    abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return '-'.join(''.join(secrets.choice(abc) for _ in range(4)) for _ in range(3))

def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ALVO:
        sys.exit(__doc__)
    senha = (sys.argv[2] if len(sys.argv) > 2 else aleatoria()).strip().upper()  # a tela ignora maiúsculas/minúsculas
    sal = secrets.token_hex(12)
    h = hashlib.pbkdf2_hmac('sha256', senha.encode(), sal.encode(), IT).hex()
    p = ALVO[sys.argv[1]]
    s = p.read_text(encoding='utf-8')
    linha = re.compile(r"(var ACESSO=\{k:'[^']*',)s:'[0-9a-f]*',h:'[0-9a-f]*',it:\d+")
    assert len(linha.findall(s)) == 1, 'linha var ACESSO não encontrada em ' + p.name
    s = linha.sub(lambda m: m.group(1) + "s:'%s',h:'%s',it:%d" % (sal, h, IT), s)
    p.write_text(s, encoding='utf-8')
    print('Senha de', sys.argv[1], 'atualizada.' + ('' if len(sys.argv) > 2 else ' Nova senha: ' + senha))

main()
