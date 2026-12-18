// Checks that follow-up questions fit what the person wrote, and that unmatched worries are said honestly.
// Runs the REAL page in a simulated browser (no AI, like airplane mode). Needs:  npm i jsdom
//   node tests/relevance.js
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.join(__dirname, '..');

async function open() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const dom = new JSDOM(html, {
    url: 'http://localhost:8000/', runScripts: 'outside-only', pretendToBeVisual: true,
    virtualConsole: new VirtualConsole()
  });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.localStorage.setItem('insecure.settings.introSeen', '1');
  w.localStorage.setItem('insecure.profile', JSON.stringify({ age: 17, name: 'Test' }));
  ['data-core.js', 'data-1.js', 'data-2.js', 'matcher.js', 'app.js'].forEach(f => w.eval(fs.readFileSync(path.join(root, f), 'utf8')));
  await new Promise(r => setTimeout(r, 50));
  return w;
}
const tick = ms => new Promise(r => setTimeout(r, ms));

async function ask(w, text) {
  const d = w.document;
  d.getElementById('describe').value = text;
  d.getElementById('describe-continue').click();
  await tick(60);
}
const card = w => (w.document.getElementById('match-root') || {}).textContent || '';
async function tapOption(w, label) {
  const b = [...w.document.querySelectorAll('#match-root .option-stack button')].find(x => x.textContent.trim() === label);
  if (!b) throw new Error('no option "' + label + '" in: ' + card(w));
  b.click(); await tick(40);
}

let pass = 0, fail = 0;
function check(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? '\n       ' + extra : '')); } }

(async () => {
  let w = await open();
  await ask(w, 'itch on my forehead');
  let c = card(w);
  check('forehead itch: no shaving question', !/shave/i.test(c), c);
  check('forehead itch: no dark-spots question', !/dark spots/i.test(c), c);
  check('forehead itch: asks what it looks like and echoes what was written', /What does it look or feel like/.test(c) && /itch on my forehead/.test(c), c);

  w = await open();
  await ask(w, 'itch on my forehead');
  await tapOption(w, 'Just itchy or sore, nothing much to see');
  c = card(w);
  check('forehead itch: next question is about dryness', /tight, rough or flaky/.test(c), c);
  await tapOption(w, 'No');
  c = card(w);
  check('forehead itch: when nothing fits it says so (no wrong card)', /could not match/i.test(c) && !/Most likely|It sounds like/.test(c), c);

  w = await open();
  await ask(w, 'itch on my forehead');
  await tapOption(w, 'Just itchy or sore, nothing much to see');
  await tapOption(w, 'Yes');
  c = card(w);
  check('forehead itch + tight/flaky: reaches Dry or flaky skin', /Dry or flaky skin/.test(c), c);

  w = await open();
  await ask(w, 'big rep bump on my leg');
  c = card(w);
  check('leg bump: asks about shaving, not dark spots', /shaved, waxed or got a haircut/.test(c) && !/dark spots/i.test(c), c);
  await tapOption(w, 'Yes');
  c = card(w);
  check('leg bump + shaved: reaches Razor bumps', /Razor bumps/.test(c), c);

  w = await open();
  await ask(w, 'big rep bump on my leg');
  await tapOption(w, 'No');
  await tapOption(w, 'No');
  c = card(w);
  check('leg bump, not shaving, not painful: says it cannot match', /could not match/i.test(c) && !/Most likely|It sounds like/.test(c), c);

  w = await open();
  await ask(w, 'pimples on my back');
  check('back pimples: Back and chest acne straight away', /Back and chest acne/.test(card(w)), card(w));

  w = await open();
  await ask(w, 'pimples on my forehead');
  check('forehead pimples: Acne straight away', /Acne and pimples/.test(card(w)), card(w));

  w = await open();
  await ask(w, 'my nose is too wide');
  check('nose shape: not covered', /Not covered yet/.test(card(w)), card(w));

  w = await open();
  await ask(w, 'help');
  check('vague text: starts with the broad question', /Where is your worry mostly/.test(card(w)), card(w));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
