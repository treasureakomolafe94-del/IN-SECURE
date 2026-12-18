/* In Secure: matching engine.
   Turns messy text into a ranked list of the 20 concerns and picks the best next question.
   It never writes advice. All wording shown to people comes from the data files.
   Used by app.js in the browser (window.IS_MATCH) and by tests/run.js in Node. */
(function (root) {
  'use strict';

  var STOP = {
    a: 1, an: 1, the: 1, my: 1, me: 1, i: 1, is: 1, are: 1, am: 1, it: 1, its: 1, on: 1, in: 1, of: 1,
    to: 1, and: 1, have: 1, has: 1, had: 1, with: 1, for: 1, at: 1, was: 1, be: 1, been: 1, im: 1,
    dey: 1, don: 1, na: 1, de: 1, da: 1, ive: 1, that: 1, this: 1, when: 1, very: 1, so: 1
  };
  var NEG = { no: 1, not: 1, without: 1, never: 1, dont: 1, doesnt: 1, didnt: 1, havent: 1, hasnt: 1, isnt: 1, nor: 1 };

  var DATA = null;
  var IDX = null;
  var VOCAB = {};

  /* ---------- Text helpers ---------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u2019']/g, '')
      .replace(/colour/g, 'color').replace(/odour/g, 'odor')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  // Very light stemming so "bump" = "bumps", "pimples" = "pimple", "shaving" = "shave".
  function stem(w) {
    if (w.length <= 3) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2);
    if (/[^s]s$/.test(w)) w = w.slice(0, -1);
    if (w.length > 5 && /ing$/.test(w)) w = w.slice(0, -3);
    if (w.length > 4 && /e$/.test(w)) w = w.slice(0, -1);
    return w;
  }

  // Edit distance where swapping two neighbouring letters counts as one change.
  function osa(a, b) {
    var al = a.length, bl = b.length, d = [], i, j;
    for (i = 0; i <= al; i++) { d[i] = [i]; }
    for (j = 0; j <= bl; j++) { d[0][j] = j; }
    for (i = 1; i <= al; i++) {
      for (j = 1; j <= bl; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[al][bl];
  }

  function tokenize(text) {
    var raw = norm(text);
    if (!raw) return [];
    return raw.split(' ').map(function (w) { return { raw: w, s: stem(w) }; });
  }

  function phraseWords(text) {
    return norm(text).split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem);
  }

  function tokMatches(tok, w) {
    if (tok.s === w) return true;
    // Typo tolerance for longer words only, and never for a word the app already knows.
    return tok.s.length >= 6 && w.length >= 6 && !VOCAB[tok.s] && osa(tok.s, w) <= 1;
  }

  // Finds the words of a phrase close together in the text (any order, a few filler words allowed).
  function findSpan(toks, words) {
    var n = words.length, i;
    if (n === 1) {
      for (i = 0; i < toks.length; i++) if (tokMatches(toks[i], words[0])) return { start: i, end: i };
      return null;
    }
    var pos = words.map(function (w) {
      var a = [];
      toks.forEach(function (t, k) { if (tokMatches(t, w)) a.push(k); });
      return a;
    });
    for (i = 0; i < pos.length; i++) if (!pos[i].length) return null;
    var maxSpan = n + 4, best = null;
    function rec(k, used, lo, hi) {
      if (best) return;
      if (k === n) { best = { start: lo, end: hi }; return; }
      for (var j = 0; j < pos[k].length; j++) {
        var p = pos[k][j];
        if (used.indexOf(p) !== -1) continue;
        var nlo = Math.min(lo, p), nhi = Math.max(hi, p);
        if (nhi - nlo + 1 > maxSpan) continue;
        rec(k + 1, used.concat(p), nlo, nhi);
      }
    }
    rec(0, [], 1e9, -1);
    return best;
  }

  function negated(toks, span) {
    for (var i = Math.max(0, span.start - 2); i < span.start; i++) if (NEG[toks[i].raw]) return true;
    return false;
  }

  /* ---------- Index built once from the data files ---------- */
  function cfg() { return (DATA && DATA.config && DATA.config.matching) || {}; }

  function init(data) {
    DATA = data;
    IDX = null;
    VOCAB = {};
    buildIndex();
  }

  function buildIndex() {
    var kw = cfg().keywordWeight || 1.5;
    var phrases = [], tagPhrases = [];
    function addPhrase(cid, text, w) {
      var words = phraseWords(text);
      if (!words.length) return;
      words.forEach(function (x) { VOCAB[x] = 1; });
      phrases.push({ cid: String(cid), words: words, w: w });
    }
    (DATA.concerns || []).forEach(function (c) {
      (c.keywords || []).forEach(function (k) { addPhrase(c.id, k, kw); });
    });
    var pb = DATA.phrases || {};
    Object.keys(pb).forEach(function (cid) {
      (pb[cid] || []).forEach(function (e) { addPhrase(cid, e[0], Number(e[1]) || 2); });
    });
    (DATA.tags || []).forEach(function (t) {
      (t.aliases || []).forEach(function (a) {
        var words = phraseWords(a);
        if (!words.length) return;
        words.forEach(function (x) { VOCAB[x] = 1; });
        tagPhrases.push({ id: t.id, words: words });
      });
    });
    var oos = [];
    (DATA.outOfScopePhrases || []).forEach(function (p) {
      var words = phraseWords(p);
      if (words.length) { words.forEach(function (x) { VOCAB[x] = 1; }); oos.push(words); }
    });
    var areaPhrases = [];
    var aw = DATA.areaWords || {};
    Object.keys(aw).forEach(function (area) {
      (aw[area] || []).forEach(function (w) {
        var words = phraseWords(w);
        if (!words.length) return;
        words.forEach(function (x) { VOCAB[x] = 1; });
        areaPhrases.push({ area: area, words: words });
      });
    });
    IDX = { phrases: phrases, tagPhrases: tagPhrases, oos: oos, areaPhrases: areaPhrases };
  }

  /* ---------- Reading the text ---------- */
  // Tags found in the text using forgiving matching (plurals, typos, word order, filler words).
  function localTags(text) {
    var toks = tokenize(text), out = {};
    IDX.tagPhrases.forEach(function (tp) {
      if (out[tp.id]) return;
      var span = findSpan(toks, tp.words);
      if (span && !negated(toks, span)) out[tp.id] = 1;
    });
    return out;
  }

  // Body areas named in the text, such as face, limbs or back_chest. Empty when the text names none.
  function localAreas(text) {
    var toks = tokenize(text), out = {};
    IDX.areaPhrases.forEach(function (ap) {
      if (out[ap.area]) return;
      if (findSpan(toks, ap.words)) out[ap.area] = 1;
    });
    return out;
  }

  function localOutOfScope(text) {
    var toks = tokenize(text);
    return IDX.oos.some(function (words) { return !!findSpan(toks, words); });
  }

  function phraseHits(toks) {
    var hits = {};
    IDX.phrases.forEach(function (p) {
      var span = findSpan(toks, p.words);
      if (!span || negated(toks, span)) return;
      (hits[p.cid] = hits[p.cid] || []).push(p.w);
    });
    return hits;
  }

  function newState(text) {
    return { text: text || '', tags: {}, areas: {}, aiConcerns: {}, boosts: {}, subs: {}, asked: [], outOfScope: false };
  }

  function hasKeys(o) { return !!o && Object.keys(o).length > 0; }

  // True when the person named no area, the concern fits any area, or one named area is where it shows up.
  function fitsArea(id, areas) {
    if (!hasKeys(areas)) return true;
    var allowed = ((DATA.concernAreas || {})[id]);
    if (!allowed || !allowed.length) return true;
    return allowed.some(function (a) { return !!areas[a]; });
  }

  /* ---------- Scoring: all concerns, every time, no strong-tag gate ---------- */
  function scoreConcerns(m) {
    var c = cfg();
    var hits = phraseHits(tokenize(m.text));
    var list = (DATA.concerns || []).map(function (concern) {
      var id = String(concern.id), w = concern.tagWeights || {}, tagScore = 0, phraseScore = 0;
      Object.keys(m.tags).forEach(function (t) { if (w[t] && m.tags[t] > 0) tagScore += w[t] * m.tags[t]; });
      var ph = (hits[id] || []).slice().sort(function (a, b) { return b - a; });
      if (ph.length) {
        phraseScore = ph[0];
        for (var i = 1; i < ph.length; i++) phraseScore += 0.5 * ph[i];
        phraseScore = Math.min(phraseScore, c.phraseCap || 6);
      }
      // Tags and phrases often come from the same words, so the weaker one only adds a little.
      var s = Math.max(tagScore, phraseScore) + (c.overlapShare || 0.4) * Math.min(tagScore, phraseScore);
      s += (m.aiConcerns[id] || 0) * (c.aiWeight || 5);
      // A concern that does not appear in the body area the person named is a poor fit, however many words match.
      var mismatch = !fitsArea(id, m.areas);
      if (mismatch) s *= (c.areaPenalty || 0.35);
      s += (m.boosts[id] || 0) + (m.boosts['group:' + concern.group] || 0);
      s -= (m.subs[id] || 0);
      return { concern: concern, score: Math.max(0, Math.round(s * 100) / 100), areaMismatch: mismatch };
    });
    list.sort(function (a, b) { return b.score - a.score; });
    var total = list.reduce(function (t, x) { return t + x.score; }, 0);
    list.forEach(function (x) { x.share = total ? x.score / total : 0; });
    return list;
  }

  function isStrong(ranked) {
    var c = cfg(), top = ranked[0], second = ranked[1];
    return !!top && !top.areaMismatch && top.score >= c.strongScore && (!second || second.score <= c.leadRatio * top.score);
  }

  /* ---------- Picking the question that best separates the leaders ---------- */
  function optionDelta(opt, concern) {
    var id = String(concern.id), w = concern.tagWeights || {}, d = 0;
    var add = opt.add || {};
    Object.keys(add).forEach(function (t) { if (w[t] && Number(add[t]) > 0) d += w[t] * Number(add[t]); });
    var b = opt.boost || {};
    d += (Number(b[id]) || 0) + (Number(b['group:' + concern.group]) || 0);
    d -= (Number((opt.sub || {})[id]) || 0);
    return d;
  }

  function questionValue(q, cands) {
    var leaders = {}, gaps = [];
    (q.options || []).forEach(function (opt) {
      var best = -1, bs = -1e9;
      cands.forEach(function (x, i) {
        var s = x.score + optionDelta(opt, x.concern);
        if (s > bs) { bs = s; best = i; }
      });
      leaders[best] = 1;
      var d0 = optionDelta(opt, cands[0].concern);
      var d1 = cands[1] ? optionDelta(opt, cands[1].concern) : 0;
      gaps.push(d0 - d1);
    });
    var spread = Math.max.apply(null, gaps) - Math.min.apply(null, gaps);
    if (spread <= 0 && Object.keys(leaders).length < 2) return 0;
    return Object.keys(leaders).length * 10 + spread;
  }

  function hasAnyTag(m, list) {
    return (list || []).some(function (t) { return m.tags[t] > 0; });
  }

  // A question is only asked when it makes sense for what the person actually wrote.
  function eligible(q, m) {
    if (m.asked.indexOf(q.id) !== -1 || !Array.isArray(q.options) || !q.options.length) return false;
    if (q.skipIfArea && hasKeys(m.areas)) return false;
    if (q.skipIfTags && hasAnyTag(m, q.skipIfTags)) return false;
    if (q.needs && !hasAnyTag(m, q.needs)) return false;
    if (q.areasAny && hasKeys(m.areas) && !q.areasAny.some(function (a) { return !!m.areas[a]; })) return false;
    return true;
  }

  function pickStarter(m) {
    var qs = DATA.questions || [], ids = cfg().starterQuestions || [];
    for (var i = 0; i < ids.length; i++) {
      var s = qs.filter(function (q) { return q.id === ids[i] && eligible(q, m); })[0];
      if (s) return s;
    }
    return null;
  }

  function pickQuestion(m, ranked) {
    var qs = DATA.questions || [];
    var top = ranked[0] ? ranked[0].score : 0;
    // Little evidence: ask a broad question about what they see, instead of splitting hairs between weak guesses.
    if (top < (cfg().weakScore || 1.5)) {
      var s0 = pickStarter(m);
      if (s0) return s0;
    }
    if (top <= 0) return null;
    var cands = ranked.filter(function (x) { return x.score >= 0.4 * top; }).slice(0, 5);
    var candIds = cands.map(function (x) { return String(x.concern.id); });
    var best = null, bestV = 0;
    qs.forEach(function (q) {
      if (!eligible(q, m)) return;
      var rel = (q.relevantTo || []).map(String);
      if (!rel.some(function (r) { return candIds.indexOf(r) !== -1; })) return;
      var v = questionValue(q, cands);
      if (v > bestV) { bestV = v; best = q; }
    });
    return best;
  }

  // Apply a tapped answer to the running state.
  function applyAnswer(m, q, opt) {
    var add = opt.add || {};
    Object.keys(add).forEach(function (t) {
      var v = Number(add[t]);
      if (v > 0) m.tags[t] = Math.max(m.tags[t] || 0, v);
    });
    var b = opt.boost || {};
    Object.keys(b).forEach(function (k) { m.boosts[k] = (m.boosts[k] || 0) + Number(b[k]); });
    var sb = opt.sub || {};
    Object.keys(sb).forEach(function (k) { m.subs[k] = (m.subs[k] || 0) + Number(sb[k]); });
    m.asked.push(q.id);
  }

  // True when the person describes something this app does not cover and nothing strong matched.
  function isOutOfScope(m, ranked) {
    return !!m.outOfScope && m.asked.length === 0 && ranked[0].score < cfg().strongScore;
  }

  // True when there was something to go on, but after the questions nothing fits well enough to show.
  function isLost(m, ranked) {
    var top = ranked[0] ? ranked[0].score : 0;
    // "Had something to go on": a symptom word was read, or the score was never zero. Pure vagueness ("help") is not lost.
    var heard = Object.keys(m.tags).some(function (t) { return m.tags[t] > 0; });
    return top < cfg().weakScore && (top >= 0.5 || heard || !!m.outOfScope);
  }

  // Decide what to show: 'strong', 'weak' or 'none', plus the cards.
  function shape(ranked) {
    var c = cfg(), top = ranked[0];
    if (top.score >= c.strongScore && !top.areaMismatch) {
      return {
        mode: 'strong',
        items: [top].concat(ranked.slice(1, 3).filter(function (x) {
          return x.score >= c.alsoPossibleRatio * top.score && x.score >= c.weakScore;
        }))
      };
    }
    if (top.score >= c.weakScore) {
      return {
        mode: 'weak',
        items: ranked.slice(0, 3).filter(function (x) { return x.score >= Math.max(1, 0.4 * top.score); })
      };
    }
    var pop = (c.popularIds || []).map(String);
    var items = pop.map(function (id) {
      return ranked.filter(function (x) { return String(x.concern.id) === id; })[0];
    }).filter(Boolean);
    return { mode: 'none', items: items.length ? items : ranked.slice(0, 3) };
  }

  var api = {
    init: init, norm: norm, stem: stem, tokenize: tokenize,
    localTags: localTags, localAreas: localAreas, localOutOfScope: localOutOfScope, isLost: isLost,
    newState: newState, scoreConcerns: scoreConcerns, isOutOfScope: isOutOfScope, isStrong: isStrong,
    pickQuestion: pickQuestion, applyAnswer: applyAnswer, shape: shape, optionDelta: optionDelta
  };
  root.IS_MATCH = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
