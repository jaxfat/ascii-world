// What the city remembers between runs: recent events and a short diary for each resident. brain/data/memory.json
// Nothing a visitor types is ever stored here; a visitor's own history stays in their browser.
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
export class Memory {
  constructor(file) {
    this.file = file; this.d = { events: [], diary: {} }; this.last = {};
    if (file) try { const j = JSON.parse(readFileSync(file, 'utf8')); if (Array.isArray(j.events) && j.diary && typeof j.diary === 'object') this.d = { events: j.events.slice(-30), diary: j.diary }; } catch (e) {}
  }
  save() { if (!this.file) return; try { mkdirSync(dirname(this.file), { recursive: true }); writeFileSync(this.file + '.tmp', JSON.stringify(this.d, null, 1)); renameSync(this.file + '.tmp', this.file); } catch (e) { console.warn('memory not saved:', e.message); } }
  event(text) { this.d.events.push({ t: Date.now(), text }); this.d.events = this.d.events.slice(-30); this.save(); }
  recent(n = 6) { return this.d.events.filter(e => Date.now() - e.t < 3600e3).slice(-n).map(e => e.text); }
  write(npc, text) { if (!text) return; (this.d.diary[npc] ||= []).push(text); this.d.diary[npc] = this.d.diary[npc].slice(-6); this.save(); }
  diary(npc) { return (this.d.diary[npc] || []).slice(-3); }
  cool(key, ms, now) { if (now - (this.last[key] || 0) < ms) return false; this.last[key] = now; return true; }
}
