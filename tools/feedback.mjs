// Read the anonymous feedback sent from orbisglobe.com (needs `wrangler login`).
//   node tools/feedback.mjs              new messages
//   node tools/feedback.mjs all          every message
//   node tools/feedback.mjs done 3 4     mark messages 3 and 4 as dealt with
//   node tools/feedback.mjs ignore 5     mark message 5 as ignored (spam, nothing to do)
import { execSync } from 'node:child_process';

const [cmd = 'new', ...rest] = process.argv.slice(2);
const sql = (q) => {
  const out = execSync(`wrangler d1 execute orbis-feedback --remote --json --command "${q}"`, { encoding: 'utf8', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' }, stdio: ['ignore', 'pipe', 'inherit'] });
  return JSON.parse(out.slice(out.indexOf('[')))[0].results;
};

if (cmd === 'done' || cmd === 'ignore') {
  const ids = rest.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (!ids.length) throw new Error('give the message numbers, e.g. node tools/feedback.mjs done 3 4');
  sql(`UPDATE feedback SET status = '${cmd === 'done' ? 'done' : 'ignored'}' WHERE id IN (${ids.join(',')})`);
  console.log(`Marked ${ids.join(', ')} as ${cmd === 'done' ? 'done' : 'ignored'}.`);
} else {
  const rows = sql(`SELECT id, created, kind, status, text, context FROM feedback ${cmd === 'all' ? '' : "WHERE status = 'new'"} ORDER BY id`);
  if (!rows.length) console.log(cmd === 'all' ? 'No feedback yet.' : 'No new feedback.');
  for (const r of rows) {
    const c = JSON.parse(r.context || '{}');
    console.log(`\n#${r.id}  ${r.created} UTC  ${r.kind}${r.status !== 'new' ? `  [${r.status}]` : ''}`);
    const where = [c.mode, c.era && `map ${c.era}`, c.item].filter(Boolean).join(' · ');
    if (where) console.log(`  About: ${where}`);
    if (c.shown) console.log(`  Game said: ${c.shown}`);
    console.log('  ' + r.text.replace(/\n/g, '\n  '));
  }
}
