(function () {
  'use strict';

  /* ---------- Data ---------- */
  var DATA = {
    ...window.IS_CORE,
    concerns: [
      ...(Array.isArray(window.IS_CONCERNS_1) ? window.IS_CONCERNS_1 : []),
      ...(Array.isArray(window.IS_CONCERNS_2) ? window.IS_CONCERNS_2 : [])
    ]
  };
  window.IS_DATA = DATA;

  function missingFiles() {
    var out = [];
    if (!window.IS_CORE) out.push('data-core.js');
    if (!Array.isArray(window.IS_CONCERNS_1)) out.push('data-1.js');
    if (!Array.isArray(window.IS_CONCERNS_2)) out.push('data-2.js');
    return out;
  }

  /* ---------- Storage helpers ---------- */
  var KEY_INTRO = 'insecure.settings.introSeen';
  var KEY_PROFILE = 'insecure.profile';

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  function getProfile() {
    var raw = lsGet(KEY_PROFILE);
    if (!raw) return {};
    try {
      var p = JSON.parse(raw);
      return p && typeof p === 'object' ? p : {};
    } catch (e) { return {}; }
  }
  function saveProfile(patch) {
    var p = Object.assign(getProfile(), patch);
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
    'screen-dashboard', 'screen-result', 'screen-error'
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
    window.scrollTo(0, 0);
    if (id !== 'screen-intro') {
      var h = document.querySelector('#' + id + ' h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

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
    });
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
  var match = { text: '', tags: {}, asked: [] };

  function normalizeText(s) {
    return String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  function hasPhrase(normText, phrase) {
    var p = normalizeText(phrase);
    if (!p) return false;
    return (' ' + normText + ' ').indexOf(' ' + p + ' ') !== -1;
  }

  // STUB: AI tagger. Returns null for now. Later: an array of tag ids or an object {tagId: certainty}.
  function aiTags(text) {
    return null;
  }

  function localTags(text) {
    var norm = normalizeText(text);
    var out = {};
    (DATA.tags || []).forEach(function (t) {
      if (!t || !hasList(t.aliases)) return;
      var found = t.aliases.some(function (a) { return hasPhrase(norm, a); });
      if (found) out[t.id] = 1;
    });
    return out;
  }

  function mergeTags(base, extra) {
    if (!extra) return base;
    if (Array.isArray(extra)) {
      extra.forEach(function (id) { base[id] = 1; });
    } else if (typeof extra === 'object') {
      Object.keys(extra).forEach(function (id) {
        var v = Number(extra[id]);
        if (v > 0) base[id] = Math.max(base[id] || 0, Math.min(v, 1));
      });
    }
    return base;
  }

  function scoreConcerns(tags) {
    var min = DATA.config.matching.minScore;
    var list = [];
    DATA.concerns.forEach(function (c) {
      var w = c.tagWeights || {};
      var gate = Object.keys(w).some(function (t) { return w[t] === 3 && tags[t] > 0; });
      if (!gate) return;
      var score = 0;
      Object.keys(tags).forEach(function (t) { if (w[t]) score += w[t] * tags[t]; });
      if (score < min) return;
      list.push({ concern: c, score: score });
    });
    var total = list.reduce(function (s, x) { return s + x.score; }, 0);
    list.forEach(function (x) { x.share = total ? x.score / total : 0; });
    list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  function safetyCheck(text) {
    var norm = normalizeText(text);
    var hit = function (arr) {
      return hasList(arr) && arr.some(function (p) { return hasPhrase(norm, p); });
    };
    if (hit(DATA.distressPhrases)) return 'distress';
    if (hit(DATA.redFlagPhrases)) return 'redFlag';
    return null;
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

  function renderSafety(kind) {
    var card = el('section', 'card result-card card-doctor');
    var msg = DATA.messages && DATA.messages[kind];
    if (hasText(msg)) card.appendChild(el('p', '', msg));
    if (kind === 'distress') {
      var lines = (DATA.config.helplines || []).filter(function (h) { return h && hasText(h.label); });
      if (lines.length) {
        var ul = el('ul');
        lines.forEach(function (h) { ul.appendChild(el('li', '', h.label + (hasText(h.contact) ? ': ' + h.contact : ''))); });
        card.appendChild(ul);
      }
      if (hasText(DATA.config.helplineDirectory)) card.appendChild(el('p', '', DATA.config.helplineDirectory));
    }
    var num = DATA.config.emergencyNumber && DATA.config.emergencyNumber.value;
    if (hasText(String(num || ''))) card.appendChild(el('p', '', 'Emergency number: ' + num));
    placeInMatch(card);
  }

  function renderNoMatch() {
    var card = el('section', 'card result-card');
    if (hasText(DATA.messages && DATA.messages.noMatch)) card.appendChild(el('p', '', DATA.messages.noMatch));
    var row = el('div', 'match-chips');
    Array.prototype.forEach.call(document.querySelectorAll('#chips .chip'), function (chip) {
      var b = el('button', 'btn btn-secondary', chip.textContent);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (chip.getAttribute('aria-pressed') !== 'true') chip.click();
        document.getElementById('ask-grid').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
      row.appendChild(b);
    });
    card.appendChild(row);
    placeInMatch(card);
  }

  function nextQuestion(top, second) {
    var qs = DATA.questions || [];
    function open(q) { return match.asked.indexOf(q.id) === -1 && hasList(q.relevantTo); }
    var found = null;
    if (second) {
      found = qs.filter(function (q) {
        return open(q) && q.relevantTo.indexOf(top.concern.id) !== -1 && q.relevantTo.indexOf(second.concern.id) !== -1;
      })[0];
      if (found) return found;
    }
    return qs.filter(function (q) { return open(q) && q.relevantTo.indexOf(top.concern.id) !== -1; })[0] || null;
  }

  function renderQuestion(q) {
    var card = el('section', 'card result-card');
    card.appendChild(el('h2', '', q.text));
    var stack = el('div', 'option-stack');
    (q.options || []).forEach(function (opt) {
      var b = el('button', 'btn btn-secondary', opt.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        var add = opt.add || {};
        Object.keys(add).forEach(function (id) { if (Number(add[id]) > 0) match.tags[id] = 1; });
        match.asked.push(q.id);
        runMatch();
      });
      stack.appendChild(b);
    });
    card.appendChild(stack);
    placeInMatch(card);
  }

  function renderMatchResult(ranked) {
    var m = DATA.config.matching;
    var card = el('section', 'card result-card');
    card.appendChild(el('h2', '', 'It sounds like'));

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

    row('Most likely', ranked[0]);
    ranked.slice(1, 3).forEach(function (item) {
      if (item.share >= m.alsoPossibleShare) row('Also possible', item);
    });
    card.appendChild(el('p', 'disclaimer', 'I cannot diagnose. A doctor or pharmacist can confirm.'));
    placeInMatch(card);
  }

  function runMatch() {
    var ranked = scoreConcerns(match.tags);
    if (!ranked.length) { renderNoMatch(); return; }
    var m = DATA.config.matching;
    var top = ranked[0];
    var second = ranked[1] || null;
    var unsure = top.share < 0.75 || (second && second.share >= m.alsoPossibleShare);
    if (unsure && match.asked.length < m.maxQuestions) {
      var q = nextQuestion(top, second);
      if (q) { renderQuestion(q); return; }
    }
    renderMatchResult(ranked);
  }

  function startMatch() {
    var input = describeInput();
    var text = input ? input.value.trim() : '';
    matchRoot().textContent = '';
    if (!text) { if (input) input.focus(); return; }
    match = { text: text, tags: {}, asked: [] };
    var kind = safetyCheck(text);
    if (kind) { renderSafety(kind); return; }
    match.tags = mergeTags(localTags(text), aiTags(text));
    runMatch();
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
      var id = b.dataset.id;
      var concern = DATA.concerns.filter(function (c) { return String(c.id) === id; })[0];
      if (!concern) return;
      dashScroll = window.pageYOffset || 0;
      renderResult(concern);
      showScreen('screen-result');
    });

    document.getElementById('describe-continue').addEventListener('click', startMatch);

    // Delete flow comes in a later step.
    document.getElementById('delete-data').addEventListener('click', function (e) {
      e.preventDefault();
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
    var start = el('button', 'btn btn-primary', 'Start a routine');
    start.type = 'button';
    start.id = 'start-routine';
    var back = el('button', 'btn btn-secondary', 'Back');
    back.type = 'button';
    back.id = 'result-back';
    back.addEventListener('click', function () {
      showScreen('screen-dashboard');
      window.scrollTo(0, dashScroll);
    });
    actions.appendChild(start);
    actions.appendChild(back);
    root.appendChild(actions);
  }

  function setupBrand() {
    document.getElementById('brand').addEventListener('click', function () {
      if (getProfile().name) {
        renderDashboard();
        showScreen('screen-dashboard');
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    var missing = missingFiles();
    if (missing.length) {
      showError(missing);
      return;
    }

    buildAgeGrid();
    setupName();
    setupDashboard();
    setupBrand();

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
