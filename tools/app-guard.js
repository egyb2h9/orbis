// Put at the start of the website's app.js by tools/build-site.mjs (APP_VER is filled in there).
// For a minute or so after a publish, Cloudflare can hand out the old page with the new app.js, or the other way round, and
// the game then stops while loading. The page names the version it belongs to (app.js?v=...): if that is not this one, wait
// until the website gives a matching pair, then reload. The address, and so a shared link, stays the same.
{
  const mine = 'APP_VER', tag = document.querySelector('script[src*="app.js?v="]'), page = tag && (tag.src.match(/v=(\w+)/) || [])[1];
  const say = (t) => { const p = document.querySelector('#loadmsg'); if (p) p.textContent = t; }, pause = (ms) => new Promise((r) => setTimeout(r, ms));
  // at most 4 reloads in ten minutes, counted for this tab only; if that can't be counted, never reload
  const again = () => { try { const L = JSON.parse(sessionStorage.getItem('orbis.reloads') || '[]').filter((t) => Date.now() - t < 6e5); if (L.length >= 4) return false; sessionStorage.setItem('orbis.reloads', JSON.stringify([...L, Date.now()])); return true; } catch { return false; } };
  if (page && page !== mine && navigator.onLine && again()) {
    say('Orbis has just been updated. One moment…');
    const get = async (u) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { return await (await fetch(u, { cache: 'reload', signal: c.signal })).text(); } finally { clearTimeout(t); } };
    for (let i = 0; i < 40; i++) { // about two minutes
      await pause(i ? 3000 : 1000);
      try { const v = ((await get(location.pathname)).match(/app\.js\?v=(\w+)/) || [])[1]; if (v && (await get('app.js?v=' + v)).includes(`const mine = '${v}'`)) break; } catch {}
    }
    location.reload(); await new Promise(() => {}); // nothing below may start
  }
  // Any other crash of this script while loading (such as old data with a new game): try again too
  addEventListener('error', async (e) => {
    if (!/\/app\.js/.test(e.filename || '') || window.__orbis || !document.querySelector('#loading')) return;
    if (again()) { say('Loading again. One moment…'); await pause(4000); location.reload(); } else say('Orbis could not start. Please reload the page in a few minutes.');
  });
}
