// Runs before every Cloudflare deploy (see cloudflare/wrangler.jsonc). If anything here fails, nothing goes live.
import { mkdirSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL('../' + p, import.meta.url));
const r = spawnSync(process.execPath, [at('tools/test.mjs')], { stdio: 'inherit' });
if (r.status !== 0) { console.error('Tests failed: not deploying.'); process.exit(1); }
mkdirSync(at('cloudflare/public'), { recursive: true });
copyFileSync(at('index.html'), at('cloudflare/public/index.html'));
