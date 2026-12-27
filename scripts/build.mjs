// practice.flisk.si is now Flisk Learn (learn.flisk.si). This writes one page into _site/ for each old address. The page
// sends the visitor to the same place on Learn, with the steps they finished in the # part, which no server receives.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LEARN = 'https://learn.flisk.si';
const LABS = `01-installed 02-scaffold 03-backend 10-local-model 11-chat-api 12-compare-models 13-tool-loop 14-structured-output
20-embeddings 21-rag 22-rag-evals 23-dataset-baseline 24-fine-tune 30-harness 31-coding-agent-rules 32-mcp-server 33-hardening
34-open-weights 40-evals-judge 41-tracing 42-memory 43-durable 44-fan-out 45-self-improve 50-discovery 51-security
52-gateway-policy 53-deploy 54-capstone`.split(/\s+/);
// Links such as practice.flisk.si/#models pointed at a part of the course.
const PARTS = ['models', 'knowledge', 'harness', 'reliable', 'deliver'];

export const redirects = new Map([
  ['/', `${LEARN}/`],
  ['/catalog/', 'https://github.com/flisk-sh/awesome-flisk-framework'],
  ...LABS.map((id) => [`/labs/${id}/`, `${LEARN}/labs/${id}`]),
]);

// Runs in the visitor's browser. `parts` is empty on every page but the first.
export function target(to, parts, hash, storage) {
  if (parts.includes(hash.slice(1))) to += `courses/${hash.slice(1)}`;
  if (!to.startsWith('https://learn.flisk.si/')) return to;
  const done = [];
  try {
    for (let i = 0; i < storage.length; i += 1) {
      const lab = /^practice:done:(\d\d-[a-z0-9-]+)$/.exec(storage.key(i));
      if (!lab) continue;
      const steps = JSON.parse(storage.getItem(lab[0])).filter((s) => /^[a-z0-9-]+$/.test(s));
      if (steps.length) done.push(`${lab[1]}:${steps.join(',')}`);
    }
  } catch { /* storage is blocked: go without the finished steps */ }
  return done.length ? `${to}#done=${done.join(';')}` : to;
}

export const page = (path, to) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>This page moved to Flisk Learn</title>
<link rel="canonical" href="${to}">
<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">
<style>
body{font:400 18px/1.5 "Flisk Sans",system-ui,sans-serif;letter-spacing:normal;max-width:36em;margin:4em auto;padding:0 16px}
h1{font-weight:450;letter-spacing:-.016em}
.note{margin-top:3em;font-size:14px;color:#555}
</style>
<script>
${target}
let store = { length: 0 };
try { store = localStorage; } catch { /* blocked */ }
location.replace(target(${JSON.stringify(to)}, ${JSON.stringify(path === '/' ? PARTS : [])}, location.hash, store));
</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>
</head>
<body><h1>This page moved</h1><p><a href="${to}">Open it here</a></p><p class="note">The typeface Flisk Sans loads from GitHub (raw.githubusercontent.com, stylesheet from flisk.si), so GitHub receives your IP address.</p></body>
</html>
`;

if (process.argv[1] === import.meta.filename) {
  const at = (p) => fileURLToPath(new URL(`../_site/${p}`, import.meta.url));
  rmSync(at(''), { recursive: true, force: true });
  const files = [...redirects].map(([path, to]) => [`${path.slice(1)}index.html`, page(path, to)]);
  files.push(['404.html', page('/404', `${LEARN}/`)]);
  for (const [name, html] of files) { mkdirSync(dirname(at(name)), { recursive: true }); writeFileSync(at(name), html); }
  cpSync(fileURLToPath(new URL('../CNAME', import.meta.url)), at('CNAME'));
  console.log(`_site: ${files.length} pages`);
}
