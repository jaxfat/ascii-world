// Unpacks a finished page into separate files you can reuse.   node tools/export-assets.mjs v8.html backup-v8
// Everything in this game is text inside one HTML file: this writes out its styles, page, code by section, and character art.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import vm from 'node:vm';
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.log('usage: node tools/export-assets.mjs <page.html> <output folder>'); process.exit(1); }
const html = readFileSync(src, 'utf8'), put = (p, t) => { const f = join(out, p); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, t); };
const css = (html.match(/<style>\n?([\s\S]*?)<\/style>/) || [, ''])[1], a = html.lastIndexOf('<script>') + 8, b = html.lastIndexOf('</script>');
const js = html.slice(a, b), names = [];
put('page/original.html', html); put('page/style.css', css);
put('page/markup.html', html.slice(0, a).replace(css, '') + html.slice(b));
// code: one file per "// ===== heading =====" section. Joined in order they are exactly the original script.
const cut = js.split(/^(?=\/\/ =+ )/m); let joined = '';
cut.forEach((t, i) => { const h = (t.match(/^\/\/ =+ ([^=\n]+)/) || [, 'start'])[1].split(/[:,(]/)[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); const f = `code/${String(i).padStart(2, '0')}-${h}.js`; put(f, t); names.push(f); joined += t; });
if (joined !== js) throw new Error('the sections do not add up to the original');
// character art: every sprite at every size
let sprites = 0; const raw = js.match(/^const RAW=(\[[\s\S]*?^\]);/m), ids = js.match(/^const (PINE=0[\s\S]*?);/m);
if (raw && ids) {
  const art = vm.runInNewContext(raw[1]), name = {}; for (const m of ids[1].matchAll(/(\w+)=(\d+)/g)) name[m[2]] = m[1].toLowerCase();
  let o = 'Every sprite, smallest to largest. sprites.json holds the same art as data.\n'; const J = {};
  art.forEach((sizes, i) => { J[name[i] || i] = sizes; sprites++; o += `\n\n======== ${name[i] || i} ========\n` + sizes.map(l => '\n' + l.join('\n') + '\n').join(''); });
  put('art/sprites.txt', o); put('art/sprites.json', JSON.stringify(J, null, 1));
}
put('README.txt', `Unpacked from ${basename(src)}\n\npage/original.html  the complete site; open it and it runs\npage/style.css      its styles\npage/markup.html    the page without styles or code\ncode/               the code in ${names.length} sections, in order\nart/                ${sprites} character sprites, as text to copy and as data\n\nThere are no picture or sound files: buildings, cars, people and music are all made by the code.\nThe one outside item is the IBM Plex Mono font, loaded from Google Fonts.\n`);
console.log(`${out}: ${names.length} code sections, ${sprites} sprites`);
