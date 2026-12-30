# Ponte

> In beta. The current version is in the page footer.

A page for planning vacation days, alone or together. Mark days on a calendar that knows the Portuguese public holidays, and get suggestions for the best days to take around them. The name is Portuguese for "bridge", as in taking the day between a holiday and a weekend.

**Use it:** https://joaooliveira97.github.io/ponte/ (in Portuguese and English)

It runs entirely in the browser, with no backend, dependencies or build step.

- **Open:** open `index.html` in a browser.
- **Test:** `node --test tests/*.test.js`

| File | What it holds |
| --- | --- |
| `js/engine.js` | Holidays, breaks and suggestions. Never touches the page. |
| `js/app.js` | Interface and state. |
| `js/i18n.js` | Every text on the page. To add a language, copy one block and translate it. |
| `css/style.css` | Tokens and styles. The rules are in [DESIGN.md](DESIGN.md). |
| `tests/` | Engine, privacy and translation tests. |

## Privacy

What you enter stays in your browser (`localStorage`). The site doesn't receive, store or share it, and uses no accounts, cookies or analytics. You can delete everything from the page's menu.

The page itself enforces this: the Content Security Policy in `index.html` blocks network requests made by the code, form submissions and resources from other sites. The tests fail if that protection is removed.

GitHub Pages, which hosts the page, logs visitors' IP addresses [for security purposes](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

## Publishing

Every push to `main` runs the tests and, if they pass, publishes the page to GitHub Pages. Pull requests only run the tests.

## Made with AI

The code, design and text of this project were made with AI (Claude, by Anthropic), from the author's ideas and decisions. Suggestions and holidays are only a guide: always confirm dates with your employer.

## License

[MIT](LICENSE)
