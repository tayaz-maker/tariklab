// Metinde [[...]] ile işaretlenen her argo sözlükte var mı?
global.window = {};
const fs = require('fs');
const AR = require('../src/argo.js'); global.window.ADX_ARGO = AR;
const IC = require('../src/icerik.js');
const keys = new Set(Object.keys(IC.SOZLUK));
const eksik = {};
for (const f of ['engine.js', 'icerik.js', 'argo.js', 'ui.js', 'world.js', 'live.js']) {
  const t = fs.readFileSync(require('path').join(__dirname, '../src', f), 'utf8');
  for (const m of t.matchAll(/\[\[([^\]\(\),]+)\]\]/g)) if (!keys.has(m[1].toLocaleLowerCase('tr'))) eksik[m[1]] = (eksik[m[1]] || 0) + 1;
}
console.log('sözlük', keys.size, 'eksik', Object.keys(eksik).length); console.log(Object.keys(eksik).join(' | '));
