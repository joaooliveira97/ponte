// What people enter must not leave the browser.
const test = require('node:test'), A = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), html = read('index.html');

test('the page forbids requests, forms and outside resources', () => {
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
  for (const r of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "script-src 'self'"]) A(csp.includes(r), r);
  A(!/https?:|\*/.test(csp), 'the policy makes no exceptions for other sites');
  A(html.indexOf('Content-Security-Policy') < html.indexOf('<script'), 'the policy comes before the scripts');
});
test('the code has no way to send data', () => {
  for (const f of fs.readdirSync(path.join(__dirname, '../js')))
    A.doesNotMatch(read('js/' + f), /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|document\.cookie|https?:\/\//, f);
});
