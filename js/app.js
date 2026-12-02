/* Wegweiser Deutsch — app engine.
   Course content lives in js/data/*.js (window.COURSE). Progress is stored in localStorage. */
(function () {
  'use strict';

  /* ================= course index ================= */
  const C = window.COURSE;
  const LEVELS = C.levels;
  const UNITS = [];
  LEVELS.forEach((L, li) => {
    L.li = li;
    L.units.forEach((u, ui) => { u.id = L.id + '-' + (ui + 1); u.L = L; u.li = li; u.ui = ui; u.gi = UNITS.length; UNITS.push(u); });
  });
  const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
  const LESSONS = [
    { name: 'Words I', desc: 'New vocabulary with audio, gender and recall' },
    { name: 'Words II', desc: 'Second half of the vocabulary' },
    { name: 'Grammar', desc: 'Explanation, then targeted drills' },
    { name: 'Sentences', desc: 'Build, translate, listen and speak' },
    { name: 'Unit check', desc: 'Mixed test, 70% to complete the unit' },
  ];
  const WORDS_TARGET = { a1: 30, a2: 50, b1: 90, b2: 150, c1: 200 };
  const HOURS = { a1: 80, a2: 200, b1: 380, b2: 580, c1: 800 }; // cumulative guided hours (approx., Goethe/Cambridge guidance)

  /* ================= helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const pick = a => a[Math.random() * a.length | 0];
  const alts = s => String(s).split('|').map(x => x.trim());
  const first = s => alts(s)[0];
  const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
  const pad = n => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
  const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d); };

  const ICON = {
    speaker: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M19 11a7 7 0 0 1-14 0"/><path d="M12 18v3"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 2 2 0-3 1-5 1-7z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>',
    review: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/>',
    stats: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5 2"/><path d="M10 9a2 2 0 0 1 4 0"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };
  const icon = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  /* ================= state ================= */
  const KEY = 'wegweiser-deutsch-v1';
  const fresh = () => ({
    xp: 0, streak: 0, lastActive: null, goal: 20, days: {}, done: {}, srs: {}, exams: {}, placed: null,
    freeNav: false, rate: 0.95, voice: '', speakMode: 'auto', minutes: 0, writing: {}, theme: '',
  });
  let S = load();
  function load() {
    try { const raw = localStorage.getItem(KEY); return Object.assign(fresh(), raw ? JSON.parse(raw) : {}); }
    catch (e) { return fresh(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }
  function applyTheme() { if (S.theme) document.documentElement.setAttribute('data-theme', S.theme); else document.documentElement.removeAttribute('data-theme'); }

  function addXp(n) {
    const t = dateKey();
    if (S.lastActive !== t) { S.streak = S.lastActive === yesterdayKey() ? S.streak + 1 : 1; S.lastActive = t; }
    S.xp += n; S.days[t] = (S.days[t] || 0) + n; save();
  }
  const streakNow = () => (S.lastActive === dateKey() || S.lastActive === yesterdayKey()) ? S.streak : 0;
  const todayXp = () => S.days[dateKey()] || 0;

  const isDone = (u, k) => S.done[u.id + ':' + k] != null;
  const unitDone = u => isDone(u, 4);
  function levelOpen(li) {
    if (S.freeNav || li === 0) return true;
    if (S.placed != null && li <= S.placed) return true;
    return !!S.exams[LEVELS[li - 1].id];
  }
  function unitOpen(u) {
    if (!levelOpen(u.li)) return false;
    if (S.freeNav || u.ui === 0) return true;
    return unitDone(u.L.units[u.ui - 1]);
  }
  function lessonOpen(u, k) { return unitOpen(u) && (S.freeNav || k === 0 || isDone(u, k - 1)); }
  function nextLesson() {
    for (const u of UNITS) {
      if (!levelOpen(u.li)) continue;
      for (let k = 0; k < 5; k++) if (!isDone(u, k) && lessonOpen(u, k)) return { u, k };
    }
    return null;
  }
  function levelProgress(L) {
    let d = 0; L.units.forEach(u => { for (let k = 0; k < 5; k++) if (isDone(u, k)) d++; });
    return d / (L.units.length * 5);
  }

  /* ================= SRS (SM-2 style) ================= */
  function srsAdd(id) { if (!S.srs[id]) S.srs[id] = { reps: 0, ease: 2.5, ivl: 0, due: dayNum() + 1, lapses: 0 }; }
  function srsGrade(id, ok) {
    const t = dayNum();
    const c = S.srs[id] || { reps: 0, ease: 2.5, ivl: 0, due: t, lapses: 0 };
    if (ok) {
      c.reps++;
      c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(Math.max(c.ivl, 1) * c.ease);
      c.ease = Math.min(3, c.ease + 0.05);
      c.due = t + c.ivl;
    } else {
      c.reps = 0; c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); c.ivl = 0; c.due = t + 1;
    }
    S.srs[id] = c;
  }
  function dueIds() {
    const t = dayNum();
    return Object.keys(S.srs).filter(id => S.srs[id].due <= t && resolve(id)).sort((a, b) => S.srs[a].due - S.srs[b].due);
  }
  function resolve(id) {
    const [k, uid, i] = id.split('|'); const u = UNIT[uid]; if (!u) return null;
    const arr = k === 'v' ? u.vocab : k === 's' ? u.sentences : u.drills;
    return arr && arr[+i] ? { k, u, i: +i } : null;
  }

  /* ================= text matching ================= */
  function canon(s) {
    return String(s).toLowerCase().replace(/[„“”"‚‘’'«»]/g, '').replace(/[.,!?;:()…–—\-/]/g, ' ')
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim();
  }
  const bare = s => canon(s).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
  const words = s => String(s).replace(/[„“”"‚‘«».,!?;:()…–—]/g, ' ').split(/\s+/).filter(Boolean);
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = range(0, n + 1), cur = new Array(n + 1);
    for (let i = 1; i <= m; i++) { cur[0] = i; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); [prev, cur] = [cur, prev]; }
    return prev[n];
  }
  const GRAM_WORDS = new Set('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner mein meine meinen meinem meiner dein deine sein seine ihr ihre ich du er sie es wir ihr mich mir dich dir sich uns euch ihn ihm ihnen'.split(' '));
  function judge(input, answers, opt = {}) {
    const inp = canon(input);
    if (!inp) return { ok: false };
    for (const a of answers) {
      if (canon(a) === inp) {
        // capitalisation hint (ignore the first word)
        const wi = words(input), wa = words(a);
        let note = '';
        if (wi.length === wa.length) for (let i = 1; i < wa.length; i++) {
          if (wi[i] !== wa[i] && wi[i].toLowerCase() === wa[i].toLowerCase() && /^[A-ZÄÖÜ]/.test(wa[i]) && !/^[A-ZÄÖÜ]/.test(wi[i])) { note = `Capitalise nouns: <b>${esc(wa[i])}</b>.`; break; }
        }
        return { ok: true, note };
      }
    }
    for (const a of answers) if (bare(a) === bare(input)) return { ok: true, note: `Watch the umlauts: <b>${esc(a)}</b>` };
    if (opt.typo !== false) {
      for (const a of answers) {
        const A = canon(a).split(' '), I = inp.split(' ');
        if (A.length !== I.length) continue;
        const diff = range(0, A.length).filter(i => A[i] !== I[i]);
        if (diff.length === 1) {
          const e = A[diff[0]], g = I[diff[0]];
          if (e.length >= 5 && !GRAM_WORDS.has(e) && lev(e, g) === 1 && e.slice(-2) === g.slice(-2)) return { ok: true, note: `Small typo — correct spelling: <b>${esc(a)}</b>` };
        }
      }
    }
    return { ok: false };
  }
  const similarity = (a, b) => { a = canon(a); b = canon(b); const m = Math.max(a.length, b.length) || 1; return 1 - lev(a, b) / m; };

  /* ================= vocabulary parsing ================= */
  function parseV(entry) {
    const [de, en, ex] = entry;
    const plOnly = /\(Pl\.\)/.test(de);
    const base = de.replace(/\s*\([^)]*\)/g, '').split(',')[0].trim();
    const m = base.match(/^(der|die|das)\s+(.+)$/);
    return { de, en, ex, base, gender: m && !plOnly ? m[1] : null, noun: m ? m[2] : null, isNoun: !!m, plOnly };
  }
  function fmtDe(v, withExtra = true) {
    let html;
    if (v.isNoun) {
      const g = v.plOnly ? 'die' : v.gender;
      const rest = v.de.slice(g.length + 1);
      html = `<span class="art g-${v.plOnly ? 'die' : g}">${g}</span> ${esc(withExtra ? rest : v.noun)}`;
    } else html = esc(withExtra ? v.de : v.base);
    return html;
  }
  const enShow = s => alts(s).join(' / ');
  // "der Tisch, -e" → "Tische"; "das Haus, ¨-er" → "Häuser"; "das Museum, Museen" → "Museen"
  const UML = { a: 'ä', o: 'ö', u: 'ü', au: 'äu', A: 'Ä', O: 'Ö', U: 'Ü', Au: 'Äu' };
  function pluralOf(v) {
    if (!v.isNoun || v.plOnly) return null;
    const m = v.de.replace(/\s*\([^)]*\)/g, '').match(/,\s*(\S+)\s*$/);
    if (!m) return null;
    let suf = m[1], n = v.noun;
    if (!/^[-¨]/.test(suf)) return suf;
    if (suf[0] === '¨') { n = n.replace(/(au|Au|a|o|u|A|O|U)(?=[^aouäöüAOU]*$)/, x => UML[x]); suf = suf.slice(1); }
    return n + suf.replace(/^-/, '');
  }
  const levelVocab = {};
  function vocabPool(li) {
    if (!levelVocab[li]) levelVocab[li] = LEVELS[li].units.flatMap(u => u.vocab.map(parseV));
    return levelVocab[li];
  }
  function distract(v, li, n, field) {
    const pool = vocabPool(li).filter(x => x.base !== v.base && first(x.en) !== first(v.en));
    const same = pool.filter(x => x.isNoun === v.isNoun);
    const src = same.length >= n ? same : pool;
    const seen = new Set([field === 'en' ? first(v.en) : v.base]);
    const out = [];
    for (const x of shuffle(src)) { const val = field === 'en' ? first(x.en) : x.base; if (!seen.has(val)) { seen.add(val); out.push(val); } if (out.length >= n) break; }
    return out;
  }

  /* ================= speech ================= */
  const TTS = {
    ok: 'speechSynthesis' in window, voices: [], voice: null,
    init() {
      if (!this.ok) return;
      const pickV = () => {
        this.voices = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('de'));
        this.voice = this.voices.find(v => v.name === S.voice) || this.voices.find(v => /google|premium|enhanced|natural|neural/i.test(v.name)) || this.voices[0] || null;
      };
      pickV(); try { speechSynthesis.addEventListener('voiceschanged', pickV); } catch (e) { speechSynthesis.onvoiceschanged = pickV; }
    },
    say(text, rate) {
      if (!this.ok || !text) return;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text).replace(/\s*\([^)]*\)/g, '').replace(/___/g, '…'));
        u.lang = 'de-DE'; if (this.voice) u.voice = this.voice; u.rate = rate || S.rate;
        speechSynthesis.speak(u);
      } catch (e) { /* ignore */ }
    },
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let micBlocked = false;
  const canRecognise = () => !!SR && !micBlocked && S.speakMode !== 'self';
  function recognise() {
    return new Promise((resolve, reject) => {
      let done = false;
      const r = new SR(); r.lang = 'de-DE'; r.interimResults = false; r.maxAlternatives = 5;
      r.onresult = e => { done = true; resolve(Array.from(e.results[0]).map(a => a.transcript)); };
      r.onerror = e => { done = true; reject(e.error || 'error'); };
      r.onend = () => { if (!done) resolve([]); };
      try { r.start(); } catch (e) { reject('start'); }
    });
  }
  const sayBtn = (text, cls = '', label = 'Play audio') => TTS.ok ? `<button class="iconbtn ${cls}" data-act="say" data-say="${esc(text)}" aria-label="${label}">${icon('speaker', cls.includes('sm') ? 16 : cls.includes('lg') ? 30 : 20)}</button>` : '';

  /* ================= exercise builders ================= */
  const EX = {
    intro: x => ({ type: 'intro', id: x.id, v: x.v }),
    mc: (x, li) => ({ type: 'mc', id: x.id, kicker: 'What does this mean?', de: x.v, answer: first(x.v.en), accept: alts(x.v.en), options: shuffle([first(x.v.en), ...distract(x.v, li, 3, 'en')]) }),
    mcRev: (x, li) => ({ type: 'mc', id: x.id, kicker: 'Choose the German', en: enShow(x.v.en), answer: x.v.base, accept: [x.v.base], options: shuffle([x.v.base, ...distract(x.v, li, 3, 'de')]), sayOpt: true }),
    listen: (x, li) => TTS.ok ? ({ type: 'mc', id: x.id, kicker: 'What do you hear?', audio: x.v.base, answer: x.v.base, accept: [x.v.base], options: shuffle([x.v.base, ...distract(x.v, li, 3, 'de')]) }) : EX.mcRev(x, li),
    gender: x => ({ type: 'gender', id: x.id, v: x.v, answer: x.v.gender }),
    typeV: x => ({ type: 'typeV', id: x.id, v: x.v, answer: x.v.base }),
    match: xs => ({ type: 'match', pairs: shuffle(xs).map(x => ({ de: x.v.base, en: first(x.v.en) })) }),
    build: (s, pool) => {
      const de = alts(s.s[0]), toks = words(de[0]);
      const extra = sample([...new Set(pool.flatMap(p => words(first(p[0]))))].filter(w => !toks.map(t => t.toLowerCase()).includes(w.toLowerCase())), Math.min(4, Math.ceil(toks.length / 2)));
      return { type: 'build', id: s.id, kicker: 'Translate into German', en: first(s.s[1]), lang: 'de', accept: de, tiles: shuffle([...toks, ...extra]) };
    },
    buildEn: (s, pool) => {
      const en = alts(s.s[1]), toks = words(en[0]);
      const extra = sample([...new Set(pool.flatMap(p => words(first(p[1]))))].filter(w => !toks.map(t => t.toLowerCase()).includes(w.toLowerCase())), Math.min(3, Math.ceil(toks.length / 2)));
      return { type: 'build', id: s.id, kicker: 'Translate into English', de: first(s.s[0]), lang: 'en', accept: en, tiles: shuffle([...toks, ...extra]) };
    },
    translate: s => ({ type: 'write', id: s.id, kicker: 'Write this in German', en: first(s.s[1]), accept: alts(s.s[0]) }),
    dictation: s => TTS.ok ? ({ type: 'dictation', id: s.id, audio: first(s.s[0]), en: first(s.s[1]), accept: alts(s.s[0]) }) : EX.translate(s),
    speak: s => ({ type: 'speak', id: s.id, de: first(s.s[0]), en: first(s.s[1]) }),
    gap: (d, typed) => {
      const [q, ans, wrong, why] = d.d;
      return typed
        ? { type: 'gapT', id: d.id, q, accept: alts(ans), why, hint: d.hint }
        : { type: 'gap', id: d.id, q, answer: first(ans), accept: alts(ans), options: shuffle([first(ans), ...wrong]), why };
    },
    explain: (title, html) => ({ type: 'explain', title, html }),
    rq: (passage, q) => ({ type: 'rq', passage, q: q[0], answer: q[1], accept: [q[1]], options: shuffle([q[1], ...q[2]]) }),
  };

  const vItem = (u, i) => ({ id: `v|${u.id}|${i}`, v: parseV(u.vocab[i]), u });
  const sItem = (u, i) => ({ id: `s|${u.id}|${i}`, s: u.sentences[i], u });
  const dItem = (u, i) => ({ id: `d|${u.id}|${i}`, d: u.drills[i], u });

  function vocabLesson(u, a, b) {
    const vs = range(a, b).map(i => vItem(u, i));
    const q = [];
    for (let g = 0; g < vs.length; g += 4) {
      const grp = vs.slice(g, g + 4);
      grp.forEach(x => q.push(EX.intro(x)));
      const pr = [];
      grp.forEach(x => { pr.push(EX.mc(x, u.li)); pr.push(x.v.gender ? EX.gender(x) : EX.listen(x, u.li)); });
      q.push(...shuffle(pr));
    }
    if (vs.length >= 3) q.push(EX.match(sample(vs, Math.min(5, vs.length))));
    shuffle(vs).forEach((x, i) => q.push(i % 3 === 2 ? EX.mcRev(x, u.li) : EX.typeV(x)));
    return { queue: q, items: vs.map(x => x.id) };
  }
  function grammarLesson(u) {
    const parts = u.grammar.html.split('<!--split-->');
    const q = parts.map((h, i) => EX.explain(i ? u.grammar.title + ' (cont.)' : u.grammar.title, h));
    const ds = u.drills.map((_, i) => dItem(u, i));
    shuffle(ds).forEach(d => q.push(EX.gap(d, false)));
    sample(ds, Math.ceil(ds.length / 2)).forEach(d => q.push(EX.gap(d, true)));
    return { queue: q, items: ds.map(d => d.id) };
  }
  function sentenceLesson(u) {
    const ss = shuffle(u.sentences.map((_, i) => sItem(u, i)));
    const pool = u.sentences;
    const q = ss.map((s, i) => {
      const r = i % 10;
      if (r < 4) return EX.build(s, pool);
      if (r < 6) return EX.buildEn(s, pool);
      if (r < 8) return EX.translate(s);
      if (r === 8) return EX.dictation(s);
      return EX.speak(s);
    });
    return { queue: q, items: ss.map(s => s.id) };
  }
  function unitCheck(u) {
    const q = [];
    sample(u.vocab.map((_, i) => vItem(u, i)), 5).forEach(x => q.push(x.v.gender && Math.random() < .3 ? EX.gender(x) : EX.typeV(x)));
    sample(u.drills.map((_, i) => dItem(u, i)), 5).forEach(d => q.push(EX.gap(d, true)));
    const ss = sample(u.sentences.map((_, i) => sItem(u, i)), 5);
    ss.slice(0, 3).forEach(s => q.push(EX.translate(s)));
    ss.slice(3).forEach(s => q.push(EX.dictation(s)));
    return { queue: shuffle(q), items: [] };
  }

  function startLesson(u, k) {
    if (!lessonOpen(u, k)) { toast('Finish the previous lesson first.'); return; }
    const built = [() => vocabLesson(u, 0, Math.ceil(u.vocab.length / 2)), () => vocabLesson(u, Math.ceil(u.vocab.length / 2), u.vocab.length), () => grammarLesson(u), () => sentenceLesson(u), () => unitCheck(u)][k]();
    startSession({
      title: `${u.L.name} · ${u.title} · ${LESSONS[k].name}`, queue: built.queue, requeue: k !== 4, srs: false,
      color: u.L.id,
      onDone: r => {
        const pass = k !== 4 || r.acc >= 0.7;
        if (pass) {
          S.done[u.id + ':' + k] = Math.max(S.done[u.id + ':' + k] || 0, Math.round(r.acc * 100));
          built.items.forEach(srsAdd);
          if (k === 4) u.vocab.forEach((_, i) => srsAdd(`v|${u.id}|${i}`));
        }
        save();
        return k === 4 ? { pass, msg: pass ? 'Unit complete. The next unit is open.' : 'You need 70% to complete the unit. Review the grammar notes and try again.' } : null;
      },
    });
  }
  function startPractice(u) {
    const q = [];
    sample(u.vocab.map((_, i) => vItem(u, i)), 6).forEach(x => q.push(pick([EX.mc, EX.mcRev, EX.typeV])(x, u.li)));
    sample(u.drills.map((_, i) => dItem(u, i)), 5).forEach(d => q.push(EX.gap(d, Math.random() < .5)));
    sample(u.sentences.map((_, i) => sItem(u, i)), 4).forEach(s => q.push(pick([EX.build, EX.translate, EX.dictation])(s, u.sentences)));
    startSession({ title: `Practice · ${u.title}`, queue: shuffle(q), requeue: true });
  }

  function reviewEx(id) {
    const r = resolve(id); if (!r) return null;
    const c = S.srs[id] || { reps: 0 };
    const { u, i } = r;
    if (r.k === 'v') {
      const x = vItem(u, i);
      if (c.reps < 1) return pick([EX.mc, EX.listen])(x, u.li);
      if (c.reps < 3) return x.v.gender && Math.random() < .4 ? EX.gender(x) : EX.mcRev(x, u.li);
      return EX.typeV(x);
    }
    if (r.k === 's') { const s = sItem(u, i); return c.reps < 2 ? EX.build(s, u.sentences) : pick([EX.translate, EX.dictation])(s); }
    return EX.gap(dItem(u, i), c.reps >= 2);
  }
  function startReview(mode = 'due') {
    let ids;
    const all = Object.keys(S.srs).filter(resolve);
    if (mode === 'due') ids = dueIds().slice(0, 20);
    else if (mode === 'hard') ids = all.sort((a, b) => S.srs[a].ease - S.srs[b].ease || S.srs[b].lapses - S.srs[a].lapses).slice(0, 15);
    else ids = sample(all, 15);
    if (!ids.length) { toast(mode === 'due' ? 'Nothing is due. Come back tomorrow or do a lesson.' : 'Complete a lesson first.'); return; }
    let q;
    if (mode === 'listen') q = sample(all.filter(id => id[0] === 's'), 10).map(id => { const r = resolve(id); return EX.dictation(sItem(r.u, r.i)); });
    else if (mode === 'speak') q = sample(all.filter(id => id[0] === 's'), 8).map(id => { const r = resolve(id); return EX.speak(sItem(r.u, r.i)); });
    else q = ids.map(reviewEx).filter(Boolean);
    if (!q.length) { toast('Complete a Sentences lesson first.'); return; }
    startSession({ title: { due: 'Daily review', hard: 'Hard items', mix: 'Mixed practice', listen: 'Listening practice', speak: 'Speaking practice' }[mode], queue: shuffle(q), requeue: true, srs: mode === 'due' || mode === 'hard' });
  }

  function startExam(L) {
    if (!levelOpen(L.li)) { toast('This level is locked.'); return; }
    const us = L.units, q = [];
    const ds = us.flatMap(u => u.drills.map((_, i) => dItem(u, i)));
    const vs = us.flatMap(u => u.vocab.map((_, i) => vItem(u, i)));
    const ss = us.flatMap(u => u.sentences.map((_, i) => sItem(u, i)));
    sample(ds, 10).forEach(d => q.push(EX.gap(d, true)));
    sample(vs, 6).forEach(x => q.push(EX.typeV(x)));
    const s4 = sample(ss, 6);
    s4.slice(0, 2).forEach(s => q.push(EX.build(s, L.units[0].sentences)));
    s4.slice(2, 4).forEach(s => q.push(EX.translate(s)));
    s4.slice(4).forEach(s => q.push(EX.dictation(s)));
    const main = shuffle(q);
    const ex = L.exam || {};
    if (ex.reading) ex.reading.qs.forEach(qq => main.push(EX.rq({ title: ex.reading.title, text: ex.reading.text }, qq)));
    if (ex.listening && TTS.ok) ex.listening.qs.forEach(qq => main.push(EX.rq({ title: ex.listening.title, text: ex.listening.text, audio: true }, qq)));
    startSession({
      title: `${L.name} level test`, queue: main, requeue: false, exam: true,
      onDone: r => {
        const pass = r.acc >= 0.8;
        if (pass) S.exams[L.id] = Math.max(S.exams[L.id] || 0, Math.round(r.acc * 100));
        save();
        const nextL = LEVELS[L.li + 1];
        return { pass, msg: pass ? (nextL ? `${L.name} passed. ${nextL.name} is now open.` : 'C1 course test passed. Next step: an official exam (Goethe-Zertifikat C1, telc C1 or TestDaF).') : 'You need 80% to pass. Review the units with the most mistakes, then retake the test.' };
      },
    });
  }

  function startPlacement() {
    let li = 0, before = 0;
    const block = l => sample(LEVELS[l].units.flatMap(u => u.drills.map((_, i) => dItem(u, i))), 6).map(d => EX.gap(d, false));
    startSession({
      title: 'Placement test', queue: block(0), requeue: false, placement: true,
      more: P => {
        const got = P.right - before; before = P.right;
        if (got >= 5 && li < LEVELS.length - 1) { li++; return block(li); }
        P.placedAt = got >= 5 ? li : Math.max(0, li); // level where they should start
        if (got >= 5 && li === LEVELS.length - 1) P.placedAt = li;
        return null;
      },
      onDone: (r, P) => {
        const at = P.placedAt || 0;
        S.placed = at;
        LEVELS.slice(0, at).forEach(L => { if (!S.exams[L.id]) S.exams[L.id] = 'placed'; });
        save();
        return { pass: true, msg: `Recommended start: ${LEVELS[at].name} — ${LEVELS[at].title}. ${at ? 'Earlier levels are open too, for revision.' : ''}` };
      },
    });
  }

  /* ================= player ================= */
  let P = null;
  const playerEl = document.createElement('div');
  playerEl.className = 'player'; playerEl.hidden = true; playerEl.setAttribute('role', 'dialog'); playerEl.setAttribute('aria-modal', 'true');
  document.body.appendChild(playerEl);

  function startSession(o) {
    if (!o.queue || !o.queue.length) { toast('Nothing to practise here yet.'); return; }
    P = Object.assign({ i: 0, right: 0, wrong: 0, graded: new Set(), t0: Date.now(), xp: 0 }, o);
    document.body.classList.add('playing'); playerEl.hidden = false;
    playerEl.innerHTML = `
      <div class="p-top">
        <button class="p-close" data-act="quit" aria-label="Close lesson">${icon('close', 24)}</button>
        <div class="p-bar" role="progressbar" aria-label="Progress"><i style="width:0%"></i></div>
      </div>
      <div class="p-stage"><div class="p-inner" id="stage"></div></div>
      <div class="p-foot" id="foot"></div>`;
    show();
  }
  function quit() {
    if (!P) return;
    try { speechSynthesis.cancel(); } catch (e) { /* noop */ }
    const mins = (Date.now() - P.t0) / 60000; S.minutes += Math.min(mins, 60); save();
    P = null; playerEl.hidden = true; playerEl.innerHTML = ''; document.body.classList.remove('playing'); route();
  }
  function setBar() { const b = $('.p-bar i', playerEl); if (b) b.style.width = Math.round(100 * P.i / P.queue.length) + '%'; }

  function show() {
    if (P.i >= P.queue.length) {
      const more = P.more && P.more(P);
      if (more && more.length) P.queue.push(...more); else return finish();
    }
    P.ex = P.queue[P.i]; P.resp = null; P.checked = false;
    setBar();
    const ex = P.ex, st = $('#stage', playerEl);
    st.innerHTML = (ex._rq ? '<div class="p-retry">Previous mistake</div>' : '') + render(ex);
    mount(ex, st);
    foot();
    const inp = $('input,textarea', st); if (inp && matchMedia('(pointer:fine)').matches) inp.focus();
    if (ex.audio && ex.type !== 'rq') setTimeout(() => TTS.say(ex.audio), 250);
    if (ex.type === 'intro') setTimeout(() => TTS.say(ex.v.base), 250);
  }
  const INFO = new Set(['intro', 'explain']);
  function foot(state, fb) {
    const f = $('#foot', playerEl);
    const ex = P.ex;
    if (INFO.has(ex.type)) { f.className = 'p-foot'; f.innerHTML = `<div class="p-foot-in"><span></span><button class="btn primary" data-act="next">Continue</button></div>`; return; }
    if (!state) {
      const skip = ex.type === 'speak' ? `<button class="btn ghost" data-act="skip">Can't speak now</button>` : (ex.type === 'dictation' || ex.type === 'rq' && ex.passage.audio) ? `<button class="btn ghost" data-act="skip">Can't listen now</button>` : '<span></span>';
      f.className = 'p-foot';
      f.innerHTML = `<div class="p-foot-in">${skip}<button class="btn primary" data-act="check" ${P.resp == null || P.resp === '' ? 'disabled' : ''}>Check</button></div>`;
      return;
    }
    f.className = 'p-foot ' + state;
    f.innerHTML = `<div class="p-foot-in"><div class="fb" role="status">${fb}</div><button class="btn primary" data-act="next">Continue</button></div>`;
    $('[data-act="next"]', f).focus({ preventScroll: true });
  }
  function setResp(v) {
    P.resp = v;
    const b = $('[data-act="check"]', playerEl); if (b) b.disabled = v == null || v === '';
  }

  function render(ex) {
    switch (ex.type) {
      case 'intro': {
        const v = ex.v;
        return `<div class="p-kicker">New ${v.isNoun ? 'noun' : 'word'}</div>
          <div class="wordcard">
            <div class="row">${sayBtn(v.base, 'lg')}<div class="w-de">${fmtDe(v)}</div></div>
            <div class="w-en">${esc(enShow(v.en))}</div>
            ${v.gender ? `<div class="w-note">Gender: <b class="g-${v.gender}">${v.gender}</b> (${{ der: 'masculine', die: 'feminine', das: 'neuter' }[v.gender]})${pluralOf(v) ? ` · Plural: <b>die ${esc(pluralOf(v))}</b>` : ''}. Learn every noun with its article and plural.</div>` : ''}
            ${v.plOnly ? '<div class="w-note">Plural-only noun.</div>' : ''}
            ${v.ex ? `<div class="w-ex">${sayBtn(v.ex, 'sm')}<div><div>${esc(v.ex)}</div></div></div>` : ''}
          </div>`;
      }
      case 'mc': {
        const head = ex.de ? `<div class="prompt">${sayBtn(ex.de.base)}<div class="bubble big">${fmtDe(ex.de, false)}</div></div>`
          : ex.audio ? `<div class="audio-ctl">${sayBtn(ex.audio, 'lg')}<button class="btn small" data-act="say" data-say="${esc(ex.audio)}" data-rate="0.6">Slower</button></div>`
            : `<div class="prompt"><div class="bubble big">${esc(ex.en)}</div></div>`;
        return `<div class="p-kicker">${ex.kicker}</div>${head}
          <div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
      }
      case 'gender':
        return `<div class="p-kicker">Choose the article</div>
          <div class="prompt">${sayBtn(ex.v.base)}<div class="bubble big">___ ${esc(ex.v.noun)}</div></div>
          <div class="hintline">${esc(enShow(ex.v.en))}</div>
          <div class="gender-opts">${['der', 'die', 'das'].map((g, i) => `<button class="opt" data-opt="${g}" data-v="${g}">${g}</button>`).join('')}</div>`;
      case 'typeV':
        return `<div class="p-kicker">Write in German</div>
          <div class="prompt"><div class="bubble big">${esc(enShow(ex.v.en))}</div></div>
          ${ex.v.isNoun ? '<div class="hintline">Include the article (der / die / das).</div>' : ''}
          <div class="typebox"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Your answer">${umlautBar()}</div>`;
      case 'match':
        return `<div class="p-kicker">Match the pairs</div>
          <div class="match"><div class="col">${shuffle(ex.pairs).map(p => `<button class="opt" data-side="de" data-key="${esc(p.de)}">${esc(p.de)}</button>`).join('')}</div>
          <div class="col">${shuffle(ex.pairs).map(p => `<button class="opt" data-side="en" data-key="${esc(p.de)}">${esc(p.en)}</button>`).join('')}</div></div>`;
      case 'build':
        return `<div class="p-kicker">${ex.kicker}</div>
          <div class="prompt">${ex.de ? sayBtn(ex.de) : ''}<div class="bubble de-line">${esc(ex.de || ex.en)}</div></div>
          <div class="answer-area" id="area" aria-label="Your sentence"></div>
          <div class="bank" id="bank">${ex.tiles.map((t, i) => `<button class="tile" data-tile="${i}">${esc(t)}</button>`).join('')}</div>`;
      case 'write':
        return `<div class="p-kicker">${ex.kicker}</div>
          <div class="prompt"><div class="bubble de-line">${esc(ex.en)}</div></div>
          <div class="typebox"><textarea id="ans" lang="de" spellcheck="false" autocapitalize="sentences" aria-label="Your translation" placeholder="Type in German"></textarea>${umlautBar()}</div>`;
      case 'dictation':
        return `<div class="p-kicker">Type what you hear</div>
          <div class="audio-ctl">${sayBtn(ex.audio, 'lg')}<button class="btn small" data-act="say" data-say="${esc(ex.audio)}" data-rate="0.6">Slower</button></div>
          <div class="typebox"><textarea id="ans" lang="de" spellcheck="false" aria-label="Your transcription" placeholder="Type in German"></textarea>${umlautBar()}</div>`;
      case 'speak': {
        const rec = canRecognise();
        return `<div class="p-kicker">Read this aloud</div>
          <div class="prompt">${sayBtn(ex.de)}<div class="bubble de-line">${esc(ex.de)}</div></div>
          <div class="hintline">${esc(ex.en)}</div>
          ${rec ? `<div class="mic"><button class="iconbtn lg" data-act="rec" aria-label="Start speaking">${icon('mic', 30)}</button><div id="heard" class="muted small">Tap the microphone and read the sentence.</div></div>`
            : `<div class="card stack"><b>Shadowing</b><p class="small">Play the audio, then repeat it aloud twice, copying rhythm and melody. Rate yourself honestly.</p>
               <div class="row"><button class="btn" data-act="self" data-v="0">I struggled</button><button class="btn" data-act="self" data-v="1">I said it clearly</button></div></div>`}`;
      }
      case 'gap':
      case 'gapT': {
        const parts = esc(ex.q).split('___');
        const line = parts.join(`<span class="blank" id="blank">${ex.type === 'gap' ? '&nbsp;' : '?'}</span>`);
        return `<div class="p-kicker">Fill in the gap</div>
          <div class="prompt">${sayBtn(ex.q.replace('___', first(ex.accept[0])))}<div class="gapline">${line}</div></div>
          ${ex.type === 'gap'
            ? `<div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>`
            : `<div class="typebox"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Missing word or words">${umlautBar()}</div>`}`;
      }
      case 'explain':
        return `<div class="p-kicker">${esc(ex.title)}</div><div class="card gram">${ex.html}</div>`;
      case 'rq': {
        const p = ex.passage;
        const head = p.audio
          ? `<div class="card stack"><b>${esc(p.title)}</b><div class="audio-ctl">${sayBtn(p.text, 'lg', 'Play recording')}<button class="btn small" data-act="say" data-say="${esc(p.text)}" data-rate="0.75">Slower</button><span class="muted small">Listen, then answer. The transcript appears after you check.</span></div></div>`
          : `<div class="passage"><h4>${esc(p.title)}</h4>${esc(p.text)}</div>`;
        return `<div class="p-kicker">${p.audio ? 'Listening' : 'Reading'}</div>${head}
          <div class="de-line"><b>${esc(ex.q)}</b></div>
          <div class="opts one">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
      }
    }
    return '';
  }
  const umlautBar = () => `<div class="umlauts" aria-label="Special characters">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button type="button" data-ch="${c}" tabindex="-1">${c}</button>`).join('')}</div>`;

  function mount(ex, st) {
    const inp = $('#ans', st);
    if (inp) {
      inp.addEventListener('input', () => setResp(inp.value.trim() ? inp.value : null));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); act('enter'); } });
      $$('[data-ch]', st).forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
      $$('[data-ch]', st).forEach(b => b.addEventListener('click', () => {
        const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s;
        inp.value = inp.value.slice(0, s) + b.dataset.ch + inp.value.slice(e); inp.selectionStart = inp.selectionEnd = s + 1; inp.focus(); setResp(inp.value);
      }));
    }
    $$('.opts .opt, .gender-opts .opt', st).forEach(b => b.addEventListener('click', () => {
      if (P.checked) return;
      $$('.opt', st).forEach(o => o.classList.remove('sel')); b.classList.add('sel'); setResp(b.dataset.opt);
      if (ex.sayOpt) TTS.say(b.dataset.opt);
      const bl = $('#blank', st); if (bl) bl.textContent = b.dataset.opt;
    }));
    if (ex.type === 'build') {
      const area = $('#area', st), bank = $('#bank', st);
      const sync = () => setResp($$('.tile', area).map(t => t.textContent).join(' ') || null);
      bank.addEventListener('click', e => {
        const t = e.target.closest('.tile'); if (!t || P.checked || t.classList.contains('used')) return;
        const c = t.cloneNode(true); c.dataset.from = t.dataset.tile; area.appendChild(c); t.classList.add('used'); sync();
        if (ex.lang === 'de') TTS.say(t.textContent, 1);
      });
      area.addEventListener('click', e => {
        const t = e.target.closest('.tile'); if (!t || P.checked) return;
        $(`[data-tile="${t.dataset.from}"]`, bank).classList.remove('used'); t.remove(); sync();
      });
    }
    if (ex.type === 'match') {
      let selDe = null, mistakes = 0, left = ex.pairs.length;
      $$('.match .opt', st).forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('gone')) return;
        if (b.dataset.side === 'de') { $$('[data-side="de"]', st).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selDe = b; TTS.say(b.dataset.key); return; }
        if (!selDe) { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 300); return; }
        if (b.dataset.key === selDe.dataset.key) {
          b.classList.add('gone', 'right'); selDe.classList.add('gone', 'right'); selDe.classList.remove('sel'); selDe = null; left--;
          if (!left) { P.matchMistakes = mistakes; setResp('done'); act('check'); }
        } else { mistakes++; b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 350); }
      }));
    }
  }

  async function doRec(btn) {
    const heard = $('#heard', playerEl);
    btn.classList.add('rec'); heard.textContent = 'Listening…';
    try {
      const res = await recognise();
      btn.classList.remove('rec');
      if (!res.length) { heard.textContent = 'Nothing heard. Try again, a little louder.'; return; }
      const best = res.reduce((m, t) => Math.max(m, similarity(t, P.ex.de)), 0);
      P.speech = { heard: res[0], score: best };
      heard.innerHTML = `Heard: “${esc(res[0])}” · match ${Math.round(best * 100)}%`;
      setResp(best >= 0.75 ? 'ok' : 'low');
      act('check');
    } catch (err) {
      btn.classList.remove('rec');
      if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'start' || err === 'audio-capture') {
        micBlocked = true; heard.textContent = 'Microphone unavailable here. Switched to shadowing mode.';
        setTimeout(() => { const st = $('#stage', playerEl); st.innerHTML = render(P.ex); mount(P.ex, st); }, 900);
      } else heard.textContent = 'Could not recognise speech (' + err + '). Try again.';
    }
  }

  function evaluate(ex, resp) {
    switch (ex.type) {
      case 'mc': case 'gap': case 'rq': {
        const ok = ex.accept.includes(resp) || canon(resp) === canon(ex.answer);
        return { ok, sol: ex.answer };
      }
      case 'gender': return { ok: resp === ex.answer, sol: `${ex.answer} ${ex.v.noun}` };
      case 'typeV': {
        let r = judge(resp, [ex.v.base]);
        if (!r.ok && ex.v.isNoun && canon(resp) === canon(ex.v.noun)) return { ok: false, sol: ex.v.base, why: 'Always learn and write nouns with their article.' };
        if (!r.ok && ex.v.isNoun && canon(resp).split(' ').slice(1).join(' ') === canon(ex.v.noun)) return { ok: false, sol: ex.v.base, why: `Wrong article. It is <b class="g-${ex.v.gender || 'die'}">${ex.v.plOnly ? 'die' : ex.v.gender}</b>.` };
        return { ok: r.ok, sol: ex.v.de.replace(/\s*\([^)]*\)/g, ''), why: r.note };
      }
      case 'build': case 'write': case 'dictation': {
        const r = judge(resp, ex.accept, { typo: ex.lang !== 'en' || true });
        return { ok: r.ok, sol: ex.accept[0], why: r.note, alt: !r.ok && ex.accept.length > 1 ? ex.accept.slice(1) : null };
      }
      case 'gapT': {
        const r = judge(resp, ex.accept, { typo: false });
        return { ok: r.ok, sol: ex.q.replace('___', ex.accept[0]), why: r.ok ? r.note : ex.why };
      }
      case 'speak':
        if (resp === 'self1') return { ok: true, sol: ex.de, why: 'Keep shadowing: it trains rhythm and pronunciation.' };
        if (resp === 'self0') return { ok: false, sol: ex.de, why: 'Replay the audio at a slower rate and repeat in chunks.', soft: true };
        return { ok: resp === 'ok', sol: ex.de, why: P.speech ? `Heard: “${esc(P.speech.heard)}”` : '' };
      case 'match': return { ok: true, sol: '', why: P.matchMistakes ? `${P.matchMistakes} mismatch${P.matchMistakes > 1 ? 'es' : ''}.` : 'All pairs correct.' };
    }
    return { ok: true };
  }

  function check() {
    const ex = P.ex;
    if (P.checked || P.resp == null) return;
    P.checked = true;
    const r = evaluate(ex, P.resp);
    const st = $('#stage', playerEl);
    $$('input,textarea', st).forEach(x => x.readOnly = true);
    $$('.opts .opt, .gender-opts .opt', st).forEach(o => {
      o.disabled = true;
      if (o.dataset.opt === P.resp) o.classList.add(r.ok ? 'right' : 'wrong');
      if (!r.ok && (ex.accept ? ex.accept.includes(o.dataset.opt) : o.dataset.opt === ex.answer)) o.classList.add('right');
    });
    $$('.tile', st).forEach(t => t.disabled = true);
    const firstTry = !ex._rq;
    if (ex.type !== 'match' && !r.soft) {
      if (firstTry) { if (r.ok) P.right++; else P.wrong++; }
      if (P.srs && ex.id && !P.graded.has(ex.id)) { P.graded.add(ex.id); srsGrade(ex.id, r.ok); }
    }
    if (r.ok) P.xp += firstTry ? 2 : 1;
    if (!r.ok && P.requeue && (ex._rq || 0) < 2 && ex.type !== 'speak') P.queue.push(Object.assign({}, ex, { _rq: (ex._rq || 0) + 1 }));
    // feedback
    const sayable = ['build', 'write', 'dictation', 'gapT', 'speak'].includes(ex.type) && ex.lang !== 'en' ? (ex.type === 'gapT' ? r.sol : ex.type === 'speak' ? ex.de : ex.accept[0]) : null;
    let html = `<h3>${r.ok ? pick(['Richtig!', 'Sehr gut!', 'Genau!', 'Super!', 'Prima!']) : 'Not quite'}</h3>`;
    if (!r.ok || ['dictation', 'rq'].includes(ex.type) || (r.ok && r.why)) {
      if (r.sol && (!r.ok || ex.type === 'dictation')) html += `<div class="sol">${r.ok ? '' : 'Correct answer: '}${esc(r.sol)}</div>`;
      if (ex.type === 'dictation') html += `<div class="why">${esc(ex.en)}</div>`;
      if (r.alt) html += `<div class="why">Also correct: ${r.alt.map(esc).join(' · ')}</div>`;
    }
    if (ex.type === 'gap' && ex.why) html += `<div class="why">${ex.why}</div>`;
    else if (r.why) html += `<div class="why">${r.why}</div>`;
    if (ex.type === 'rq' && ex.passage.audio) html += `<details class="why"><summary>Transcript</summary>${esc(ex.passage.text)}</details>`;
    if (sayable && TTS.ok) html = `<div class="row" style="align-items:flex-start;flex-wrap:nowrap">${sayBtn(sayable, 'sm')}<div style="min-width:0">${html}</div></div>`;
    foot(r.ok ? 'ok' : 'bad', html);
    if (r.ok && ex.type !== 'speak' && ex.type !== 'dictation' && sayable) TTS.say(sayable);
  }

  function next() { P.i++; show(); }

  function finish() {
    setBar();
    const total = P.right + P.wrong;
    const acc = total ? P.right / total : 1;
    const secs = Math.round((Date.now() - P.t0) / 1000);
    const bonus = P.exam || P.placement ? 10 : 5;
    const gained = P.xp + bonus;
    S.minutes += Math.min(secs / 60, 60);
    addXp(gained);
    const res = P.onDone ? P.onDone({ acc, right: P.right, wrong: P.wrong }, P) : null;
    save();
    const st = $('#stage', playerEl);
    const pass = res ? res.pass : true;
    st.innerHTML = `<div class="result">
      ${res && !P.placement ? `<div class="stamp ${pass ? 'pass' : 'fail'}">${pass ? 'Bestanden' : 'Nicht bestanden'}</div>` : ''}
      <h1>${P.placement ? 'Placement complete' : pass ? pick(['Gut gemacht!', 'Weiter so!', 'Klasse!']) : 'Fast geschafft'}</h1>
      ${res && res.msg ? `<p class="de-line">${esc(res.msg)}</p>` : ''}
      <div class="result-grid">
        <div><b>${Math.round(acc * 100)}%</b><span class="small muted">first-try accuracy</span></div>
        <div><b>+${gained}</b><span class="small muted">XP</span></div>
        <div><b>${Math.floor(secs / 60)}:${pad(secs % 60)}</b><span class="small muted">time</span></div>
      </div>
      <p class="muted small">${todayXp() >= S.goal ? `Daily goal reached · ${streakNow()}-day streak` : `${todayXp()} / ${S.goal} XP today`}</p>
    </div>`;
    const f = $('#foot', playerEl); f.className = 'p-foot';
    f.innerHTML = `<div class="p-foot-in"><span></span><button class="btn primary" data-act="quit">Continue</button></div>`;
    P.finished = true;
    $('.p-bar i', playerEl).style.width = '100%';
  }

  /* ================= views ================= */
  const app = document.getElementById('app');
  const NAV = [
    ['learn', 'Learn', 'route'], ['review', 'Review', 'review'], ['library', 'Library', 'book'],
    ['progress', 'Progress', 'stats'], ['method', 'Method', 'flag'], ['profile', 'Profile', 'user'],
  ];
  function shell(active, body) {
    const due = dueIds().length;
    const badge = id => id === 'review' && due ? `<span class="badge">${due > 99 ? '99+' : due}</span>` : '';
    app.innerHTML = `<div class="shell">
      <aside class="rail">
        <div class="brand"><div class="brand-sign">W</div><div class="brand-name">Wegweiser<small>Deutsch A1–C1</small></div></div>
        <nav class="nav">${NAV.map(([id, l, ic]) => `<a href="#${id}" ${active === id ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${badge(id)}</a>`).join('')}</nav>
        <div class="rail-foot small muted">${streakNow()}-day streak · ${S.xp} XP</div>
      </aside>
      <main class="main" id="main"><div class="page">${body}</div></main>
      <nav class="tabbar">${NAV.filter(n => n[0] !== 'method').map(([id, l, ic]) => `<a href="#${id}" ${active === id || (active === 'method' && id === 'learn') ? 'aria-current="page"' : ''}>${icon(ic, 22)}<span>${l}</span>${badge(id)}</a>`).join('')}</nav>
    </div>`;
  }

  function statStrip() {
    const tx = todayXp();
    return `<div class="statstrip">
      <div class="stat" title="Day streak">${icon('flame', 20)}${streakNow()}<small>days</small></div>
      <div class="stat" title="Daily goal">${tx}/${S.goal}<small>XP</small><div class="goalbar"><i style="width:${Math.min(100, 100 * tx / S.goal)}%"></i></div></div>
    </div>`;
  }

  function viewLearn() {
    const nx = nextLesson();
    const due = dueIds().length;
    const started = Object.keys(S.done).length > 0;
    let html = `<div class="hello"><div><div class="label">Deutsch · A1 → C1</div><h1>${started ? 'Weiter geht’s' : 'Willkommen'}</h1></div>${statStrip()}</div>`;
    if (nx) {
      html += `<div class="next"><div><div class="label">${started ? 'Next lesson' : 'Start here'} · ${nx.u.L.name} unit ${nx.u.ui + 1}</div><h2>${esc(nx.u.title)} · ${LESSONS[nx.k].name}</h2><p>${esc(nx.u.can)}</p></div>
        <button class="btn primary" data-act="lesson" data-unit="${nx.u.id}" data-k="${nx.k}">Start lesson</button></div>`;
    }
    html += `<div class="tasks">
      <div class="card task"><div class="t-ic">${icon('review')}</div><div><b>${due} review${due === 1 ? '' : 's'} due</b><div class="small muted">Spaced repetition keeps words for good</div></div><span class="spacer"></span>${due ? '<button class="btn small dark" data-act="review">Review</button>' : ''}</div>
      ${!started && S.placed == null ? `<div class="card task"><div class="t-ic">${icon('star')}</div><div><b>Know some German?</b><div class="small muted">A 5-minute placement test finds your level</div></div><span class="spacer"></span><button class="btn small" data-act="placement">Test</button></div>` : `<div class="card task"><div class="t-ic">${icon('flag')}</div><div><b>How to reach C1</b><div class="small muted">The daily routine and the study plan</div></div><span class="spacer"></span><a class="btn small" href="#method">Read</a></div>`}
    </div>`;
    LEVELS.forEach(L => {
      const open = levelOpen(L.li), prog = levelProgress(L);
      const curU = nx && nx.u.L === L ? nx.u : null;
      html += `<section class="line" data-l="${L.id}">
        <div class="line-head"><div class="line-sign">${L.name}</div><div><h2>${esc(L.title)}</h2><div class="small muted">${esc(L.desc)}</div><div class="line-meter"><i style="width:${Math.round(prog * 100)}%"></i></div></div>
        ${open ? '' : `<span class="pill">${icon('lock', 14)} locked</span>`}</div>
        <ol class="stations">${L.units.map(u => {
        const o = unitOpen(u), d = unitDone(u);
        const cls = d ? 'done' : !o ? 'locked' : u === curU ? 'current' : '';
        const pips = range(0, 5).map(k => `<i class="${isDone(u, k) ? 'on' : ''}"></i>`).join('');
        const inner = `<span class="st-title"><span class="label">Unit ${u.ui + 1}</span>${esc(u.title)}</span><span class="st-can">${esc(u.can)}</span><span class="pips">${pips}</span>`;
        return `<li class="station ${cls}"><span class="dot"></span>${o ? `<a class="st-body" href="#unit-${u.id}">${inner}</a>` : `<div class="st-body">${inner}</div>`}</li>`;
      }).join('')}
        <li class="station exam-stop ${S.exams[L.id] ? 'done' : open ? '' : 'locked'}"><span class="dot"></span><div class="st-body">
          <span class="st-title">${L.name} level test ${S.exams[L.id] ? `<span class="pill ok">${S.exams[L.id] === 'placed' ? 'placed out' : 'passed ' + S.exams[L.id] + '%'}</span>` : ''}</span>
          <span class="st-can">Grammar, vocabulary, translation, dictation, reading and listening. 80% to pass${L.li < LEVELS.length - 1 ? ' and open ' + LEVELS[L.li + 1].name : ''}. You can take it early to test out.</span>
          ${open ? `<span class="row" style="margin-top:8px"><button class="btn small" data-act="exam" data-li="${L.li}">Take the ${L.name} test</button></span>` : ''}
        </div></li></ol></section>`;
    });
    shell('learn', html);
  }

  let unitTab = 'lessons';
  function viewUnit(id) {
    const u = UNIT[id];
    if (!u) { location.hash = '#learn'; return; }
    const L = u.L;
    if (!unitOpen(u)) { toast('This unit is locked.'); location.hash = '#learn'; return; }
    const tabs = [['lessons', 'Lessons'], ['grammar', 'Grammar notes'], ['words', 'Word list'], ['writing', 'Writing task']];
    let body = '';
    if (unitTab === 'lessons') {
      body = `<div class="lessons">${LESSONS.map((l, k) => {
        const d = isDone(u, k), o = lessonOpen(u, k);
        return `<div class="lesson ${d ? 'done' : o ? '' : 'locked'}"><div class="ln">${d ? icon('check', 18) : k + 1}</div>
          <div><h3>${l.name}</h3><div class="small muted">${l.desc}${d ? ` · best ${S.done[u.id + ':' + k]}%` : ''}</div></div>
          ${o ? `<button class="btn small ${d ? '' : 'primary'}" data-act="lesson" data-unit="${u.id}" data-k="${k}">${d ? 'Redo' : 'Start'}</button>` : icon('lock', 18)}</div>`;
      }).join('')}</div>
      <div class="row"><button class="btn" data-act="practice" data-unit="${u.id}">Quick practice (mixed)</button><span class="small muted">Does not affect progress. Good for a second pass.</span></div>`;
    } else if (unitTab === 'grammar') {
      body = `<div class="card gram"><h3>${esc(u.grammar.title)}</h3>${u.grammar.html.replace(/<!--split-->/g, '')}</div>`;
    } else if (unitTab === 'words') {
      body = `<div class="card"><div class="vlist">${u.vocab.map(e => vRow(parseV(e))).join('')}</div></div>
      <p class="small muted">Colour code: <b class="g-der">der</b> masculine · <b class="g-die">die</b> feminine · <b class="g-das">das</b> neuter. “der Tisch, -e” means plural “die Tische”; “¨-er” means umlaut + -er.</p>`;
    } else {
      body = writingTask(u);
    }
    const html = `<div class="crumbs"><a href="#learn">Learn</a><span class="muted">/</span><span>${L.name} · Unit ${u.ui + 1}</span></div>
      <div class="unit-head line" data-l="${L.id}"><div class="line-sign">${L.name}</div><div><h1>${esc(u.title)}</h1><p class="muted">${esc(u.can)}</p><p class="small" style="margin-top:4px">Grammar focus: <b>${esc(u.grammar.title)}</b></p></div></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${unitTab === k}" data-act="utab" data-tab="${k}" data-unit="${u.id}">${l}</button>`).join('')}</div>
      ${body}
      <div class="row">${u.ui > 0 ? `<a class="btn small ghost" href="#unit-${L.units[u.ui - 1].id}">← Previous unit</a>` : ''}<span class="spacer"></span>${u.ui < L.units.length - 1 && unitOpen(L.units[u.ui + 1]) ? `<a class="btn small ghost" href="#unit-${L.units[u.ui + 1].id}">Next unit →</a>` : ''}</div>`;
    shell('learn', html);
    const ta = $('#wtext');
    if (ta) {
      const upd = () => { S.writing[u.id] = ta.value; save(); updWriting(u, ta.value); };
      ta.addEventListener('input', upd); updWriting(u, ta.value);
    }
  }
  const vRow = (v, lvl) => `<div class="vrow">${sayBtn(v.base, 'sm')}<div class="de">${fmtDe(v)}${lvl ? ` <span class="pill lvl">${lvl}</span>` : ''}</div><div class="en">${esc(enShow(v.en))}</div>${v.ex ? `<div class="ex">${esc(v.ex)}</div>` : ''}</div>`;

  function writingTask(u) {
    const [prompt, model] = u.write;
    const min = WORDS_TARGET[u.L.id];
    return `<div class="card stack">
      <div class="label">Schreiben · ${u.L.name}</div>
      <p class="de-line">${esc(prompt)}</p>
      <textarea id="wtext" lang="de" spellcheck="false" placeholder="Schreib hier auf Deutsch …">${esc(S.writing[u.id] || '')}</textarea>
      <div class="row small"><span id="wcount" class="num"></span><span class="spacer"></span>${sayBtn('', 'sm', 'Read my text aloud').replace('data-say=""', 'data-act-text="1"')}<span class="muted">Listen to your text to catch errors</span></div>
      <ul class="checklist" id="wcheck"></ul>
      <details class="model"><summary>Model answer (open after writing)</summary><p lang="de">${esc(model)}</p></details>
      <p class="small muted">Self-correction routine: read your text aloud, check every noun’s article and capital letter, check verb position (V2 in main clauses, verb-final after weil/dass/wenn), then compare with the model and rewrite one sentence you could improve.</p>
    </div>`;
  }
  function updWriting(u, text) {
    const n = words(text).length, min = WORDS_TARGET[u.L.id];
    const low = canon(text);
    const used = u.vocab.map(parseV).filter(v => { const w = canon(v.noun || v.base.replace(/^sich /, '')).split(' ')[0]; return w.length > 2 && low.includes(w.slice(0, Math.max(4, w.length - 2))); });
    const items = [
      [n >= min, `At least ${min} words (${n} so far)`],
      [used.length >= 5, `Use 5+ words from this unit (${used.length}${used.length ? ': ' + used.slice(0, 6).map(v => v.noun || v.base).join(', ') : ''})`],
      [/[.!?]\s*$/.test(text.trim()) && n > 0, 'Complete sentences with punctuation'],
      [null, `Apply this unit’s grammar: ${u.grammar.title}`],
    ];
    $('#wcount').textContent = `${n} words`;
    $('#wcheck').innerHTML = items.map(([ok, l]) => `<li class="${ok ? 'on' : ''}"><span class="box">${ok ? icon('check', 14) : ''}</span><span>${esc(l)}</span></li>`).join('');
    const rb = $('[data-act-text]'); if (rb) { rb.dataset.say = text; }
  }

  function viewReview() {
    const due = dueIds();
    const all = Object.keys(S.srs);
    const t = dayNum();
    const tomorrow = all.filter(id => S.srs[id].due === t + 1).length;
    const kinds = { v: 0, s: 0, d: 0 }; due.forEach(id => kinds[id[0]]++);
    const html = `<div class="hello"><div><div class="label">Spaced repetition</div><h1>Review</h1></div>${statStrip()}</div>
      <div class="next"><div><div class="label">Due now</div><h2>${due.length} item${due.length === 1 ? '' : 's'}</h2>
        <p>${due.length ? `${kinds.v} words · ${kinds.s} sentences · ${kinds.d} grammar patterns. Sessions take the 20 most overdue.` : `All caught up. ${tomorrow} item${tomorrow === 1 ? '' : 's'} due tomorrow.`}</p></div>
        ${due.length ? '<button class="btn primary" data-act="review">Start review</button>' : ''}</div>
      <div class="card stack"><h3>How reviews work</h3>
        <p class="prose small">Every word, sentence and grammar pattern you finish in a lesson enters your review deck. Answer correctly and the gap before you see it again grows (1 day, 3 days, about a week, then weeks and months). Miss it and it comes back tomorrow. Exercises get harder as an item matures: recognising first, then choosing, then producing it from memory. Doing your reviews every day matters more than any other habit in this course.</p></div>
      <h2>Extra practice</h2>
      <div class="tasks">
        <div class="card task"><div class="t-ic">${icon('star')}</div><div><b>Hard items</b><div class="small muted">Your 15 most-missed items</div></div><span class="spacer"></span><button class="btn small" data-act="review" data-mode="hard">Go</button></div>
        <div class="card task"><div class="t-ic">${icon('review')}</div><div><b>Mixed practice</b><div class="small muted">15 random learned items</div></div><span class="spacer"></span><button class="btn small" data-act="review" data-mode="mix">Go</button></div>
        <div class="card task"><div class="t-ic">${icon('ear')}</div><div><b>Listening</b><div class="small muted">Dictation of learned sentences</div></div><span class="spacer"></span><button class="btn small" data-act="review" data-mode="listen">Go</button></div>
        <div class="card task"><div class="t-ic">${icon('mic')}</div><div><b>Speaking</b><div class="small muted">Read aloud or shadow</div></div><span class="spacer"></span><button class="btn small" data-act="review" data-mode="speak">Go</button></div>
      </div>`;
    shell('review', html);
  }

  let libTab = 'grammar', libQuery = '';
  function viewLibrary() {
    const tabs = [['grammar', 'Grammar'], ['words', 'Vocabulary'], ['sounds', 'Pronunciation']];
    let body = '';
    if (libTab === 'grammar') {
      body = LEVELS.map(L => `<section class="stack"><h2>${L.name} · ${esc(L.title)}</h2>${L.units.map(u => `<details class="card"><summary><b>${esc(u.grammar.title)}</b> <span class="muted small">· Unit ${u.ui + 1}: ${esc(u.title)}</span></summary><div class="gram">${u.grammar.html.replace(/<!--split-->/g, '')}</div></details>`).join('')}</section>`).join('');
      body += C.reference ? `<section class="stack"><h2>Reference tables</h2>${C.reference.map(r => `<details class="card"><summary><b>${esc(r.title)}</b></summary><div class="gram">${r.html}</div></details>`).join('')}</section>` : '';
    } else if (libTab === 'words') {
      body = `<input type="search" id="vq" placeholder="Search German or English (e.g. Haus, to go)" value="${esc(libQuery)}" aria-label="Search vocabulary"><div class="card"><div class="vlist" id="vres"></div></div><p class="small muted" id="vinfo"></p>`;
    } else {
      body = `<div class="card gram sounds-guide">${C.sounds || ''}</div>`;
    }
    shell('library', `<div><div class="label">Reference</div><h1>Library</h1></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${libTab === k}" data-act="ltab" data-tab="${k}">${l}</button>`).join('')}</div>${body}`);
    if (libTab === 'sounds' && TTS.ok) {
      // make example words tappable: last column of the sound table, first column of the minimal-pairs table
      $$('.sounds-guide tr').forEach(tr => {
        const tds = tr.querySelectorAll('td'); if (!tds.length) return;
        const cell = tds.length === 2 ? tds[0] : tds[tds.length - 1];
        cell.innerHTML = cell.textContent.split(/\s*[,–]\s*/).map(w => `<button class="btn small" data-act="say" data-say="${esc(w)}">${esc(w)}</button>`).join(' ');
      });
    }
    if (libTab === 'words') {
      const all = UNITS.flatMap(u => u.vocab.map((e, i) => ({ v: parseV(e), u, id: `v|${u.id}|${i}` })));
      const draw = () => {
        const q = canon(libQuery);
        const res = all.filter(x => !q || canon(x.v.de).includes(q) || canon(x.v.en).includes(q));
        $('#vres').innerHTML = res.slice(0, 300).map(x => vRow(x.v, x.u.L.name + (S.srs[x.id] ? ' ✓' : ''))).join('') || '<p class="muted">No matches.</p>';
        $('#vinfo').textContent = `${res.length} of ${all.length} words${res.length > 300 ? ' (showing 300 — refine your search)' : ''}. ✓ = in your review deck.`;
      };
      const inp = $('#vq'); inp.addEventListener('input', () => { libQuery = inp.value; draw(); }); draw();
    }
  }

  function viewProgress() {
    const all = Object.values(S.srs);
    const words = Object.keys(S.srs).filter(id => id[0] === 'v').length;
    const mature = all.filter(c => c.ivl >= 21).length, young = all.filter(c => c.ivl >= 3 && c.ivl < 21).length, learning = all.length - mature - young;
    const hrs = S.minutes / 60;
    const days = range(0, 14).map(i => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return { k: dateKey(d), l: d.toLocaleDateString('en', { weekday: 'narrow' }) }; });
    const mx = Math.max(S.goal, ...days.map(d => S.days[d.k] || 0));
    const curLevel = LEVELS.slice().reverse().find(L => levelOpen(L.li)) || LEVELS[0];
    const html = `<div><div class="label">Your journey</div><h1>Progress</h1></div>
      <div class="tiles">
        <div class="tile-stat"><span class="label">Streak</span><b>${streakNow()}</b><span class="small muted">days</span></div>
        <div class="tile-stat"><span class="label">Words</span><b>${words}</b><span class="small muted">of ${UNITS.reduce((a, u) => a + u.vocab.length, 0)} in course</span></div>
        <div class="tile-stat"><span class="label">Total XP</span><b>${S.xp}</b><span class="small muted">all time</span></div>
        <div class="tile-stat"><span class="label">Study time</span><b>${hrs < 10 ? hrs.toFixed(1) : Math.round(hrs)}h</b><span class="small muted">in this app</span></div>
      </div>
      <div class="card stack"><h3>Last 14 days</h3>
        <div class="bars">${days.map(d => { const v = S.days[d.k] || 0; return `<div title="${d.k}: ${v} XP"><i class="${v >= S.goal ? 'goal' : ''}" style="height:${Math.round(100 * v / mx)}%"></i><span>${d.l}</span></div>`; }).join('')}</div>
        <div class="legend"><span style="--c:var(--ok)">goal reached (${S.goal} XP)</span><span style="--c:var(--accent)">below goal</span></div></div>
      <div class="card stack"><h3>Levels</h3>${LEVELS.map(L => `<div class="lvl-row line" data-l="${L.id}"><div class="line-sign">${L.name}</div>
        <div><div class="row" style="justify-content:space-between"><b>${esc(L.title)}</b><span class="small muted num">${Math.round(levelProgress(L) * 100)}% of lessons</span></div><div class="line-meter" style="max-width:none"><i style="width:${Math.round(levelProgress(L) * 100)}%"></i></div></div>
        <span class="pill ${S.exams[L.id] ? 'ok' : ''}">${S.exams[L.id] ? (S.exams[L.id] === 'placed' ? 'placed' : 'test ' + S.exams[L.id] + '%') : levelOpen(L.li) ? 'open' : 'locked'}</span></div>`).join('')}</div>
      <div class="card stack"><h3>Memory strength</h3>
        <div class="meter">${all.length ? `<i style="width:${100 * learning / all.length}%;background:var(--a2)"></i><i style="width:${100 * young / all.length}%;background:var(--signal)"></i><i style="width:${100 * mature / all.length}%;background:var(--ok)"></i>` : ''}</div>
        <div class="legend"><span style="--c:var(--a2)">learning ${learning}</span><span style="--c:var(--signal)">young ${young}</span><span style="--c:var(--ok)">mature ${mature} (21+ day interval)</span></div></div>
      <div class="card stack"><h3>Road to C1</h3>
        <p class="prose small">Reaching C1 takes roughly ${HOURS.c1} hours of guided study for an English speaker, plus a lot of real-world reading and listening. Approximate cumulative hours: ${LEVELS.map(L => `${L.name} ≈ ${HOURS[L.id]}h`).join(' · ')}. Your app time so far: <b>${hrs.toFixed(1)}h</b>. Add your immersion time (series, podcasts, reading) on top: it counts.</p>
        <div class="meter"><i style="width:${Math.min(100, 100 * hrs / HOURS.c1)}%;background:var(--accent)"></i></div>
        <p class="small muted">Currently studying: ${curLevel.name} · ${esc(curLevel.title)}</p></div>`;
    shell('progress', html);
  }

  function viewMethod() { shell('method', `<div><div class="label">Study plan</div><h1>The method</h1></div>${C.method || ''}`); }

  function viewProfile() {
    const goals = [10, 20, 35, 50];
    const voices = TTS.voices || [];
    const html = `<div><div class="label">Settings</div><h1>Profile</h1></div>
      <div class="card">
        <div class="switch"><div><b>Daily goal</b><div class="small muted">10 = casual, 20 = regular, 35 = serious, 50 = intense</div></div>
          <div class="seg">${goals.map(g => `<button aria-pressed="${S.goal === g}" data-act="goal" data-v="${g}">${g} XP</button>`).join('')}</div></div>
        <div class="switch"><div><b>Speech speed</b><div class="small muted">German audio rate</div></div>
          <div class="seg">${[[0.75, 'Slow'], [0.95, 'Normal'], [1.1, 'Fast']].map(([r, l]) => `<button aria-pressed="${Math.abs(S.rate - r) < .01}" data-act="rate" data-v="${r}">${l}</button>`).join('')}</div></div>
        <div class="switch"><div><b>German voice</b><div class="small muted">${TTS.ok ? (voices.length ? voices.length + ' German voice(s) on this device' : 'No German voice found. Install one in your system speech settings for better audio.') : 'Speech is not supported in this browser.'}</div></div>
          ${voices.length ? `<select id="voice" style="max-width:240px">${voices.map(v => `<option ${TTS.voice && TTS.voice.name === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>` : ''}</div>
        <div class="switch"><div><b>Speaking exercises</b><div class="small muted">${SR ? 'Speech recognition available.' : 'No speech recognition in this browser: shadowing mode is used.'}</div></div>
          <div class="seg">${[['auto', 'Microphone'], ['self', 'Shadowing']].map(([v, l]) => `<button aria-pressed="${S.speakMode === v}" data-act="speakmode" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div class="switch"><div><b>Theme</b></div>
          <div class="seg">${[['', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button aria-pressed="${S.theme === v}" data-act="theme" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div class="switch"><div><b>Open navigation</b><div class="small muted">Unlock every unit and level (for revision or self-directed study)</div></div>
          <div class="seg">${[[false, 'Guided'], [true, 'Open']].map(([v, l]) => `<button aria-pressed="${S.freeNav === v}" data-act="freenav" data-v="${v}">${l}</button>`).join('')}</div></div>
      </div>
      <div class="card stack"><h3>Placement test</h3><p class="small muted">About 6 questions per level. Passing a level’s block moves you up. Your result opens the levels below your start point.</p>
        <div><button class="btn" data-act="placement">Take placement test</button></div></div>
      <div class="card stack"><h3>Back up or move your progress</h3>
        <p class="small muted">Progress is saved in this browser only. Copy the code below to keep a backup or to continue on another device, then paste it there and load it.</p>
        <textarea id="backup" spellcheck="false" style="min-height:90px;font-size:.8rem" aria-label="Progress code"></textarea>
        <div class="row"><button class="btn" data-act="export">Show and copy my code</button><button class="btn" data-act="import">Load pasted code</button></div></div>
      <div class="card stack"><h3 class="danger">Reset</h3><p class="small muted">Deletes all progress in this browser.</p><div><button class="btn" data-act="reset" id="resetbtn">Reset all progress</button></div></div>`;
    shell('profile', html);
    const vs = $('#voice'); if (vs) vs.addEventListener('change', () => { S.voice = vs.value; save(); TTS.init(); TTS.say('Hallo! So klinge ich.'); });
  }

  /* ================= router & actions ================= */
  function route() {
    if (P) return;
    const h = (location.hash || '#learn').slice(1);
    if (h.startsWith('unit-')) viewUnit(h.slice(5));
    else ({ review: viewReview, library: viewLibrary, progress: viewProgress, method: viewMethod, profile: viewProfile }[h] || viewLearn)();
  }
  let resetArmed = false;
  function act(name, el) {
    switch (name) {
      case 'say': {
        const t = el.dataset.say; if (t) TTS.say(t, el.dataset.rate ? +el.dataset.rate : undefined); break;
      }
      case 'lesson': startLesson(UNIT[el.dataset.unit], +el.dataset.k); break;
      case 'practice': startPractice(UNIT[el.dataset.unit]); break;
      case 'exam': startExam(LEVELS[+el.dataset.li]); break;
      case 'review': startReview(el && el.dataset.mode || 'due'); break;
      case 'placement': startPlacement(); break;
      case 'quit': quit(); break;
      case 'check': check(); break;
      case 'next': next(); break;
      case 'skip': P.queue.splice(P.i, 1); P.i--; next(); break;
      case 'rec': doRec(el); break;
      case 'self': setResp('self' + el.dataset.v); check(); break;
      case 'enter':
        if (!P || P.finished) { if (P) quit(); return; }
        if (INFO.has(P.ex.type) || P.checked) next(); else check();
        break;
      case 'utab': unitTab = el.dataset.tab; viewUnit(el.dataset.unit); break;
      case 'ltab': libTab = el.dataset.tab; viewLibrary(); break;
      case 'goal': S.goal = +el.dataset.v; save(); viewProfile(); break;
      case 'rate': S.rate = +el.dataset.v; save(); viewProfile(); TTS.say('Guten Tag! Wie geht es Ihnen?'); break;
      case 'speakmode': S.speakMode = el.dataset.v; save(); viewProfile(); break;
      case 'theme': S.theme = el.dataset.v; save(); applyTheme(); viewProfile(); break;
      case 'freenav': S.freeNav = el.dataset.v === 'true'; save(); viewProfile(); break;
      case 'export': {
        const ta = $('#backup'); ta.value = JSON.stringify(S); ta.select();
        if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(() => toast('Copied to clipboard.'), () => toast('Select the text and copy it.'));
        else toast('Select the text and copy it.');
        break;
      }
      case 'import': {
        try { const d = JSON.parse($('#backup').value); if (!d || typeof d !== 'object' || !('srs' in d)) throw 0; S = Object.assign(fresh(), d); save(); applyTheme(); toast('Progress loaded.'); viewProfile(); }
        catch (e) { toast('That code is not valid. Paste the full text you copied.'); }
        break;
      }
      case 'reset':
        if (!resetArmed) { resetArmed = true; el.textContent = 'Click again to delete everything'; el.classList.add('dark'); setTimeout(() => { resetArmed = false; if (el.isConnected) { el.textContent = 'Reset all progress'; el.classList.remove('dark'); } }, 4000); }
        else { S = fresh(); save(); applyTheme(); resetArmed = false; toast('Progress reset.'); viewProfile(); }
        break;
    }
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.tagName === 'A') return;
    act(el.dataset.act, el);
  });
  document.addEventListener('keydown', e => {
    if (!P) return;
    if (e.key === 'Escape') { quit(); return; }
    const typing = /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName);
    if (e.key === 'Enter' && !typing) {
      if (document.activeElement && document.activeElement.matches('.opt,.tile,[data-act="say"],[data-act="rec"],[data-act="self"]')) return;
      e.preventDefault(); act('enter'); return;
    }
    if (!typing && !P.checked && /^[1-4]$/.test(e.key)) { const b = $$('.opts .opt, .gender-opts .opt', playerEl)[+e.key - 1]; if (b) b.click(); }
  });
  window.addEventListener('hashchange', () => { unitTab = location.hash.startsWith('#unit-') ? unitTab : 'lessons'; route(); window.scrollTo(0, 0); });

  let toastT;
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2800);
  }

  applyTheme();
  TTS.init();
  route();
  window.__wegweiser = { UNITS, LEVELS, parseV, judge, canon, get session() { return P; } };
})();
