# Ponte

Página para planear férias, sozinho ou em conjunto: marca os dias num calendário com os feriados portugueses e sugere os melhores dias para aproveitar pontes.

Corre toda no browser, sem backend, dependências ou passo de build.

- **Abrir:** abre `index.html` no browser.
- **Testar:** `node --test testes/*.test.js`

| Ficheiro | O que tem |
| --- | --- |
| `js/motor.js` | Feriados, pausas e cálculo das sugestões. Não toca na página. |
| `js/app.js` | Interface e estado. |
| `css/estilo.css` | Tokens e estilos. As regras estão em [DESIGN.md](DESIGN.md). |

Os planos ficam no `localStorage` do browser. Nada é enviado para fora.
