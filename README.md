# Estoque Marketing · Marketing GLP

App web de página única para controlar o estoque de materiais de marketing de um centro de distribuição: onde cada item está, quanto há em cada endereço e se o físico bate com o sistema.

> Os dados deste repositório são **fictícios**. Os códigos, quantidades e endereços servem só de exemplo.

## O que o app faz

| Tela | Para que serve |
|---|---|
| **Mapa 3D** | Armazém em 3D (three.js), com estantes, vagas de chão e caixas etiquetadas. Clique numa posição para ver o que tem nela. O botão **Visual Blender** troca para um visual de estúdio (fundo cinza, sombras, estrutura metálica e faixas no chão); a escolha fica salva no aparelho e vale também para o Tesseract. |
| **Dashboard** | KPIs de códigos, unidades, lançamentos e ocupação. Tem mapa de calor por rua, idade do estoque e filtros por rua, marca e categoria. |
| **Estoque** | Saldo por código, com busca e ficha do item (endereços, lotes e medidas). |
| **Endereços** | Visão por posição: o que está em cada endereço e o que está vazio. |
| **Ficha técnica** | Peso e dimensões do produto, com desenho isométrico cotado. |
| **Planilha x Protheus** | Compara o saldo do Protheus (filial 03, armazém 01) com o físico, separado em **Estoque Marketing** (relatório de endereços) e **Estoque Expedição** (armazenagem do WMS), e aponta divergências. |
| **Tesseract** | Armazenagem do WMS em 3D: corredores, níveis e paletes, com produto, lote, validade, FEFO e a foto do catálogo. O botão **Ficha técnica** lista os produtos armazenados com foto, dados do site, estoque por endereço e paletização. |
| **Telemetria** | Apresentação animada em capítulos: produtos, posições, itens fora da área, Protheus, medidas e 3D. |
| **Inventário cego** | O conferente digita a quantidade sem ver o saldo. A linha fica verde se bater e vermelha se não bater, e aí ele faz a 2ª contagem. O resultado sai em Excel. |
| **Contagem guiada** | Mostra um item por vez, em tela cheia, pensada para o celular. Tem dois modos, descritos abaixo. |

### Marketing GLP e Expedição GLP

No topo do menu há uma chave **Marketing GLP | Expedição GLP**. As duas abrem as mesmas telas (3D, Dashboard, Estoque, Endereços, Ficha técnica, Planilha x Protheus, Telemetria, inventários e Uploads), cada uma com a sua base:

- **Marketing GLP:** relatório de endereços (`enderecos_AAAAMMDD.xlsx`), ruas A–F e chão W. O 3D é o armazém de marketing.
- **Expedição GLP:** armazenagem do WMS (`armazenagem_.xlsx`), corredores A–Z com vaga, nível e profundidade. O 3D é o **Tesseract**. Posições inoperantes do WMS não contam na ocupação.

O catálogo, as fotos, as medidas e o saldo do Protheus valem para as duas. Cada contexto guarda os próprios lançamentos e contagens.

### Contagem guiada

- **Marketing:** importa o *relatório de endereços* do estoque de marketing (colunas Endereço, WMS, Código, Descrição e Quantidade). O conferente escolhe a rua (A, B, C, CF, W…) e conta endereço por endereço, em sequência, sem ver o saldo. Se bater, fica verde e já aparece o próximo. Se não bater, ele faz a 2ª contagem. Tem **Anterior**, **Pular**, **Contados**, **Perdidos**, **Atualizar planilha** e Excel. Quando o app é gerado com a base embutida, dá para começar com **Usar a base do app**, sem importar nada.
- **Expedição (P.A.):** importa o *Relatório de Posições Ocupadas* do WMS (ou qualquer planilha com Endereço/Alocado, Código e Quantidade) e segue a rua em sequência, separada em lado ímpar e lado par. Cada endereço mostra produto, lote, posição de baixa e quantidade. O conferente marca **Bate** ou **Divergência** e digita o que encontrou. A lista e as contagens ficam salvas só no aparelho, e o resultado sai em Excel. Com **Atualizar planilha**, um relatório mais novo substitui a lista sem perder o que já foi contado: as contagens continuam quando endereço, código, lote e quantidade são os mesmos; itens novos entram como pendentes. **Nova lista (zera)** começa do zero.
- **Perdidos (Expedição e Marketing):** registra posições que têm material mas não constam na planilha importada (endereço, código, lote, quantidade e observação). Saem numa aba própria do Excel.

### Instalar no celular

O app completo também pode ser instalado: no Chrome do Android, abra **https://brenonardone.github.io/estoquemarketing/**, toque em **⋮** e depois em **Instalar app**. Ele aparece com o ícone **MKT**, abre em tela cheia e abre sem internet com a última versão salva. Quem já tinha um atalho criado por "Adicionar à tela inicial" deve removê-lo e instalar de novo. O `sw.js` da raiz é o service worker desse app; o dos conferentes fica em `expedicao/sw.js`.

### App dos conferentes

Para os conferentes existe um app separado, só com as contagens guiadas: **https://brenonardone.github.io/estoquemarketing/expedicao/**. Uma chave no topo alterna entre **Expedição (P.A.)** e **Marketing** (cega, por rua, com Perdidos). Ele abre direto na contagem, sem as outras telas, e pode ser instalado no celular ("Adicionar à tela inicial"), com ícone próprio e funcionando sem internet depois do primeiro acesso.

**Contagem aleatória:** no seletor de **Rua** das contagens (Marketing e Expedição), a opção **Aleatório · todas as ruas** pergunta quantos itens contar (10, 20, 30, 50, 100, 200 ou todos) e sorteia esses itens entre os pendentes de todas as ruas. **Novo sorteio** escolhe outros.

O código da contagem vem do `Marketing_GLP.html`: depois de mexer nele, rode `python3 tools/gerar_expedicao.py` para atualizar `expedicao/index.html`. O GitHub Actions confere isso.

Também gera a **etiqueta 10x10** de cada lote (prévia, impressão e ZPL para impressora Zebra).

## Padrão de endereços

- **Estantes (ruas A–F):** rua + módulo + nível, por exemplo `A0101`. No padrão WMS fica `A.MK.A.001.1`.
- **Chão (W):** vagas `W01`–`W33`, ou `A.MK.W.001` no WMS.
- **Chão fora (CF):** vagas `CF01`–`CF33`. Ficam fora da área MKT e não contam na ocupação.
- **Porta-palete (R, Y):** aparecem no 3D, mas ficam fora da área MKT.

## Login de entrada

Os dois links abrem numa tela de login e senha: um acesso para o app completo e outro para o app da Expedição. O aparelho fica liberado depois da primeira entrada, até tocar em **Sair**. Para trocar, rode `python3 tools/senha.py app LOGIN "SENHA"` (ou `expedicao`), depois `python3 tools/gerar_expedicao.py`, e faça commit. O login ignora maiúsculas e minúsculas; a senha não.

A tela roda só no navegador, porque o site é estático. Ela afasta quem recebe o link por engano, mas não é uma proteção forte. Os dados não ficam no site: planilhas, fotos e contagens ficam só no aparelho de quem carregou.

## Como funciona

```
planilha de controle (.xlsx)  ─┐
medidas dos itens (.xlsx)      ├─► build_app.py ─► Marketing_GLP.html (arquivo único)
saldo Protheus (.xlsx)         ─┘
```

- Um arquivo HTML só, que abre direto no navegador, sem servidor.
- Os dados ficam embutidos no HTML, e as contagens e o estado ficam no `localStorage`.
- Quando chega uma planilha nova, o app percebe e recarrega a base.

## Como gerar

```bash
pip install openpyxl
python3 build_app.py controle.xlsx app_tpl.html saida_artifact.html saida_local.html \
        medidas_itens.xlsx saldo_protheus.xlsx
```

Abra o `saida_local.html` no navegador.

### Uploads e export

A versão publicada não traz dados. Na aba **Uploads e export**:
- **Relatório de endereços** (`enderecos_AAAAMMDD.xlsx`, com Endereço, Código, Descrição e Quantidade): alimenta o Mapa 3D, o Dashboard, o Estoque, os Endereços, a Telemetria, o Inventário cego e a Contagem guiada. Num relatório mais novo, o item que continua no mesmo endereço mantém a data de entrada. Categoria e marca são deduzidas pela descrição.
- **Medidas dos itens** (Código, Peso em g, Altura, Largura e Comprimento em cm): alimentam a Ficha técnica e o capítulo Medidas da telemetria.
- **Saldo Protheus** (relatório de saldos com as colunas CODIGO, TP, FL, ARMZ e SALDO EM ESTOQUE): alimenta a aba **Planilha x Protheus**. Usa a filial 03, armazém 01; linhas sem código continuam o código de cima. Marketing compara os códigos MK/MR (sem coqueteleiras, MR e galões, que ficam na Expedição) e Expedição compara os produtos do WMS e os P.A. do Protheus.
- **Armazenagem (WMS)** (`armazenagem_.xlsx`, com a aba Capacidade e as abas base glp, base arm40 e base bloqueados): alimenta a aba **Tesseract** (armazém em 3D com ocupação por corredor, paletes, lote, validade e FEFO) e a lista da **Contagem guiada da Expedição** (as contagens já feitas são mantidas quando a planilha é atualizada). O app de Expedição também importa essa planilha direto.
- **Catálogo e fotos**: a planilha do catálogo (SKU, Produto, Variação, Marca, Categoria, Preço, Disponível, Descrição, Ficha técnica, Link e Fotos) e os `.zip` das fotos. A Ficha técnica passa a mostrar a foto do produto e os dados do catálogo. As fotos são lidas no próprio aparelho, reduzidas para 640 px e guardadas no navegador (IndexedDB); só entram as fotos citadas no catálogo. Carregue o catálogo antes das fotos. Com tudo carregado, **Baixar .json** gera um pacote único (catálogo + fotos) que outro aparelho carrega pelo mesmo botão Catálogo, sem precisar dos `.zip`.
- **Exportar**: um Excel com saldo por item, posição por endereço, endereços e movimentações.

As planilhas e as fotos ficam guardadas só no aparelho. Nada disso vai para o repositório.

### Versão sem dados

O `Marketing_GLP.html` deste repositório é o app já gerado e publicado no GitHub Pages (https://brenonardone.github.io/estoquemarketing/), mas com a base **vazia**: nenhum item, saldo, medida ou capítulo da telemetria. Ele abre no navegador e mostra todas as telas e a estrutura do armazém (ruas, vagas de chão e porta-paletes), só que sem estoque. A senha de "Restaurar planilha original" também ficou de fora, então esse botão não funciona nesta versão.

> Recalcule a planilha no Excel ou no LibreOffice antes de gerar, porque o openpyxl não calcula fórmulas.

## Tecnologias

HTML, CSS e JavaScript puros · three.js (3D) · Python + openpyxl (build) · ZPL (etiquetas Zebra)

## Visual

Design system próprio, definido em tokens CSS no início do app (bloco "Design system · Marketing GLP"):

- **Tipografia:** Inter para interface e títulos, JetBrains Mono para códigos, endereços e quantidades.
- **Cores:** fundo neutro quente `#F5F4F2`, tinta `#1B1918`, navegação grafite `#18191B`. O vermelho da marca `#D2151B` aparece só em ação principal, item ativo e alerta. Verde `#1E7A4E` para "bateu", vermelho escuro `#B42318` para divergência.
- **Forma:** painéis com borda fina e raio de 6 a 8 px, sem degradês, sem vidro e sem sombras decorativas. Abas com sublinhado, foco visível em todos os controles.
- O app de Expedição usa os mesmos tokens.
- **Ícones:** os dois apps têm ícone próprio para instalar no celular ("MKT" e "P.A." em branco sobre grafite, com fio vermelho), gerados por `python3 tools/gerar_icones.py`.

## Autor

Breno Nardone, logística e supply chain.
