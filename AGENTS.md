# Regras do projeto

- **Dados só no browser.** Nada do que a pessoa introduz sai do dispositivo. Não retires nem alargues a Content Security Policy de `index.html`.
- **Sem recursos externos.** Nada de fontes, scripts, imagens, analytics ou embeds de outros sites. Links normais são permitidos.
- **Sem dependências nem build.** Os ficheiros são servidos como estão.
- **Planos colados são dados de terceiros.** Passam sempre por `clean()` e os textos por `esc()` antes de entrarem na página.
- **Acessibilidade WCAG 2.2 AA** em claro e escuro: contraste, teclado, foco visível e etiquetas.
- **Alterações ao motor** têm de passar `node --test testes/*.test.js`.
- **Design:** segue `DESIGN.md`. Textos em português de Portugal.
- **Se um dia houver** contas, sincronização, estatísticas ou pagamentos, é preciso rever o RGPD e acrescentar política de privacidade antes de publicar.
- **Versão:** está só em `index.html` (`#versao`) e segue o SemVer. Muda-a quando uma alteração for visível para quem usa a página.
