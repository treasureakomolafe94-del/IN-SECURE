(function () {
  'use strict';

  /* ---------- Data ---------- */
  var DATA = {
    ...(window.IS_CORE || {}),
    concerns: [
      ...(Array.isArray(window.IS_CONCERNS_1) ? window.IS_CONCERNS_1 : []),
      ...(Array.isArray(window.IS_CONCERNS_2) ? window.IS_CONCERNS_2 : [])
    ]
  };
  window.IS_DATA = DATA;
  if (window.IS_MATCH) window.IS_MATCH.init(DATA);

  function missingFiles() {
    var out = [];
    var c = window.IS_CORE;
    var coreOk = !!c && !!c.config && !!c.config.matching && !!c.config.emergencyNumber &&
      Array.isArray(c.tags) && Array.isArray(c.questions) && !!c.messages;
    if (!coreOk) out.push('data-core.js');
    if (!Array.isArray(window.IS_CONCERNS_1) || !window.IS_CONCERNS_1.length) out.push('data-1.js');
    if (!Array.isArray(window.IS_CONCERNS_2) || !window.IS_CONCERNS_2.length) out.push('data-2.js');
    if (!window.IS_MATCH) out.push('matcher.js');
    return out;
  }

  /* ---------- Storage helpers ---------- */
  var KEY_PREFIX = 'insecure.';
  var KEY_INTRO = 'insecure.settings.introSeen';
  var KEY_PROFILE = 'insecure.profile';
  var KEY_PLAN = 'insecure.plan';

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }
  function lsRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* storage unavailable */ }
  }
  function lsWipeAll() {
    try {
      var ls = window.localStorage;
      var keys = [];
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (k && k.indexOf(KEY_PREFIX) === 0) keys.push(k);
      }
      keys.forEach(function (k) { ls.removeItem(k); });
    } catch (e) { /* storage unavailable */ }
  }

  var profileMem = {}; // in-memory copy, used when localStorage is blocked
  function getProfile() {
    var raw = lsGet(KEY_PROFILE);
    if (!raw) return Object.assign({}, profileMem);
    try {
      var p = JSON.parse(raw);
      return p && typeof p === 'object' ? p : Object.assign({}, profileMem);
    } catch (e) { return Object.assign({}, profileMem); }
  }
  function saveProfile(patch) {
    var p = Object.assign(getProfile(), patch);
    profileMem = Object.assign({}, p);
    lsSet(KEY_PROFILE, JSON.stringify(p));
    return p;
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function hasText(v) { return typeof v === 'string' && v.trim().length > 0; }
  function hasList(v) { return Array.isArray(v) && v.length > 0; }

  /* ---------- Screen manager ---------- */
  var SCREEN_IDS = [
    'screen-intro', 'screen-age', 'screen-name',
    'screen-dashboard', 'screen-result', 'screen-plan', 'screen-end',
    'screen-safety', 'screen-error'
  ];

  function showScreen(id) {
    SCREEN_IDS.forEach(function (sid) {
      var node = document.getElementById(sid);
      if (!node) return;
      if (sid === id) {
        node.hidden = false;
        node.classList.remove('is-entering');
        void node.offsetWidth;
        node.classList.add('is-entering');
      } else {
        node.hidden = true;
        node.classList.remove('is-entering');
      }
    });
    document.body.classList.toggle('no-topbar', id === 'screen-intro' || id === 'screen-error');
    if (id !== 'screen-dashboard') cancelPendingMatch();
    if (id !== 'screen-plan') clearNudge();
    var topBack = document.getElementById('top-back');
    var backScreens = id === 'screen-result' || id === 'screen-plan' || id === 'screen-safety';
    if (topBack) topBack.hidden = !backScreens;
    var sa = document.getElementById('start-again');
    if (sa) sa.hidden = backScreens;
    window.scrollTo(0, 0);
    if (id !== 'screen-intro') {
      var h = document.querySelector('#' + id + ' h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

  // Top-right Back: presses the Back button already on the current screen
  (function () {
    var tb = document.getElementById('top-back');
    if (!tb) return;
    tb.addEventListener('click', function () {
      var found = document.querySelectorAll('section.screen:not([hidden]) .result-actions .btn-secondary, section.screen:not([hidden]) #safety-root > .btn-secondary');
      if (found.length) found[found.length - 1].click();
      else goDashboard();
    });
  })();

  function nextScreenAfterIntro() {
    var p = getProfile();
    if (p.name) return 'screen-dashboard';
    if (p.age) return 'screen-name';
    return 'screen-age';
  }

  function goToStart() {
    var target = nextScreenAfterIntro();
    if (target === 'screen-dashboard') renderDashboard();
    showScreen(target);
  }

  function goDashboard() {
    renderDashboard();
    showScreen('screen-dashboard');
  }

  /* ---------- Error card ---------- */
  function showError(files) {
    var list = document.getElementById('error-files');
    list.textContent = '';
    files.forEach(function (f) { list.appendChild(el('li', '', f)); });
    showScreen('screen-error');
  }

  /* ---------- Screen 0: intro ---------- */
  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function runIntro() {
    var node = document.getElementById('screen-intro');
    var done = false;
    var timer;

    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      lsSet(KEY_INTRO, '1');
      node.removeEventListener('click', finish);
      node.removeEventListener('keydown', onKey);
      if (reducedMotion()) {
        goToStart();
        return;
      }
      node.classList.add('is-leaving');
      setTimeout(function () {
        node.classList.remove('is-leaving');
        goToStart();
      }, 350);
    }
    function onKey(e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') finish();
    }

    showScreen('screen-intro');
    node.addEventListener('click', finish);
    node.addEventListener('keydown', onKey);
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.focus({ preventScroll: true });
    timer = setTimeout(finish, reducedMotion() ? 1400 : 2200);
  }

  /* ---------- Screen 1: age ---------- */
  var selectedAge = null;

  function buildAgeGrid() {
    var grid = document.getElementById('age-grid');
    var confirmBtn = document.getElementById('age-confirm');
    grid.textContent = '';

    function addBtn(value, label, extraClass) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'age-btn' + (extraClass ? ' ' + extraClass : '');
      b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.dataset.value = String(value);
      grid.appendChild(b);
    }

    var min = (DATA.config && DATA.config.ageMin) || 13;
    var max = (DATA.config && DATA.config.ageMax) || 30;
    for (var a = min; a <= max; a++) addBtn(a, String(a));
    addBtn('over30', 'Older than 30', 'wide');

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.age-btn');
      if (!b) return;
      Array.prototype.forEach.call(grid.querySelectorAll('.age-btn'), function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      selectedAge = b.dataset.value === 'over30' ? 'over30' : parseInt(b.dataset.value, 10);
      confirmBtn.disabled = false;
    });

    confirmBtn.addEventListener('click', function () {
      if (selectedAge === null) return;
      var ageNum, band;
      if (selectedAge === 'over30') {
        ageNum = 31;
        band = '18+';
      } else {
        ageNum = selectedAge;
        band = ageNum <= 17 ? '13-17' : '18+';
      }
      saveProfile({ age: ageNum, ageBand: band });
      showScreen('screen-name');
    }, { once: true });
  }

  /* ---------- Screen 2: name ---------- */
  function setupName() {
    var input = document.getElementById('name-input');
    var btn = document.getElementById('name-continue');
    var skip = document.getElementById('name-skip');

    function saveName(name) {
      saveProfile({ name: name });
      renderDashboard();
      showScreen('screen-dashboard');
    }

    btn.addEventListener('click', function () {
      var v = input.value.trim().slice(0, 20);
      saveName(v || 'friend');
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') btn.click();
    });
    skip.addEventListener('click', function (e) {
      e.preventDefault();
      saveName('friend');
    });
  }

  /* ---------- Icons (single line style, chosen from slug) ---------- */
  var ICONS = {
    'acne': '<circle cx="8" cy="9" r="1.6"/><circle cx="15" cy="7" r="1.2"/><circle cx="14" cy="14" r="2"/><circle cx="7" cy="16" r="1.2"/><circle cx="18" cy="17" r="1"/>',
    'belly-fat': '<path d="M8 4c-2 3-2 6 0 8-3 2-3 6-1 8h10c2-2 2-6-1-8 2-2 2-5 0-8"/><circle cx="12" cy="14" r=".6"/>',
    'height': '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M17 8h3M17 12h3M17 16h3"/>',
    'puffy-cheeks': '<circle cx="12" cy="12" r="8"/><circle cx="8.5" cy="13" r="1.6"/><circle cx="15.5" cy="13" r="1.6"/><path d="M10 17c1.2.8 2.8.8 4 0"/>',
    'dark-marks-scars': '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1"/><circle cx="14" cy="9" r=".8"/><path d="M10 15l4 1"/>',
    'oily-skin': '<path d="M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z"/>',
    'dry-skin': '<path d="M5 6l4 3-2 3 4 2-2 4M14 5l-2 4 4 2-2 3 4 3"/>',
    'dark-circles': '<path d="M3 12c3-5 15-5 18 0-3 5-15 5-18 0z"/><circle cx="12" cy="12" r="2.5"/><path d="M7 18c3 1.6 7 1.6 10 0"/>',
    'lips': '<path d="M3 12c3-4 6-4 9-2 3-2 6-2 9 2-3 5-6 6-9 6s-6-1-9-6z"/><path d="M3 12h18"/>',
    'razor-bumps': '<rect x="4" y="5" width="16" height="6" rx="2"/><path d="M8 11v3M12 11v3M16 11v3M12 14v6"/>',
    'back-chest-acne': '<path d="M9 4L3 7l2 4 3-1v10h8V10l3 1 2-4-6-3c-1 2-5 2-6 0z"/>',
    'stretch-marks': '<path d="M4 8c3-2 5 2 8 0s5-2 8 0M4 13c3-2 5 2 8 0s5-2 8 0M4 18c3-2 5 2 8 0s5-2 8 0"/>',
    'dark-underarms-neck': '<path d="M9 3v6c0 2-5 2-6 6M15 3v6c0 2 5 2 6 6"/><path d="M9 9h6"/>',
    'body-odour': '<path d="M8 4c-2 3 2 4 0 7s2 4 0 7M13 4c-2 3 2 4 0 7s2 4 0 7M18 6c-1.5 2 1.5 3 0 5"/>',
    'skin-lightening': '<rect x="6" y="9" width="12" height="11" rx="2"/><rect x="7.5" y="5" width="9" height="4" rx="1"/><path d="M10 14h4"/>',
    'thinning-edges': '<path d="M4 16c0-6 4-10 8-10s8 4 8 10"/><path d="M7 15v3M10 13v5M13 13v5M16 15v3"/>',
    'posture': '<path d="M10 3c4 3 4 6 0 9s-4 6 0 9"/><circle cx="16" cy="5" r="1"/>',
    'too-thin': '<path d="M9 4c0 5 1 8 0 16M15 4c0 5-1 8 0 16"/>',
    'weight-worries': '<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 10a4 4 0 0 1 8 0"/><path d="M12 10l2-2"/>',
    'puberty': '<path d="M12 21V11M12 11c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>'
  };
  var ICON_FALLBACK = '<circle cx="12" cy="12" r="8"/>';

  function iconSvg(slug) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'concern-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICONS[slug] || ICON_FALLBACK; // static strings defined above, no user input
    return svg;
  }

  /* ---------- Screen 3: dashboard ---------- */
  var activeGroup = null;
  var dashScroll = 0;

  function renderDashboard() {
    var p = getProfile();
    document.getElementById('dash-name').textContent = p.name || 'friend';
    var fd = document.getElementById('foot-disclaimer');
    if (fd) fd.textContent = (DATA.meta && hasText(DATA.meta.disclaimer)) ? DATA.meta.disclaimer : '';
    renderToday();
    renderCards();
  }

  function iconBubble(slug, large) {
    var wrap = el('span', 'ci' + (large ? ' lg' : ''));
    wrap.appendChild(iconSvg(slug));
    return wrap;
  }

  function chevron() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'chev');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M9 6l6 6-6 6"/>';
    return svg;
  }

  function renderCards() {
    var grid = document.getElementById('ask-grid');
    grid.textContent = '';
    var n = 0;
    DATA.concerns.forEach(function (c) {
      if (!c || !hasText(c.name)) return;
      if (activeGroup && c.group !== activeGroup) return;
      var b = el('button', 'concern-card');
      b.type = 'button';
      b.dataset.id = String(c.id);
      if (hasText(c.group)) b.dataset.group = c.group;
      b.appendChild(iconBubble(c.slug, false));
      var t = el('span', 'ctext');
      t.appendChild(el('span', 'concern-name', c.name));
      if (hasText(c.group)) t.appendChild(el('span', 'concern-group', c.group));
      b.appendChild(t);
      b.appendChild(chevron());
      grid.appendChild(b);
      n++;
    });
    var count = document.getElementById('topic-count');
    if (count) {
      count.textContent = n + (n === 1 ? ' topic' : ' topics') + (activeGroup ? ' in ' + activeGroup + '. Tap the chip again to clear.' : '');
    }
  }

  /* ---------- Matching engine ---------- */
  var IS_MATCH = window.IS_MATCH;
  var match = IS_MATCH ? IS_MATCH.newState('') : { text: '', tags: {}, asked: [] };

  function normalizeText(s) {
    return String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  function hasPhrase(normText, phrase) {
    var p = normalizeText(phrase);
    if (!p) return false;
    return (' ' + normText + ' ').indexOf(' ' + p + ' ') !== -1;
  }

  // AI reader. Resolves to {tags, concerns, outOfScope, redFlag, distress}, or null (then local matching is used alone).
  function aiTags(text) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    text = String(text).slice(0, 600);
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer;
    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
        resolve(null);
      }, 9500);
    });
    var request = fetch('/api/understand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) return null;
      return r.json();
    }).then(function (d) {
      if (!d) return null;
      if (d.fallback) {
        // Helps you see why in the browser console (F12). It never includes what the person typed.
        if (window.console && console.info) console.info('In Secure: AI not used (' + (d.reason || 'unknown') + '), using built-in matching.');
        return null;
      }
      // An 'unsure' tag counts as half. An 'unsure' concern is only a hint, so it can never decide the answer alone.
      function toMap(list, unsure) {
        var out = {};
        (Array.isArray(list) ? list : []).forEach(function (t) {
          if (!t || typeof t.id !== 'string') return;
          var v = t.certainty === 'clear' ? 1 : unsure;
          out[t.id] = Math.max(out[t.id] || 0, v);
        });
        return out;
      }
      var areas = {};
      (Array.isArray(d.areas) ? d.areas : []).forEach(function (a) { if (typeof a === 'string') areas[a] = 1; });
      return {
        tags: toMap(d.tags, 0.5),
        concerns: toMap(d.concerns, 0.25),
        areas: areas,
        outOfScope: d.outOfScope === true,
        redFlag: d.redFlag === true,
        distress: d.distress === true
      };
    }).catch(function () { return null; });
    return Promise.race([request, timeout]).then(function (res) {
      clearTimeout(timer);
      return res;
    });
  }

  function mergeTags(base, extra) {
    if (!extra) return base;
    Object.keys(extra).forEach(function (id) {
      var v = Number(extra[id]);
      if (v > 0) base[id] = Math.max(base[id] || 0, Math.min(v, 1));
    });
    return base;
  }

  function describeInput() {
    return document.getElementById('describe');
  }

  function matchRoot() {
    var root = document.getElementById('match-root');
    if (!root) {
      root = el('div', 'match-root');
      root.id = 'match-root';
      root.setAttribute('aria-live', 'polite');
      var btn = document.getElementById('describe-continue');
      btn.insertAdjacentElement('afterend', root);
    }
    return root;
  }

  function placeInMatch(node) {
    var root = matchRoot();
    root.textContent = '';
    node.tabIndex = -1;
    root.appendChild(node);
    node.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    node.focus({ preventScroll: true });
  }

  /* ---------- Safety layer (runs before any matching) ---------- */
  var LOW_MOOD_SOLO = ['lifeless', 'empty', 'hopeless', 'worthless', 'numb'];
  var NEGATORS = ['no', 'not', 'without', 'never', 'nor', 'don', 'didn', 'doesn', 'haven', 'hasn', 'isn'];

  // One-word phrases such as "fever" do not count when a negator comes just before them ("no fever").
  function hasPhraseUnnegated(norm, phrase) {
    var p = normalizeText(phrase);
    if (!p) return false;
    if (p.indexOf(' ') !== -1) return hasPhrase(norm, p);
    var words = norm.split(' ');
    for (var i = 0; i < words.length; i++) {
      if (words[i] !== p) continue;
      var before = words.slice(Math.max(0, i - 3), i);
      var negated = before.some(function (w) { return NEGATORS.indexOf(w) !== -1; });
      if (!negated) return true;
    }
    return false;
  }

  function checkSafety(text) {
    var norm = normalizeText(text);
    var hit = function (arr) {
      return hasList(arr) && arr.some(function (p) { return hasPhraseUnnegated(norm, p); });
    };
    if (LOW_MOOD_SOLO.indexOf(norm) !== -1) return 'distress';
    if (hit(DATA.distressPhrases)) return 'distress';
    if (hit(DATA.redFlagPhrases)) return 'redflag';
    return 'ok';
  }

  function showDistress() {
    var input = describeInput();
    if (input) input.value = '';
    match = IS_MATCH.newState('');
    matchRoot().textContent = '';

    var root = document.getElementById('safety-root');
    root.textContent = '';

    var msg = DATA.messages && DATA.messages.distress;
    if (hasText(msg)) root.appendChild(el('p', 'safety-msg', msg));

    var num = DATA.config.emergencyNumber && DATA.config.emergencyNumber.value;
    if (hasText(String(num || ''))) {
      var p = el('p', 'safety-emergency', 'Emergency number: ');
      if (/^[\d+\s]+$/.test(String(num))) {
        var a = el('a', 'link', String(num));
        a.href = 'tel:' + String(num).replace(/\s+/g, '');
        p.appendChild(a);
      } else {
        p.appendChild(document.createTextNode(String(num)));
      }
      root.appendChild(p);
    }

    var panel = el('div', 'safety-panel');
    panel.id = 'helpline-panel';
    panel.hidden = true;
    var lines = (DATA.config.helplines || []).filter(function (h) {
      return h && hasText(h.label) && hasText(h.contact);
    });
    if (lines.length) {
      var ul = el('ul');
      lines.forEach(function (h) { ul.appendChild(el('li', '', h.label + ': ' + h.contact)); });
      panel.appendChild(ul);
    }
    var dir = DATA.config.helplineDirectory;
    if (hasText(dir)) {
      if (/^https?:\/\//i.test(dir)) {
        var d = el('a', 'link', dir);
        d.href = dir;
        d.target = '_blank';
        d.rel = 'noopener';
        panel.appendChild(d);
      } else {
        panel.appendChild(el('p', '', dir));
      }
    }

    var show = el('button', 'btn btn-primary', 'Show helplines');
    show.type = 'button';
    show.setAttribute('aria-controls', 'helpline-panel');
    show.addEventListener('click', function () {
      panel.hidden = false;
      show.hidden = true;
      panel.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    var back = el('button', 'btn btn-secondary', 'Back');
    back.type = 'button';
    back.addEventListener('click', goDashboard);

    root.appendChild(show);
    root.appendChild(panel);
    root.appendChild(back);
    showScreen('screen-safety');
  }

  function renderRedFlag(onContinue) {
    var card = el('section', 'card result-card card-urgent');
    var msg = DATA.messages && DATA.messages.redFlag;
    if (hasText(msg)) card.appendChild(el('p', '', msg));
    var b = el('button', 'btn btn-secondary', 'Continue anyway');
    b.type = 'button';
    b.addEventListener('click', onContinue);
    card.appendChild(b);
    placeInMatch(card);
  }

  // Single gate for every piece of typed text. Call this for any text input.
  function handleTypedText(text, onOk) {
    var kind = checkSafety(text);
    if (kind === 'distress') { showDistress(); return; }
    if (kind === 'redflag') { renderRedFlag(function () { onOk(text); }); return; }
    onOk(text);
  }

  function focusDescribe() {
    var input = describeInput();
    if (!input) return;
    input.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
    input.focus();
  }

  // Small optional link. It is never the only way forward.
  function browseLink() {
    var p = el('p', 'center');
    p.style.margin = '.9rem 0 0';
    var a = el('a', 'link small', 'Browse all topics instead');
    a.href = '#';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      document.getElementById('ask-grid').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    p.appendChild(a);
    return p;
  }

  function renderOutOfScope(key) {
    var msgs = DATA.messages || {};
    var card = el('section', 'card result-card');
    card.appendChild(el('h2', '', 'Not covered yet'));
    card.appendChild(el('p', '', msgs[key || 'outOfScope'] || msgs.outOfScope || ''));
    var b = el('button', 'btn btn-secondary', 'Describe it differently');
    b.type = 'button';
    b.addEventListener('click', focusDescribe);
    card.appendChild(b);
    card.appendChild(browseLink());
    placeInMatch(card);
  }

  function renderQuestion(q) {
    var card = el('section', 'card result-card');
    var said = String(match.text || '').replace(/\s+/g, ' ').trim();
    if (said) {
      if (said.length > 48) said = said.slice(0, 47).replace(/\s+\S*$/, '') + '...';
      var maxQ = (DATA.config.matching && DATA.config.matching.maxQuestions) || 3;
      card.appendChild(el('p', 'q-context', 'You wrote \u201C' + said + '\u201D. Question ' + (match.asked.length + 1) + ' of up to ' + maxQ + '.'));
    }
    card.appendChild(el('h2', '', q.text));
    var stack = el('div', 'option-stack');
    (q.options || []).forEach(function (opt) {
      var b = el('button', 'btn btn-secondary', opt.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        IS_MATCH.applyAnswer(match, q, opt);
        runMatch();
      });
      stack.appendChild(b);
    });
    card.appendChild(stack);
    var p = el('p', 'center');
    p.style.margin = '.9rem 0 0';
    var skip = el('a', 'link small', (DATA.messages && DATA.messages.skip) || 'Skip this question');
    skip.href = '#';
    skip.addEventListener('click', function (e) {
      e.preventDefault();
      match.asked.push(q.id);
      runMatch();
    });
    p.appendChild(skip);
    card.appendChild(p);
    placeInMatch(card);
  }

  // Always ends on a card. When the match is weak, it says so honestly and shows the closest ones.
  function renderMatchResult(ranked) {
    var msgs = DATA.messages || {};
    var shaped = IS_MATCH.shape(ranked);
    var card = el('section', 'card result-card');
    card.appendChild(el('h2', '', shaped.mode === 'strong' ? (msgs.strong || 'It sounds like') : (shaped.mode === 'weak' ? 'Closest matches' : 'Where to start')));
    if (shaped.mode === 'weak' && hasText(msgs.weak)) card.appendChild(el('p', '', msgs.weak));
    if (shaped.mode === 'weak' && shaped.items[0] && shaped.items[0].areaMismatch && hasText(msgs.areaMismatch)) {
      card.appendChild(el('p', 'muted small', msgs.areaMismatch));
    }
    if (shaped.mode === 'none' && hasText(msgs.none)) card.appendChild(el('p', '', msgs.none));

    function row(label, item) {
      var r = el('div', 'match-row');
      r.appendChild(el('span', 'tag', label));
      r.appendChild(el('p', 'match-name', item.concern.name));
      var b = el('button', 'btn btn-primary', 'See details');
      b.type = 'button';
      b.addEventListener('click', function () {
        dashScroll = window.pageYOffset || 0;
        renderResult(item.concern);
        showScreen('screen-result');
      });
      r.appendChild(b);
      card.appendChild(r);
    }

    shaped.items.forEach(function (item, i) {
      var label = shaped.mode === 'strong' ? (i === 0 ? 'Most likely' : 'Also possible') : (i === 0 ? 'Closest' : 'Also close');
      if (shaped.mode === 'none') label = 'Common';
      row(label, item);
    });

    if (shaped.mode !== 'strong') {
      if (hasText(msgs.moreDetail)) card.appendChild(el('p', 'muted small', msgs.moreDetail));
      var more = el('button', 'btn btn-secondary', 'Add more detail');
      more.type = 'button';
      more.addEventListener('click', focusDescribe);
      card.appendChild(more);
      card.appendChild(browseLink());
    }
    card.appendChild(el('p', 'disclaimer', 'I cannot diagnose. A doctor or pharmacist can confirm.'));
    placeInMatch(card);
  }

  function runMatch() {
    var ranked = IS_MATCH.scoreConcerns(match);
    if (IS_MATCH.isOutOfScope(match, ranked)) { renderOutOfScope(); return; }
    if (!IS_MATCH.isStrong(ranked) && match.asked.length < DATA.config.matching.maxQuestions) {
      var q = IS_MATCH.pickQuestion(match, ranked);
      if (q) { renderQuestion(q); return; }
    }
    if (IS_MATCH.isLost(match, ranked)) { renderOutOfScope('cantMatch'); return; }
    renderMatchResult(ranked);
  }

  var matchToken = 0;
  var matchPending = false;

  // Forget an AI reply that is still on its way (the person left the dashboard or started again).
  function cancelPendingMatch() {
    if (!matchPending) return;
    matchPending = false;
    matchToken++;
    var btn = document.getElementById('describe-continue');
    if (btn) btn.disabled = false;
    matchRoot().textContent = '';
  }

  function proceedMatch(text) {
    var token = ++matchToken;
    var seenRedFlag = checkSafety(text) === 'redflag';
    var btn = document.getElementById('describe-continue');

    var card = el('section', 'card result-card');
    var msg = el('p', '', 'Reading your description...');
    msg.setAttribute('role', 'status');
    card.appendChild(msg);
    placeInMatch(card);
    if (btn) btn.disabled = true;
    matchPending = true;

    aiTags(text).catch(function () { return null; }).then(function (ai) {
      if (token !== matchToken) return;
      matchPending = false;
      if (btn) btn.disabled = false;
      if (ai && ai.distress) { showDistress(); return; }
      function go() {
        match = IS_MATCH.newState(text);
        match.tags = mergeTags(IS_MATCH.localTags(text), ai ? ai.tags : null);
        match.areas = IS_MATCH.localAreas(text);
        if (ai) {
          match.aiConcerns = ai.concerns || {};
          Object.keys(ai.areas || {}).forEach(function (a) { match.areas[a] = 1; });
        }
        match.outOfScope = !!(ai && ai.outOfScope) || IS_MATCH.localOutOfScope(text);
        runMatch();
      }
      if (ai && ai.redFlag && !seenRedFlag) { renderRedFlag(go); return; }
      go();
    });
  }

  function startMatch() {
    var input = describeInput();
    var text = input ? input.value.trim() : '';
    matchToken++;
    matchPending = false;
    matchRoot().textContent = '';
    if (!text) {
      var card = el('section', 'card result-card');
      var note = el('p', '', 'Write a few words first, such as where it is and what it looks like.');
      note.setAttribute('role', 'status');
      card.appendChild(note);
      placeInMatch(card);
      if (input) input.focus();
      return;
    }
    handleTypedText(text, proceedMatch); // checkSafety runs here, before any matching
  }

  function setupDashboard() {
    var chips = document.getElementById('chips');
    chips.addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (!c) return;
      var group = c.dataset.group;
      activeGroup = activeGroup === group ? null : group;
      Array.prototype.forEach.call(chips.querySelectorAll('.chip'), function (x) {
        x.setAttribute('aria-pressed', x.dataset.group === activeGroup ? 'true' : 'false');
      });
      renderCards();
    });

    document.getElementById('ask-grid').addEventListener('click', function (e) {
      var b = e.target.closest('.concern-card');
      if (!b) return;
      var concern = concernById(b.dataset.id);
      if (!concern) return;
      dashScroll = window.pageYOffset || 0;
      renderResult(concern);
      showScreen('screen-result');
    });

    document.getElementById('describe-continue').addEventListener('click', startMatch);

    document.getElementById('delete-data').addEventListener('click', function (e) {
      e.preventDefault();
      openDeleteDialog();
    });
  }

  /* ---------- Screen 4: result ---------- */
  function resultCard(title, extraClass) {
    var card = el('section', 'card result-card' + (extraClass ? ' ' + extraClass : ''));
    card.appendChild(el('h2', '', title));
    return card;
  }
  function textCard(title, text, extraClass) {
    if (!hasText(text)) return null;
    var card = resultCard(title, extraClass);
    card.appendChild(el('p', '', text));
    return card;
  }
  function listCard(title, items, extraClass) {
    if (!hasList(items)) return null;
    var clean = items.filter(hasText);
    if (!clean.length) return null;
    var card = resultCard(title, extraClass);
    var ul = el('ul');
    clean.forEach(function (t) { ul.appendChild(el('li', '', t)); });
    card.appendChild(ul);
    return card;
  }

  function renderResult(c) {
    var root = document.getElementById('result-root');
    root.textContent = '';

    function add(node) { if (node) root.appendChild(node); }

    var head = el('div', 'result-head');
    if (hasText(c.group)) head.dataset.group = c.group;
    head.appendChild(iconBubble(c.slug, true));
    var headText = el('div');
    var h1 = el('h1', '', c.name || '');
    h1.tabIndex = -1;
    headText.appendChild(h1);
    if (hasText(c.group)) headText.appendChild(el('span', 'tag', c.group));
    head.appendChild(headText);
    root.appendChild(head);

    add(textCard('Is this common?', c.common));
    add(textCard('What is going on', c.whatsGoing));
    add(listCard('What helps', c.helps));
    add(listCard('What does not work', c.doesntWork, 'no-list'));
    add(textCard('How long it takes', c.timeline));
    add(textCard('See a doctor if', c.seeDoctor, 'card-doctor'));

    if (getProfile().ageBand === '13-17' && hasText(c.under18)) {
      var note = resultCard('For ages 13 to 17', 'note');
      note.appendChild(el('p', '', c.under18));
      root.appendChild(note);
    }

    if (hasList(c.sources)) {
      var valid = c.sources.filter(function (s) {
        return s && hasText(s.name) && typeof s.url === 'string' && /^https?:\/\//i.test(s.url);
      });
      if (valid.length) {
        var sc = resultCard('Sources');
        var ul = el('ul', 'source-list');
        valid.forEach(function (s) {
          var li = el('li');
          var a = el('a', '', s.name);
          a.href = s.url;
          a.target = '_blank';
          a.rel = 'noopener';
          li.appendChild(a);
          ul.appendChild(li);
        });
        sc.appendChild(ul);
        root.appendChild(sc);
      }
    }

    if (DATA.meta && hasText(DATA.meta.disclaimer)) {
      root.appendChild(el('p', 'disclaimer', DATA.meta.disclaimer));
    }

    var actions = el('div', 'result-actions');
    if (hasPlan(c)) {
      var start = el('button', 'btn btn-primary', 'Start a routine');
      start.type = 'button';
      start.id = 'start-routine';
      start.addEventListener('click', function () { openPlanStart(c); });
      actions.appendChild(start);
    }
    var back = el('button', 'btn btn-secondary', 'Back');
    back.type = 'button';
    back.id = 'result-back';
    back.addEventListener('click', function () {
      showScreen('screen-dashboard');
      window.scrollTo(0, dashScroll);
    });
    actions.appendChild(back);
    root.appendChild(actions);
  }

  /* ---------- Plan: dates ---------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return dateStr(new Date()); }
  function parseDate(s) {
    var p = String(s).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(s, n) {
    var d = parseDate(s);
    d.setDate(d.getDate() + n);
    return dateStr(d);
  }
  function daysBetween(a, b) {
    return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);
  }

  /* ---------- Plan: data helpers ---------- */
  var SECTIONS = [
    { key: 'morning', title: 'Morning' },
    { key: 'night', title: 'Night' },
    { key: 'anytime', title: 'Anytime' }
  ];

  function concernById(id) {
    return DATA.concerns.filter(function (c) { return c && String(c.id) === String(id); })[0] || null;
  }
  function planItems(c, key) {
    var list = c && c.plan && c.plan[key];
    return Array.isArray(list) ? list.filter(hasText) : [];
  }
  function hasPlan(c) {
    return !!c && SECTIONS.some(function (s) { return planItems(c, s.key).length > 0; });
  }
  function planDaysFor(c) {
    var n = Number(c && c.plan && c.plan.days);
    if (!(n > 0)) n = Number(DATA.config && DATA.config.planDaysDefault);
    return n > 0 ? Math.floor(n) : 7;
  }

  /* ---------- Plan: storage (insecure.plan) ---------- */
  var planMem = null; // in-memory copy; the only copy when retention is "none"

  function validPlan(p) {
    return !!p && typeof p === 'object' &&
      p.concernId !== undefined && p.concernId !== null &&
      typeof p.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.startDate) &&
      Number(p.days) > 0 &&
      (p.retention === 'plan' || p.retention === 'keep' || p.retention === 'none') &&
      p.done && typeof p.done === 'object';
  }
  function isExpired(p) {
    return !!p && typeof p.expiresAt === 'number' && Date.now() >= p.expiresAt;
  }
  function deletePlan() {
    planMem = null;
    lsRemove(KEY_PLAN);
  }
  function loadPlan() {
    if (!planMem) {
      var raw = lsGet(KEY_PLAN);
      var p = null;
      if (raw) { try { p = JSON.parse(raw); } catch (e) { p = null; } }
      if (p && validPlan(p)) planMem = p;
      else if (raw) lsRemove(KEY_PLAN);
    }
    if (planMem && isExpired(planMem)) deletePlan();
    return planMem;
  }
  function savePlan(p) {
    planMem = p;
    if (p.retention === 'none') lsRemove(KEY_PLAN);
    else lsSet(KEY_PLAN, JSON.stringify(p));
  }
  // Silent clean-up on every app start.
  function purgeExpiredPlan() { loadPlan(); }

  function currentPlan() {
    var plan = loadPlan();
    if (!plan) return null;
    var c = concernById(plan.concernId);
    if (!c) { deletePlan(); return null; }
    return { plan: plan, concern: c };
  }

  function createPlan(c, retention, reminders) {
    var days = planDaysFor(c);
    var start = todayStr();
    var plan = {
      concernId: c.id,
      startDate: start,
      days: days,
      retention: retention,
      expiresAt: retention === 'plan' ? parseDate(addDays(start, days + 1)).getTime() : null,
      done: {},
      reminders: reminders || defaultReminders()
    };
    normalizeReminders(plan);
    savePlan(plan);
    refreshReminderLoop();
    return plan;
  }

  function dayInfo(plan) {
    var today = todayStr();
    var raw = daysBetween(plan.startDate, today) + 1;
    return {
      n: Math.max(1, Math.min(raw, plan.days)),
      date: raw < 1 ? plan.startDate : today,
      over: raw > plan.days
    };
  }
  function dayCounts(plan, c, date) {
    var d = plan.done[date] || {};
    var done = 0, total = 0;
    SECTIONS.forEach(function (s) {
      var n = planItems(c, s.key).length;
      var arr = Array.isArray(d[s.key]) ? d[s.key] : [];
      total += n;
      for (var i = 0; i < n; i++) if (arr[i] === true) done++;
    });
    return { done: done, total: total };
  }
  function dayComplete(plan, c, date) {
    var k = dayCounts(plan, c, date);
    return k.total > 0 && k.done === k.total;
  }
  function planFinished(plan, c) {
    var info = dayInfo(plan);
    if (info.over) return true;
    return info.n === plan.days && dayComplete(plan, c, info.date);
  }

  /* ---------- Plan: small grey nudge ---------- */
  var noteTimer = null;
  var lastNudge = -1;

  function clearNudge() {
    clearTimeout(noteTimer);
    var n = document.getElementById('nudge');
    if (n) n.textContent = '';
  }
  function showNote(text, ms) {
    var n = document.getElementById('nudge');
    if (!n) return;
    n.textContent = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(clearNudge, ms || 3000);
  }
  function showNudge(dayN) {
    var list = Array.isArray(DATA.nudges) ? DATA.nudges.filter(hasText) : [];
    if (!list.length) return;
    var i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastNudge) i = (i + 1) % list.length;
    lastNudge = i;
    showNote(list[i].replace(/\{n\}/g, String(dayN)), 3000);
  }

  /* ---------- Plan: start screen (preview + storage choice) ---------- */
  function checkRow(text, checked, disabled, onChange) {
    var lab = el('label', 'check-row');
    var inp = el('input');
    inp.type = 'checkbox';
    inp.checked = !!checked;
    inp.disabled = !!disabled;
    if (onChange) inp.addEventListener('change', function () { onChange(inp.checked); });
    lab.appendChild(inp);
    lab.appendChild(el('span', '', text));
    return lab;
  }

  function openPlanStart(c) {
    var root = document.getElementById('plan-root');
    root.textContent = '';
    var days = planDaysFor(c);

    var head = el('div', 'result-head');
    if (hasText(c.group)) head.dataset.group = c.group;
    head.appendChild(iconBubble(c.slug, true));
    var headText = el('div');
    var h1 = el('h1', '', 'Your ' + days + '-day routine');
    h1.tabIndex = -1;
    headText.appendChild(h1);
    headText.appendChild(el('span', 'tag', c.name || ''));
    head.appendChild(headText);
    root.appendChild(head);

    SECTIONS.forEach(function (s) {
      var items = planItems(c, s.key);
      if (!items.length) return;
      var card = resultCard(s.title);
      var list = el('div', 'check-list');
      items.forEach(function (t) { list.appendChild(checkRow(t, false, true)); });
      card.appendChild(list);
      root.appendChild(card);
    });

    var keep = resultCard('How should I keep it?');
    function choice(label, retention) {
      var b = el('button', 'btn btn-secondary btn-choice', label);
      b.type = 'button';
      b.addEventListener('click', function () {
        createPlan(c, retention);
        openPlan();
      });
      keep.appendChild(b);
    }
    choice('Keep it on this device for the length of the plan', 'plan');
    choice('Keep it until I delete it', 'keep');
    choice('Do not save it', 'none');
    keep.appendChild(el('p', 'plan-note', 'Your routine stays on this device. If you do not save it, it works only until the page is closed.'));
    if (loadPlan()) keep.appendChild(el('p', 'plan-note', 'Starting a new routine replaces the one you have now.'));
    root.appendChild(keep);

    var actions = el('div', 'result-actions');
    var back = el('button', 'btn btn-secondary', 'Back');
    back.type = 'button';
    back.addEventListener('click', function () {
      renderResult(c);
      showScreen('screen-result');
    });
    actions.appendChild(back);
    root.appendChild(actions);

    showScreen('screen-plan');
  }

  /* ---------- Plan: active screen ---------- */
  var planView = { date: null };

  function openPlan() {
    var cp = currentPlan();
    if (!cp) { goDashboard(); return; }
    if (planFinished(cp.plan, cp.concern)) { openEnd(); return; }
    renderPlan(cp.plan, cp.concern);
    showScreen('screen-plan');
  }

  function updatePlanProgress(plan, c, date) {
    var p = document.getElementById('plan-progress');
    if (!p) return;
    var k = dayCounts(plan, c, date);
    p.textContent = k.done + ' of ' + k.total + ' done today';
  }

  function renderPlan(plan, c) {
    var root = document.getElementById('plan-root');
    root.textContent = '';
    var info = dayInfo(plan);
    planView.date = info.date;

    var head = el('div', 'result-head');
    if (hasText(c.group)) head.dataset.group = c.group;
    head.appendChild(iconBubble(c.slug, true));
    var headText = el('div');
    var h1 = el('h1', '', 'Your ' + plan.days + '-day routine');
    h1.tabIndex = -1;
    headText.appendChild(h1);
    headText.appendChild(el('span', 'tag', 'Day ' + info.n + ' of ' + plan.days));
    head.appendChild(headText);
    root.appendChild(head);

    var prog = el('p', 'plan-progress');
    prog.id = 'plan-progress';
    root.appendChild(prog);

    var d = plan.done[info.date] || {};
    SECTIONS.forEach(function (s) {
      var items = planItems(c, s.key);
      if (!items.length) return;
      var card = resultCard(s.title);
      var list = el('div', 'check-list');
      items.forEach(function (t, i) {
        var on = Array.isArray(d[s.key]) && d[s.key][i] === true;
        list.appendChild(checkRow(t, on, false, function (checked) { onTick(s.key, i, checked); }));
      });
      card.appendChild(list);
      root.appendChild(card);
    });
    updatePlanProgress(plan, c, info.date);

    root.appendChild(buildReminderCard(plan));

    var actions = el('div', 'result-actions');
    var back = el('button', 'btn btn-secondary', 'Back');
    back.type = 'button';
    back.addEventListener('click', goDashboard);
    actions.appendChild(back);
    root.appendChild(actions);
  }

  function onTick(key, idx, checked) {
    var cp = currentPlan();
    if (!cp) { openPlan(); return; }
    var plan = cp.plan, c = cp.concern;
    var info = dayInfo(plan);
    var date = planView.date || info.date; // the day the person is looking at, even if midnight has passed
    var dayN = daysBetween(plan.startDate, date) + 1;
    if (dayN < 1 || dayN > plan.days) { openPlan(); return; }

    var d = plan.done[date] || (plan.done[date] = {});
    var arr = Array.isArray(d[key]) ? d[key] : (d[key] = []);
    var n = planItems(c, key).length;
    while (arr.length < n) arr.push(false);
    arr[idx] = !!checked;
    savePlan(plan); // every tick is saved at once

    updatePlanProgress(plan, c, date);
    if (dayN === plan.days && dayComplete(plan, c, date)) { openEnd(); return; }
    if (info.over) { openPlan(); return; }
    if (checked) showNudge(dayN);
  }

  /* ---------- Plan: end screen, goodbye, wipe ---------- */
  function endButton(root, label, cls, fn) {
    var b = el('button', 'btn ' + cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    root.appendChild(b);
    return b;
  }

  function openEnd() {
    var root = document.getElementById('end-root');
    root.textContent = '';
    var h1 = el('h1', '', 'You finished the routine.');
    h1.tabIndex = -1;
    root.appendChild(h1);

    endButton(root, 'Keep going for another round', 'btn-primary', function () {
      var cp = currentPlan();
      if (!cp) { goDashboard(); return; }
      createPlan(cp.concern, cp.plan.retention, cp.plan.reminders);
      openPlan();
    });
    endButton(root, 'Look at a different problem', 'btn-secondary', goDashboard);
    endButton(root, 'Delete my data and finish', 'btn-secondary', function () {
      wipeAllData();
      showGoodbye();
    });
    showScreen('screen-end');
  }

  function showGoodbye() {
    var root = document.getElementById('end-root');
    root.textContent = '';
    var h1 = el('h1', '', 'Thank you for using In Secure.');
    h1.tabIndex = -1;
    root.appendChild(h1);
    root.appendChild(el('p', 'lead', 'Everything stored on this device was deleted.'));
    endButton(root, 'Start again', 'btn-primary', function () {
      resetUiState();
      showScreen('screen-age');
    });
    showScreen('screen-end');
  }

  function wipeAllData() {
    lsWipeAll();
    profileMem = {};
    planMem = null;
    remFired = {};
    refreshReminderLoop();
    clearNudge();
  }

  function resetUiState() {
    cancelPendingMatch();
    selectedAge = null;
    activeGroup = null;
    dashScroll = 0;
    cardCurrent = null;
    match = IS_MATCH.newState('');
    buildAgeGrid(); // rebuilds buttons and replaces the confirmBtn listener
    Array.prototype.forEach.call(document.querySelectorAll('#chips .chip'), function (x) {
      x.setAttribute('aria-pressed', 'false');
    });
    document.getElementById('age-confirm').disabled = true;
    document.getElementById('name-input').value = '';
    var d = describeInput();
    if (d) d.value = '';
    matchRoot().textContent = '';
  }

  /* ---------- Delete my data: in-page confirmation ---------- */
  var deleteOpener = null;

  function closeDeleteDialog() {
    var dlg = document.getElementById('delete-dialog');
    if (dlg) dlg.hidden = true;
    if (deleteOpener && deleteOpener.focus) deleteOpener.focus();
    deleteOpener = null;
  }
  function openDeleteDialog() {
    var dlg = document.getElementById('delete-dialog');
    if (!dlg) return;
    deleteOpener = document.activeElement;
    dlg.hidden = false;
    document.getElementById('delete-no').focus();
  }
  function setupDeleteDialog() {
    var dlg = document.getElementById('delete-dialog');
    var yes = document.getElementById('delete-yes');
    var no = document.getElementById('delete-no');
    if (!dlg || !yes || !no) return;
    no.addEventListener('click', closeDeleteDialog);
    yes.addEventListener('click', function () {
      deleteOpener = null;
      dlg.hidden = true;
      wipeAllData();
      showGoodbye();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDeleteDialog(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDeleteDialog(); return; }
      if (e.key === 'Tab') {
        var first = no, last = yes;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Dashboard: today's routine + reminder card ---------- */
  var cardCurrent = null;

  function cardPool(c) {
    var pool = [];
    planItems(c, 'anytime').forEach(function (t) { pool.push('Remember: ' + t); });
    (Array.isArray(c.doesntWork) ? c.doesntWork : []).filter(hasText).forEach(function (t) {
      pool.push('Skip: ' + t);
    });
    return pool;
  }

  function renderReminderCard(slot, c) {
    var pool = cardPool(c);
    if (!pool.length) return;
    if (!cardCurrent || pool.indexOf(cardCurrent) === -1) {
      cardCurrent = pool[Math.floor(Math.random() * pool.length)];
    }
    var card = el('section', 'card rem-card');
    var text = el('p', 'rem-card-text', cardCurrent);
    card.appendChild(text);
    if (pool.length > 1) {
      var next = el('button', 'btn btn-secondary', 'Next card');
      next.type = 'button';
      next.addEventListener('click', function () {
        var others = pool.filter(function (t) { return t !== cardCurrent; });
        cardCurrent = others[Math.floor(Math.random() * others.length)];
        text.textContent = cardCurrent;
      });
      card.appendChild(next);
    }
    slot.appendChild(card);
  }

  function renderToday() {
    var slot = document.getElementById('today-slot');
    if (!slot) return;
    slot.textContent = '';
    var cp = currentPlan();
    if (!cp) return;
    if (planFinished(cp.plan, cp.concern)) {
      var fc = el('section', 'card today-card');
      fc.appendChild(el('h2', '', 'Your routine is finished'));
      fc.appendChild(el('p', 'today-sub', cp.concern.name || ''));
      var see = el('button', 'btn btn-primary', 'See what is next');
      see.type = 'button';
      see.addEventListener('click', openPlan);
      fc.appendChild(see);
      slot.appendChild(fc);
      return;
    }
    var plan = cp.plan, c = cp.concern;
    var info = dayInfo(plan);
    var k = dayCounts(plan, c, info.date);

    var card = el('section', 'card today-card');
    card.appendChild(el('h2', '', "Today's routine"));
    card.appendChild(el('p', 'today-sub', (c.name || '') + ': Day ' + info.n + ' of ' + plan.days));
    var bar = el('div', 'bar');
    bar.setAttribute('aria-hidden', 'true');
    var fill = el('span');
    fill.style.width = (k.total ? Math.round(k.done / k.total * 100) : 0) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    card.appendChild(el('p', 'today-count', k.done + ' of ' + k.total + ' done today'));
    var open = el('button', 'btn btn-primary', 'Open routine');
    open.type = 'button';
    open.addEventListener('click', openPlan);
    card.appendChild(open);
    slot.appendChild(card);

    renderReminderCard(slot, c);
  }

  /* ---------- Reminders ---------- */
  function defaultReminders() {
    return {
      morning: { on: true, time: '07:30' },
      night: { on: true, time: '20:30' },
      browser: false
    };
  }
  function normalizeReminders(plan) {
    var d = defaultReminders();
    var r = plan.reminders && typeof plan.reminders === 'object' ? plan.reminders : {};
    ['morning', 'night'].forEach(function (k) {
      var x = r[k] && typeof r[k] === 'object' ? r[k] : {};
      if (typeof x.on === 'boolean') d[k].on = x.on;
      if (typeof x.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) d[k].time = x.time;
    });
    d.browser = r.browser === true;
    plan.reminders = d;
    return d;
  }
  function updateReminder(slot, patch) {
    var cp = currentPlan();
    if (!cp) return;
    var rem = normalizeReminders(cp.plan);
    Object.assign(rem[slot], patch);
    savePlan(cp.plan);
  }

  function reminderRow(slot, label, state) {
    var row = el('div', 'rem-row');
    var tog = el('label', 'check-row rem-toggle');
    var cb = el('input');
    cb.type = 'checkbox';
    cb.setAttribute('role', 'switch');
    cb.checked = !!state.on;
    cb.addEventListener('change', function () { updateReminder(slot, { on: cb.checked }); });
    tog.appendChild(cb);
    tog.appendChild(el('span', '', label));
    var time = el('input', 'field rem-time');
    time.type = 'time';
    time.value = state.time;
    time.setAttribute('aria-label', label + ' reminder time');
    time.addEventListener('change', function () {
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time.value)) updateReminder(slot, { time: time.value });
      else time.value = state.time;
    });
    row.appendChild(tog);
    row.appendChild(time);
    return row;
  }

  function buildReminderCard(plan) {
    var rem = normalizeReminders(plan);
    var card = resultCard('Set reminders');
    card.appendChild(reminderRow('morning', 'Morning', rem.morning));
    card.appendChild(reminderRow('night', 'Night', rem.night));

    var status = el('p', 'rem-status');
    status.setAttribute('role', 'status');

    var cal = el('button', 'btn btn-secondary', 'Add to my phone calendar');
    cal.type = 'button';
    cal.addEventListener('click', function () { onAddCalendar(status); });

    var br = el('button', 'btn btn-secondary', browserActive(plan) ? 'Stop browser reminders' : 'Remind me in this browser');
    br.type = 'button';
    br.addEventListener('click', function () { onBrowserReminders(br, status); });

    card.appendChild(cal);
    card.appendChild(br);
    card.appendChild(status);
    card.appendChild(el('p', 'rem-note', 'Browser reminders only work while In Secure is open. Calendar reminders always work.'));
    return card;
  }

  /* --- Calendar file (.ics) --- */
  function icsEscape(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    var enc = new TextEncoder();
    var out = [];
    var cur = '';
    var bytes = 0;
    Array.from(line).forEach(function (ch) {
      var b = enc.encode(ch).length;
      var limit = out.length ? 74 : 75; // continuation lines start with one space
      if (bytes + b > limit) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch;
      bytes += b;
    });
    out.push(cur);
    return out.join('\r\n ');
  }
  function icsStamp(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }
  function icsUid(slot) {
    var id = (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID()
      : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    return 'insecure-' + slot + '-' + id + '@insecure.app';
  }

  function buildIcs(plan, c) {
    var rem = normalizeReminders(plan);
    var stamp = icsStamp(new Date());
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//In Secure//Routine//EN', 'CALSCALE:GREGORIAN'];
    ['morning', 'night'].forEach(function (slot) {
      var r = rem[slot];
      if (!r.on) return;
      var title = 'In Secure: ' + slot + ' routine';
      var first = planItems(c, slot).slice(0, 2);
      var desc = first.length
        ? 'First tasks:\n' + first.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n')
        : 'Open In Secure to see your routine.';
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + icsUid(slot),
        'DTSTAMP:' + stamp,
        'DTSTART:' + plan.startDate.replace(/-/g, '') + 'T' + r.time.replace(':', '') + '00',
        'DURATION:PT15M',
        'RRULE:FREQ=DAILY;COUNT=' + plan.days,
        'SUMMARY:' + icsEscape(title),
        'DESCRIPTION:' + icsEscape(desc),
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + icsEscape(title),
        'TRIGGER:PT0S',
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  function downloadIcs(text) {
    var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'in-secure-routine.ics';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function onAddCalendar(statusEl) {
    var cp = currentPlan();
    if (!cp) return;
    var rem = normalizeReminders(cp.plan);
    if (!rem.morning.on && !rem.night.on) {
      statusEl.textContent = 'Turn on at least one reminder first.';
      return;
    }
    downloadIcs(buildIcs(cp.plan, cp.concern));
    statusEl.textContent = 'The alarm will ring from your calendar app.';
  }

  /* --- Browser notifications (only while the page is open) --- */
  var remTimer = null;
  var remFired = {};

  function notifySupported() { return typeof window.Notification !== 'undefined'; }
  function browserActive(plan) {
    return normalizeReminders(plan).browser && notifySupported() && window.Notification.permission === 'granted';
  }

  function askNotifyPermission(cb) {
    var called = false;
    function once(p) { if (called) return; called = true; cb(p); }
    try {
      var r = window.Notification.requestPermission(once);
      if (r && typeof r.then === 'function') r.then(once, function () { once('denied'); });
    } catch (e) { once('denied'); }
  }

  function fireReminder(slot) {
    var body = 'Time for your ' + slot + ' routine.';
    try {
      var n = new window.Notification('In Secure', { body: body, tag: 'insecure-' + slot });
      n.onclick = function () { window.focus(); n.close(); };
      return;
    } catch (e) { /* some mobile browsers do not allow this; fall back to the page */ }
    showNote(body, 8000);
  }

  function checkReminders() {
    var cp = currentPlan();
    if (!cp || !browserActive(cp.plan) || planFinished(cp.plan, cp.concern)) {
      if (!cp || !normalizeReminders(cp.plan).browser) stopReminderLoop();
      return;
    }
    var rem = normalizeReminders(cp.plan);
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    ['morning', 'night'].forEach(function (slot) {
      var r = rem[slot];
      if (!r.on) return;
      var parts = r.time.split(':');
      var diff = nowMin - (Number(parts[0]) * 60 + Number(parts[1]));
      var key = todayStr() + '|' + slot + '|' + r.time;
      if (diff >= 0 && diff <= 1 && !remFired[key]) {
        remFired[key] = true;
        fireReminder(slot);
      }
    });
  }

  function startReminderLoop() {
    if (remTimer) return;
    remTimer = setInterval(checkReminders, 30000);
  }
  function stopReminderLoop() {
    clearInterval(remTimer);
    remTimer = null;
  }
  // Runs the 30-second check only while a plan has browser reminders switched on and allowed.
  function refreshReminderLoop() {
    var cp = currentPlan();
    if (cp && browserActive(cp.plan)) startReminderLoop();
    else stopReminderLoop();
  }

  function onBrowserReminders(btn, statusEl) {
    var cp = currentPlan();
    if (!cp) return;
    var plan = cp.plan;
    if (browserActive(plan)) {
      normalizeReminders(plan).browser = false;
      savePlan(plan);
      refreshReminderLoop();
      btn.textContent = 'Remind me in this browser';
      statusEl.textContent = 'Browser reminders are off.';
      return;
    }
    if (!notifySupported()) {
      statusEl.textContent = 'This browser cannot show notifications here. Use the calendar option.';
      return;
    }
    if (window.Notification.permission === 'denied') {
      statusEl.textContent = 'Notifications are blocked for this site in your browser settings. Calendar reminders still work.';
      return;
    }
    // Permission is requested only here, after the tap.
    askNotifyPermission(function (perm) {
      var cur = currentPlan();
      if (!cur) return;
      if (perm === 'granted') {
        normalizeReminders(cur.plan).browser = true;
        savePlan(cur.plan);
        refreshReminderLoop();
        checkReminders();
        btn.textContent = 'Stop browser reminders';
        statusEl.textContent = 'Browser reminders are on while In Secure is open.';
      } else {
        statusEl.textContent = 'Permission was not given. Calendar reminders still work.';
      }
    });
  }

  function setupBrand() {
    document.getElementById('brand').addEventListener('click', function () {
      if (getProfile().name) goDashboard();
    });
  }

  function setupStartAgain() {
    var a = document.getElementById('start-again');
    if (!a) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      resetUiState();
      if (getProfile().name) goDashboard();
      else showScreen('screen-age');
    });
  }

  /* ---------- Init ---------- */
  function init() {
    purgeExpiredPlan();

    var missing = missingFiles();
    if (missing.length) {
      showError(missing);
      return;
    }

    buildAgeGrid();
    setupName();
    setupDashboard();
    setupDeleteDialog();
    setupBrand();
    setupStartAgain();
    refreshReminderLoop();

    if (!lsGet(KEY_INTRO)) {
      runIntro();
    } else {
      goToStart();
    }
  }

  window.showScreen = showScreen;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
