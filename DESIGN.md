# Design

Base: Apple Human Interface Guidelines, adaptadas à web. O calendário é o conteúdo; tudo o resto recua.

## Regras
- **Letra:** a do sistema (`system-ui`), que nos aparelhos Apple é a San Francisco. Não se incluem a San Francisco nem os SF Symbols no projeto: a licença não permite usá-los na web. Os ícones são SVG próprios.
- **Sem terceiros:** nenhum pedido externo, cookie ou analytics.
- **Cor com significado:** azul para ações, vermelho para feriados e avisos, amarelo só para dias em que todos estão de folga, uma cor por pessoa. Nunca só a cor: há texto, padrão ou etiqueta a dizer o mesmo.
- **Superfícies:** fundo cinzento, cartões brancos sem sombra. Só flutua, translúcido, o que tem conteúdo a passar por baixo (barra superior e barra inferior).
- **Listas agrupadas:** nome à esquerda, valor à direita, linha fina entre elas.
- **Alvos de toque:** 44 px de altura. Os dias têm cerca de 38 px de largura num telemóvel. Campos com 16 px ou mais, para o iPhone não ampliar a página.

## Tokens
Vivem em `css/estilo.css`, em `:root`, com valores para claro e escuro via `light-dark()`.

| Grupo | Tokens |
| --- | --- |
| Superfícies | `--bg` `--card` `--fill` `--raise` `--glass` |
| Texto e linhas | `--ink` `--soft` `--line` |
| Significado | `--tint` `--red` `--good` `--sun` |
| Pessoas | `--p0` a `--p3` |
| Cantos | `--r-s` 8, `--r-m` 12, `--r-l` 18 |
| Movimento | `--ease-out`, `--ease-drawer` |

## Movimento
Segue os critérios do Emil Kowalski: só se anima o que é ocasional e tem um propósito.

| Elemento | Decisão |
| --- | --- |
| Marcar dias, mudar de pessoa ou ferramenta | Sem animação: repete-se dezenas de vezes |
| Premir um botão | `scale(.97)`, 140 ms |
| Menu | Cresce a partir do botão, 160 ms |
| Diálogo | `scale(.96)` e opacidade, 200 ms |
| Sugestões novas | Sobem 8 px, 220 ms, só ao calcular |
| Folha no telemóvel | Sobe em 380 ms, desce em 260 ms, segue o dedo e fecha com um gesto rápido |

Com "reduzir movimento" ativo ficam só as mudanças de opacidade. "Reduzir transparência" e "aumentar contraste" também são respeitados.
