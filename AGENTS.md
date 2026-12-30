# Project rules

- **Data stays in the browser.** Nothing a person enters leaves the device. Don't remove or loosen the Content Security Policy in `index.html`.
- **No external resources.** No fonts, scripts, images, analytics or embeds from other sites. Ordinary links are fine.
- **No dependencies, no build.** Files are served as they are.
- **Pasted plans are untrusted.** They always go through `clean()`, and text goes through `esc()` before it reaches the page.
- **WCAG 2.2 AA** in light and dark: contrast, keyboard, visible focus and labels.
- **Engine changes** must pass `node --test tests/*.test.js`.
- **Language:** code, comments, commits, pull requests and docs in English. Text shown on the page lives only in `js/i18n.js`, in every language, with Portuguese as European Portuguese (pt-PT).
- **Design:** follow `DESIGN.md`.
- **Version:** it lives only in `index.html` (`data-v` on `#version`) and follows SemVer. Change it when a change is visible to people using the page.
- **Branches:** type and what is being done, such as `feat/share-link`. `main` only takes pull requests.
- **No Claude session links** in commits or pull requests.
- **If accounts, sync, analytics or payments are ever added,** review GDPR and add a privacy policy before publishing.
