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

    // Matching engine comes in a later step.
    document.getElementById('describe-continue').addEventListener('click', function () {
      /* placeholder */
    });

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
