// Every action, from any brain, passes through here before it can touch the world. Returns a clean copy, or null.
// Unknown actions, unknown arguments and out-of-range values never get through; text is cut to length and to plain characters.
export function cleanText(v, max) {
  return String(v ?? '').normalize('NFKD').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}
export function cleanAction(raw, spec, npcs, places, who = 'director') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.do !== 'string') return null;
  if (!Object.prototype.hasOwnProperty.call(spec, raw.do)) return null;
  const S = spec[raw.do];
  if ((who === 'visitor' && S.who !== 'visitor') || (S.who === 'player' && who !== 'player')) return null;   // player: only the player's own wishes
  const out = { do: raw.do };
  for (const k in S.args) {
    const a = S.args[k]; let v = raw[k];
    if (v === undefined || v === null || v === '') { if (a.def === undefined) return null; v = a.def; }
    if (a.enum) { v = String(v).toLowerCase(); if (!a.enum.includes(v)) return null; }
    else if (a.num) { v = Number(v); if (!Number.isFinite(v)) return null; v = Math.min(a.num[1], Math.max(a.num[0], v)); }
    else if (a.bool) v = v === true || v === 'true' || v === 1;
    else if (a.ref) { v = String(v).toLowerCase(); if (!(a.ref === 'npc' ? npcs : places).includes(v)) return null; }
    else if (a.text) { v = cleanText(v, a.text); if (a.upper) v = v.toUpperCase(); if (!v || (a.pattern && !new RegExp(a.pattern).test(v))) return null; }
    out[k] = v;
  }
  return out;
}
