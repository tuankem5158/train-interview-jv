// Sinh static/it30-vocab.js từ giao-trinh-1-thang.md (mục 3: các dòng **Dn. Tên** + dòng từ "en — vi; en — vi")
const fs = require('fs'), path = require('path');
const md = fs.readFileSync(path.join(__dirname, '..', '..', 'giao-trinh-1-thang.md'), 'utf8');
const out = [];
for (const m of md.matchAll(/\*\*D(\d+)\. ([^*]+)\*\*\n([^\n]+)/g)) {
  const words = m[3].split('; ').map(s => { const i = s.indexOf(' — '); return [s.slice(0, i).trim(), s.slice(i + 3).trim()]; }).filter(w => w[0] && w[1]);
  out.push([Number(m[1]), m[2].trim(), words]);
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'main', 'resources', 'static', 'it30-vocab.js'),
  '// Tự sinh bởi tools/gen-it30.js từ giao-trinh-1-thang.md. Đừng sửa tay.\nwindow.IT30_V = ' + JSON.stringify(out) + ';\n');
console.log(out.length, out.reduce((n, t) => n + t[2].length, 0));
