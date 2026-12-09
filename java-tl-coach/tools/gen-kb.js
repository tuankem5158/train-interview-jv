/* Sinh src/main/resources/static/kb.js (kho kiến thức cho "Hỏi Alex") từ spring-cheatsheet.html.
   Chạy lại sau khi sửa cheat sheet:  node tools/gen-kb.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'main', 'resources', 'static');
const html = fs.readFileSync(path.join(dir, 'spring-cheatsheet.html'), 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
const lines = m[1].split('\n'); const cut = lines.findIndex(l => l.startsWith('const esc='));
const ctx = vm.createContext({}); vm.runInContext(lines.slice(0, cut).join('\n') + '\n;this.__D = D;', ctx);
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const out = ctx.__D.map((s, si) => ({
  id: s.id, t: s.t.replace(/^\d+\.\s*/, ''), intro: ((ctx.INTRO || {})[s.id] || {}).v || '',
  items: s.items.map((it, i) => ({
    n: si + '.' + (i + 1), q: it.q, a: it.a, v: it.v || it.vi || '', e: it.e || '', pts: (it.pts || []).map(strip),
    code: it.code ? { l: it.code[0], c: it.code[1] } : null, fu: it.fu || '',
  })),
}));
fs.writeFileSync(path.join(dir, 'kb.js'), '/* Tự sinh bởi tools/gen-kb.js từ spring-cheatsheet.html. Đừng sửa tay. */\nwindow.KB = ' + JSON.stringify(out) + ';\n');
console.log(out.map(s => s.id + ':' + s.t + ' (' + s.items.length + ')').join('\n'));
