# Ponte

> Em beta. A versão atual está no rodapé da página.

Página para planear férias, sozinho ou em conjunto: marca os dias num calendário com os feriados portugueses e sugere os melhores dias para aproveitar pontes.

**Usar:** https://joaooliveira97.github.io/ponte/

Corre toda no browser, sem backend, dependências ou passo de build.

- **Abrir:** abre `index.html` no browser.
- **Testar:** `node --test testes/*.test.js`

| Ficheiro | O que tem |
| --- | --- |
| `js/motor.js` | Feriados, pausas e cálculo das sugestões. Não toca na página. |
| `js/app.js` | Interface e estado. |
| `testes/` | Testes do motor e da privacidade. |
| `css/estilo.css` | Tokens e estilos. As regras estão em [DESIGN.md](DESIGN.md). |

## Privacidade

O que introduzes fica só no teu browser (`localStorage`). O site não recebe, guarda nem partilha esses dados, e não usa contas, cookies ou analytics. Podes apagar tudo no menu da página.

Isto é imposto pela própria página: a Content Security Policy em `index.html` impede qualquer pedido de rede feito pelo código, o envio de formulários e recursos de outros sites. Os testes falham se essa proteção for retirada.

O GitHub Pages, que aloja a página, regista os endereços IP de quem a visita, [por razões de segurança](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

## Publicação

Cada push para `main` corre os testes e, se passarem, publica a página no GitHub Pages. Os pull requests só correm os testes.

## Feito com IA

O código, o design e os textos deste projeto foram feitos com IA (Claude, da Anthropic), a partir das ideias e decisões do autor. As sugestões e os feriados são uma ajuda: confirma sempre as datas com a tua empresa.

## Licença

[MIT](LICENSE)
