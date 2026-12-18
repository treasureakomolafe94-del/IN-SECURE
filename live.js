// Checks your LIVE site's AI function with the test phrases. Run on your computer:
//   node tests/live.js https://in-secure.vercel.app            (main set)
//   SET=holdout2.js node tests/live.js https://in-secure.vercel.app
// It prints, for each phrase, whether Gemini answered, and which concern it picked first.
// A pause between calls keeps you under free-tier rate limits. Only the test phrases are sent.
const base = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(base)) { console.log('Usage: node tests/live.js https://YOUR-SITE.vercel.app'); process.exit(1); }
const cases = require(process.env.SET ? './' + process.env.SET : './phrases.js').filter(c => c.exp === null || c.exp.length >= 0);
const delay = Number(process.env.DELAY_MS || 1200);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ai = 0, fb = 0, top1 = 0, scored = 0, oosOk = 0, oosN = 0; const reasons = {};
  for (const c of cases) {
    let out;
    try {
      const r = await fetch(base + '/api/understand', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: c.t }) });
      out = await r.json();
    } catch (e) { out = { fallback: true, reason: 'request_failed' }; }
    if (out.fallback || out.error) { fb++; reasons[out.reason || out.error] = (reasons[out.reason || out.error] || 0) + 1; console.log('FALLBACK(' + (out.reason || out.error) + ')  ' + c.t); }
    else {
      ai++;
      const first = out.concerns && out.concerns[0] ? out.concerns[0].id : null;
      let mark = '  ';
      if (c.exp && c.exp.length) { scored++; if (c.exp.includes(first)) { top1++; mark = 'ok'; } else mark = 'XX'; }
      else if (c.exp && c.exp.length === 0) { oosN++; if (out.outOfScope) { oosOk++; mark = 'ok'; } else mark = 'XX'; }
      console.log(mark + ' ' + (first || (out.outOfScope ? 'out-of-scope' : 'none')) + '  ' + c.t + (c.exp ? '   want:' + (c.exp.join('/') || 'out-of-scope') : ''));
    }
    await sleep(delay);
  }
  console.log('\nGemini answered: ' + ai + '   fell back: ' + fb + (fb ? '  reasons: ' + JSON.stringify(reasons) : ''));
  if (scored) console.log('AI first pick right: ' + top1 + ' of ' + scored);
  if (oosN) console.log('Out-of-scope recognised: ' + oosOk + ' of ' + oosN);
})();
