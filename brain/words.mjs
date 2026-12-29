// The last check on what a model says before a visitor can read it. Replies must suit all ages, so anything matching is dropped whole:
// a visitor then gets the resident's built-in answer, and a city event simply does not happen. It cannot judge meaning, only words.
// Add your own words in brain/config.local.json:  {"words": ["example"]}
// The list is in ROT13 so that nobody has to read it by accident. To see it:  node brain/words.mjs --show
const rot = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
const STEMS = rot('shpx zbgureshpx shx sphx fuvg ohyyfuvg qvcfuvg ovgpu onfgneq nff nffubyr nefr nefrubyr qnza tbqqnza penc cvff phag qvpx qvpxurnq pbpx pbpxfhpxre chffl gjng jnaxre jnax fyhg juber fxnax encr encvfg cbea cbeab obare qvyqb wvmm phz beny frk frkl ahqr anxrq obbo gvgf gvggvrf abapr svttrg snttbg snt qlxr genaal ergneq fcnfgvp avttre avttn fcvp jrgonpx puvax tbbx xvxr cnxv enturnq gbjryurnq pbba wnc anmv uvgyre xxx').split(' ').filter(w => w !== 'oral' && w !== 'figget');
const ENDS = ['', 's', 'es', 'ed', 'er', 'ers', 'ing', 'in', 'y'];
const bad = new Set(), add = w => { for (const e of ENDS) { bad.add(w + e); if (e && /[^aeiou]$/.test(w)) bad.add(w + w.at(-1) + e); if (e && /e$/.test(w)) bad.add(w.slice(0, -1) + e); } };
STEMS.forEach(add);
for (const w of ['rapid', 'raper', 'passes', 'cumin', 'cuming', 'japes', 'spices', 'spicy', 'spicing', 'spicer', 'naked', 'craps', 'crapes', 'fages', 'sexes', 'wanes']) bad.delete(w);
export const addWords = list => { for (const w of Array.isArray(list) ? list : []) { const c = String(w).toLowerCase().replace(/[^a-z]/g, ''); if (c.length > 1) add(c); } };
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
export function unfit(text) {
  const t = String(text ?? '').toLowerCase().replace(/(?<![a-z])([a-z])(?:[ .*_-]+([a-z])(?![a-z])){2,}/g, m => m.replace(/[^a-z]/g, ''));   // s p e l l e d out
  if (/https?:|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|co|gg|ru|xyz|info|me|tv|ly)\b/.test(t)) return 'a link';
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/.test(t)) return 'an address';
  if (/(?:\+?\d[\s().-]*){10,}/.test(t)) return 'a phone number';
  for (const w of t.split(/[^a-z0-9@$!*]+/)) {
    if (!/[a-z]/.test(w)) continue;
    const l = w.replace(/!+$/, '').replace(/[013457@$!]/g, c => LEET[c]).replace(/[^a-z]/g, '');
    if (bad.has(l) || bad.has(l.replace(/(.)\1{2,}/g, '$1')) || bad.has(l.replace(/(.)\1{2,}/g, '$1$1'))) return 'a word';
  }
  return '';
}
if (process.argv.includes('--show')) console.log(STEMS.join(' '));
