// Os dados introduzidos não podem sair do browser.
const test = require('node:test'), A = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const ler = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), html = ler('index.html');

test('a página proíbe pedidos, formulários e recursos de fora', () => {
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
  for (const r of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "script-src 'self'"]) A(csp.includes(r), r);
  A(!/https?:|\*/.test(csp), 'a política não abre exceções a outros sites');
  A(html.indexOf('Content-Security-Policy') < html.indexOf('<script'), 'a política vem antes dos scripts');
});
test('o código não tem formas de enviar dados', () => {
  for (const f of fs.readdirSync(path.join(__dirname, '../js')))
    A.doesNotMatch(ler('js/' + f), /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|document\.cookie|https?:\/\//, f);
});
