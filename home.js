// Foreword's scroll story: one sentence is drafted, doubted, rewritten, looked back on, and becomes a book.
// Everything is a function of one number, T, so scrolling up plays it backwards. No libraries, no network.
if (document.documentElement.classList.contains('motion')) {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const ease = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
  const glide = p => (1 - Math.cos(Math.PI * p)) / 2;  // gentler than ease, for slow moves
  // R is how far the page is scrolled. T is the story's own clock: it waits at HOLD while the "why" screen is up.
  let R = 0, T = 0;
  const HOLD = .34, WAIT = 1.9;
  // It waits once more, at FOLD, while the folder is drawn and filled. D runs from 0 to 1 during that wait.
  const FOLD = 10.56, DRAW = 1.7;
  let D = 0;
  const early = (a, b) => clamp((R - a) / (b - a));    // like lin, but for the hero and the "why" screen
  const lin = (a, b) => clamp((T - a) / (b - a));      // 0 before a, 1 after b
  const go = (a, b) => ease(lin(a, b));
  const during = (a, b, fade = .15) => Math.min(lin(a, a + fade), 1 - lin(b - fade, b));

  // ── Timeline (one unit is a bit under a screen of scrolling) ──
  const END = 13.1;
  const CAPTIONS = [[.75, 2.15], [2.25, 3.45], [3.55, 5.35], [5.45, 7.45], [8.25, 9.85], [10.1, 11.5]];
  const FIRST = [.85, 1.75];
  // Each rewrite: when the old words go, when the new ones are typed.
  const EDITS = [
    { old: 'one day', now: 'on a Tuesday', cut: [3.6, 3.8], add: [3.8, 4.15] },
    { old: 'was gone for ages', now: 'did not come back', cut: [4.4, 4.48], add: [4.48, 4.68] },
    { old: 'went to look for it', now: 'had packed a bag', cut: [4.88, 4.98], add: [4.98, 5.12] },
  ];
  const SAVES = [1.95, 4.26, 4.77, 5.22];
  // In History: which version is on screen from when. 0 is the current text.
  const VIEWS = [[5.8, 4], [6.2, 3], [6.6, 2], [7, 1], [7.45, 0]];

  // ── The sentence, one span per letter ──
  const line = $('#line'), chars = [];
  const run = (text, kind, edit) => {
    const el = document.createElement('span');
    const r = { el, kind, edit, chars: [] };
    for (const c of text) {
      const s = document.createElement('span');
      s.textContent = c;
      s.run = r;
      el.append(s); r.chars.push(s); chars.push(s);
    }
    line.append(el);
    return r;
  };
  const parts = ['The sea went out ', ' and ', ', and by evening my father ', '.'];
  const runs = [];
  parts.forEach((text, i) => {
    runs.push(run(text, 'text'));
    if (EDITS[i]) {
      EDITS[i].oldRun = run(EDITS[i].old, 'old', i);
      EDITS[i].newRun = run(EDITS[i].now, 'new', i);
      runs.push(EDITS[i].oldRun, EDITS[i].newRun);
    }
  });
  const draft = chars.filter(c => c.run.kind !== 'new');
  EDITS[0].oldRun.el.classList.add('hl');

  // ── Chapter pages ──
  const REST = [
    ['“Somebody has to tell it we’re still here,” he said, and went to find his good boots.', 'My mother made him six sandwiches. I asked if I could come.'],
    ['The boats lay on their sides in the mud like sleeping cows.', 'Old Marta sat in hers anyway, with her nets mended and her lamp lit. She said she had waited longer for less.'],
    ['We heard it before we saw it, a long breath from the far side of the dark.', 'My father took off his boots and stood them side by side on the sand. “There you are,” he said.'],
    ['By noon we were walking where the maps were blue.', 'We found an anchor, a piano and eleven left shoes. My father wrote each of them down in his notebook, in case anyone asked.'],
    ['The keeper had not been told. He still lit the lamp each night, over forty miles of sand.', '“Ships or no ships,” he said, and put the kettle on for three.'],
  ];
  const NAMES = ['Low Tide', 'The Harbour', 'High Water', 'The Long Walk', 'The Lighthouse'];
  const TILT = [-5, 3, 5.5, -2, 1.5];                   // how crookedly each page lands in the folder
  const SLOT_AFTER = [0, 1, 4, 2, 3];                  // High Water is dragged to the end
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const cards = NAMES.map((name, i) => {
    const el = make('div', 'card'), sheet = make('div', 'sheet'), ms = make('div', 'ms'), head = make('div', 'ms-head');
    head.append(make('span', '', name));
    ms.append(head);
    if (i === 0) {
      // Same spans as the big sentence, so it wraps in the same places.
      const p = make('p');
      chars.filter(c => c.run.kind !== 'old').forEach(c => p.append(make('span', '', c.textContent)));
      ms.append(p);
    }
    REST[i].forEach(t => ms.append(make('p', '', t)));
    sheet.append(ms);
    const label = make('div', 'label', name);
    el.append(sheet, label);
    $('.pages').append(el);
    return { el, sheet, ms, label };
  });

  const yours = $('.yours'), price = $('.price');
  const yoursChars = [...yours.textContent].map(c => make('span', '', c));
  yours.replaceChildren(...yoursChars);

  // ── Elements ──
  const stage = $('.stage'), story = $('.story'), hero = $('.hero'), cue = $('.cue');
  const wordmark = $('.wordmark'), sketch = $('.sketch'), outline = $('.desk'), steam = $('.steam'), vera = $('.vera'), dot = $('.dot');
  const ms = $('#ms'), msHead = $('#ms .ms-head'), note = $('.note'), toast = $('.toast'), back = $('.back');
  const bar = $('.bar'), tools = $('.tools'), keys = $('.keys'), kbds = $$('kbd'), versions = $$('.versions li');
  const scenes = $$('.scene'), pill = $('.pill'), why = $('.why'), reasons = $$('.why li');
  const reasonAt = i => .6 + i * .22;
  const folderBack = $('.folder-back'), folderFront = $('.folder-front'), folderName = $('.folder-name');
  const pens = $$('.folder .pen');
  const PEN_TIMES = [[0, .17], [.17, .5], [.53, .6], [.61, .63], [.64, .66]];   // in D: back, front, label, two lines on it
  const files = $('.files'), fileRows = $$('.files li');

  // ── Layout that only changes with the window ──
  let W, H, phone, cw, fw, folder;
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight; phone = W <= 760;
    cw = phone ? Math.min(W * .265, H * .17) : Math.min(W * .15, H * .34);
    fw = phone ? Math.min(W * .42, H * .24) : Math.min(W * .26, H * .42, 360);
    stage.style.setProperty('--cw', cw + 'px');
    stage.style.setProperty('--fw', fw + 'px');
    // The miniature needs the same text width in em as the sentence.
    const F = parseFloat(getComputedStyle(ms).fontSize), em = ms.offsetWidth / F;
    const c = cards[0];
    c.f = cw / (em + 4);
    cards.forEach(k => { k.el.style.fontSize = c.f + 'px'; k.ms.style.width = em + 'em'; });
    c.zoom = F / c.f;
    folder = phone
      ? { x: (W - fw) / 2, y: H * .15 }
      : { x: W / 2 - fw - W * .035, y: H * .4 - fw * .37 };
    const listY = phone ? folder.y + fw * .74 + 54 : H * .4 - files.offsetHeight / 2;
    const listX = phone ? (W - files.offsetWidth) / 2 : W / 2 + W * .035;
    files.style.transform = `translate(${listX}px, ${listY}px)`;
    [folderBack, folderFront].forEach(el => el.style.transform = `translate(${folder.x}px, ${folder.y}px)`);
    folderName.style.transform = `translate(${folder.x + fw / 2 - folderName.offsetWidth / 2 + 9}px, ${folder.y + fw * .74 + 12}px)`;
  };
  const slot = i => {
    const h = cw * 1.36;
    if (!phone) {
      const gap = cw * .13, left = (W - cw * 5 - gap * 4) / 2;
      return { x: left + i * (cw + gap), y: H * .41 - h / 2 };
    }
    const gap = W * .04, row = i < 3 ? 0 : 1, n = row ? 2 : 3;
    return { x: (W - cw * n - gap * (n - 1)) / 2 + (i - row * 3) * (cw + gap), y: H * .14 + row * (h + 42) };
  };
  const box = el => {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  // ── Places the dot goes ──
  let caretAfter = null;
  const places = {
    mark() {                                           // full stop of the wordmark, at 374, -5 in its own units
      const b = box(wordmark), k = b.w / 424;
      const r = 6.5 * k;
      return { x: b.x + (374 + 24) * k - r, y: b.y + 85 * k - r, w: r * 2, h: r * 2, r };
    },
    why() {                                            // the full stop, then each bullet in turn
      let d = places.mark();
      reasons.forEach((li, i) => {
        const p = ease(early(reasonAt(i) - (i ? .14 : .3), reasonAt(i)));
        if (p <= 0) return;
        const b = box(li), top = phone ? 8 : 10, to = { x: b.x, y: b.y + top, w: 10, h: 10, r: 5 };
        for (const k in to) d[k] = mix(d[k], to[k], p);
      });
      return d;
    },
    caret() {
      const F = parseFloat(getComputedStyle(ms).fontSize);
      const ref = caretAfter || chars[0], b = box(ref);
      return { x: b.x + (caretAfter ? b.w : 0) + 1, y: b.y + (b.h - F * 1.1) / 2, w: Math.max(2, F * .055), h: F * 1.1, r: 2, caret: true };
    },
    version() {
      const i = 4 - Math.max(1, view()), b = box(versions[i]);
      return { x: b.x + 11, y: b.y + b.h / 2 - 4, w: 8, h: 8, r: 4 };
    },
    card() {
      const b = box(cards[2].el);
      return { x: b.x + b.w / 2 - 7, y: b.y - 7, w: 14, h: 14, r: 7 };
    },
    nib() {                                            // the tip of the line that draws the folder
      let i = 0;
      while (i + 1 < pens.length && D >= PEN_TIMES[i + 1][0]) i++;
      const at = (n, p) => pens[n].getPointAtLength(pens[n].getTotalLength() * p), [a, b] = PEN_TIMES[i];
      let q = at(i, clamp((D - a) / (b - a)));
      if (D > b && i + 1 < pens.length) {              // pen lifted: on its way to the next line
        const n = at(i + 1, 0), p = (D - b) / (PEN_TIMES[i + 1][0] - b);
        q = { x: mix(q.x, n.x, p), y: mix(q.y, n.y, p) };
      }
      const k = fw / 300;
      return { x: folder.x + q.x * k - 5, y: folder.y + q.y * k - 5, w: 10, h: 10, r: 5 };
    },
    tag() {                                            // a Finder tag beside the folder's name
      const b = box(folderName);
      return { x: b.x - 18, y: b.y + b.h / 2 - 5.5, w: 11, h: 11, r: 5.5 };
    },
    stop() {
      const b = box(yours), F = parseFloat(getComputedStyle(yours).fontSize), d = F * .15;
      return { x: b.x + b.w + F * .03, y: b.y + F * .872 - d / 2, w: d, h: d, r: d / 2 };
    },
    flood() {
      const s = places.stop(), d = Math.hypot(W, H) * 2.1;
      return { x: s.x + s.w / 2 - d / 2, y: s.y + s.h / 2 - d / 2, w: d, h: d, r: d / 2 };
    },
  };
  // [leaves at, arrives at, where]
  const ROUTE = [[0, 0, 'why'], [.36, .8, 'caret'], [5.5, 5.8, 'version'], [7.45, 7.65, 'caret'], [8.85, 9.1, 'card'], [10.1, 10.5, 'nib'], [FOLD, 10.8, 'tag'], [11.75, 12.25, 'stop'], [12.5, 13, 'flood']];

  const view = () => { let v = 0; for (const [t, n] of VIEWS) if (T >= t) v = n; return v; };
  const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0 ? 'visible' : 'hidden'; };

  // ── Vera's page ──
  const scroll = $('.scroll'), [sheet, words, roll, curl] = scroll.children;
  const unroll = fall => {                             // 0: in her hand, 1: down to the floor
    const s = box(vera), k = s.w / 166, at = (x, y) => [s.x + (x - 452) * k, s.y + (y + 244) * k];
    const [a, top] = at(560.5, -160), [b, floor] = at(597, 31), tip = mix(top + 6, floor, fall), r = 8.5 * k;
    const sway = y => Math.sin((y - top) / (34 * k)) * 3 * k * clamp((y - top) / (40 * k));
    const L = [], N = [];
    for (let y = top; y < tip; y += 9) { L.push(`${a + sway(y)} ${y}`); N.unshift(`${b + sway(y)} ${y}`); }
    const l = a + sway(tip), n = b + sway(tip), w = b - a;
    sheet.setAttribute('d', `M${L.join('L')}L${l} ${tip}L${n} ${tip}L${N.join('L')}Z`);
    let d = '';                                        // scribbled lines
    for (let i = 0, y = top + 58 * k; y < tip - 8; i++, y += (i % 4 ? 11 : 20) * k) {
      const m = i % 4 === 3 ? 3 : 4, g = w * (i % 4 === 3 ? .42 : .68) / m;
      d += `M${a + sway(y) + w * .16} ${y}`;
      for (let j = 0; j < m; j++) d += `q${g / 4} ${-(j % 2 ? 4 : 2.6) * k} ${g / 2} 0t${g / 2} 0`;
    }
    words.setAttribute('d', d);
    // What is left to unroll
    const o = r * .55, y = tip + r;
    roll.setAttribute('d', `M${l - 3} ${y - r}L${n + 3} ${y - r}C${n + 3 + o * 1.5} ${y - r} ${n + 3 + o * 1.5} ${y + r} ${n + 3} ${y + r}L${l - 3} ${y + r}C${l - 3 - o * 1.5} ${y + r} ${l - 3 - o * 1.5} ${y - r} ${l - 3} ${y - r}Z`);
    curl.setAttribute('d', `M${n + 3} ${y - r}C${n + 3 - o * 1.5} ${y - r} ${n + 3 - o * 1.5} ${y + r} ${n + 3} ${y + r}M${n + 3 + o * .2} ${y - r * .4}c${-o} 0 ${-o} ${r * .9} 0 ${r * .8}`);
  };

  // ── Draw everything for the current T ──
  let desk = 0;
  const render = idle => {
    // Hero: the words are simply there. The desk draws itself once, on its own clock, and all of it fades on scroll.
    const ink = glide(desk);
    outline.style.strokeDashoffset = 1 - clamp(ink / .931);
    steam.style.strokeDashoffset = 1 - clamp((ink - .931) / .069);
    steam.style.visibility = ink > .931 ? 'inherit' : 'hidden';
    steam.classList.toggle('rising', desk >= 1);       // from here on it keeps rising by itself
    sketch.style.visibility = desk > 0 ? 'inherit' : 'hidden';
    sketch.classList.toggle('lit', ink > .78);         // the lamp comes on once the line has drawn it
    show(hero, 1 - early(.06, .32));
    show(cue, 1 - early(0, .12));
    pill.classList.toggle('show', R > .4);

    // Why a writer needs it: one point at a time, each handed over by the dot.
    const here = Math.min(early(.32, .48), 1 - early(HOLD + WAIT - .2, HOLD + WAIT));
    show(why, here);
    let fall = 0;
    reasons.forEach((li, i) => {
      const p = glide(early(reasonAt(i) - .06, reasonAt(i) + .14));
      li.style.opacity = p;
      li.style.transform = `translateY(${(1 - p) * 12}px)`;
      fall += p / reasons.length;                      // each point lets Vera's page down a little further
    });
    show(scroll, here);
    if (here && vera.clientWidth) unroll(fall);        // she is left out on small phones

    // The sentence.
    const v = view(), past = T >= VIEWS[0][0] && v > 0;
    stage.classList.toggle('past', past);
    const typed = Math.round(lin(...FIRST) * draft.length);
    draft.forEach((c, i) => c.classList.toggle('v', i >= typed));
    caretAfter = typed ? draft[typed - 1] : null;
    EDITS.forEach((e, i) => {
      let oldN = e.old.length, newN = 0, marked = false;
      if (past) {                                      // version n holds the first n - 1 edits, the last one marked
        marked = v === i + 2;
        if (v > i + 2) oldN = 0;
        if (v >= i + 2) newN = e.now.length;
      } else {
        oldN = Math.round((1 - lin(...e.cut)) * e.old.length);
        newN = Math.round(lin(...e.add) * e.now.length);
      }
      e.oldRun.chars.forEach((c, n) => c.classList.toggle('x', n >= oldN));
      e.newRun.chars.forEach((c, n) => c.classList.toggle('x', n >= newN));
      e.oldRun.el.classList.toggle('cut', marked);
      e.newRun.el.classList.toggle('add', marked);
      if (T >= e.cut[0]) {
        const before = chars[chars.indexOf(e.oldRun.chars[0]) - 1];
        caretAfter = newN ? e.newRun.chars[newN - 1] : oldN ? e.oldRun.chars[oldN - 1] : before;
      }
    });
    const F = parseFloat(getComputedStyle(ms).fontSize);
    msHead.style.height = go(2.85, 3.2) * F * 1.302 + 'px';

    // Note in the margin, tied to its words.
    const hl = EDITS[0].oldRun.el, sweep = past ? 0 : go(2.3, 2.55);
    hl.style.setProperty('--sweep', sweep);
    const noteOn = Math.min(go(2.5, 2.75), 1 - lin(3.75, 3.9));
    show(note, noteOn);
    if (noteOn > 0) {
      const words = box(T < 3.7 ? hl : runs[0].el), m = box(ms);
      const lineH = F * 1.36, slide = (1 - go(2.5, 2.75)) * 24;
      const below = phone || m.x + m.w + note.offsetWidth + 12 > W;   // no margin to put it in
      const x = below ? m.x : Math.min(m.x + m.w + 14, W - note.offsetWidth - 14);
      const y = below ? m.y + m.h + 14 : words.y + Math.min(words.h, lineH) / 2 - note.offsetHeight / 2;
      note.style.transform = `translate(${x + slide}px, ${y}px)`;
    }

    // Saving.
    let press = 0;
    SAVES.forEach((t, i) => {
      press = Math.max(press, 1 - clamp(Math.abs(T - t) / .06));
      versions[3 - i].classList.toggle('kept', T >= t);
    });
    kbds.forEach(k => k.style.setProperty('--up', 5 - press * 4 + 'px'));
    show(keys, Math.max(during(1.75, 2.18, .08), during(3.6, 5.36)));
    $('.row.save').classList.toggle('hit', press > 0);
    toast.style.opacity = Math.max(...SAVES.map(t => during(t, t + .22, .05)));

    // History.
    const open = Math.min(go(4, 4.25), 1 - go(7.5, 7.75));
    bar.style.width = mix(52, Math.min(212, Math.max(168, W * .148)), open) + 'px';
    bar.style.setProperty('--open', open);
    $('.row.hist').classList.toggle('hit', past);
    versions.forEach((li, i) => li.classList.toggle('sel', past && v === 4 - i));
    back.classList.toggle('press', T > 7.36 && T < 7.45);
    $('.t-note').classList.toggle('hit', noteOn > .5);
    $('.t-book').classList.toggle('hit', T > 8.2 && T < 9.9);
    const chrome = Math.min(lin(.55, .8), 1 - lin(9.9, 10.1));
    show(tools, chrome); show(bar, phone ? open : chrome);

    // Pull back from the sentence to the page, then to all the chapters.
    const pull = go(7.75, 8.6), onPages = T >= 7.75;
    show(ms, onPages ? 0 : lin(.5, .6));
    const drag = go(9.15, 9.6), lift = during(9.02, 9.75, .12);
    const fold = [0, 1, 2, 3, 4].map(i => go(9.95 + i * .04, 10.35 + i * .04));
    cards.forEach((c, i) => {
      const a = slot(i), b = slot(SLOT_AFTER[i]);
      let x = mix(a.x, b.x, drag), y = mix(a.y, b.y, drag), s = 1, o = 1;
      if (i === 0) {
        const z = c.zoom ** (1 - pull), k = (z - 1) / (c.zoom - 1 || 1), m = { x: ms.offsetLeft, y: ms.offsetTop };
        const spread = go(8.45, 8.9), mid = { x: (W - cw) / 2, y: slot(0).y };   // rest in the middle first
        x = mix(mid.x, x, spread); y = mix(mid.y, y, spread);
        x = mix(x, m.x - 2 * c.f * c.zoom, k); y = mix(y, m.y - 2 * c.f * c.zoom, k); s = z;
        c.el.style.setProperty('--edge', lin(7.9, 8.3));
        c.el.style.setProperty('--rest', lin(7.85, 8.25));
      } else {
        const out = go(8.45, 8.9), from = { x: (W - cw) / 2, y: slot(0).y };
        x = mix(from.x, x, out); y = mix(from.y, y, out); o = lin(8.45, 8.5);
      }
      if (i === 2) y -= lift * cw * .14;
      const f = fold[i], d = clamp((D - .66 - i * .045) / .16);
      const over = ease(clamp(d / .55)), down = ease(clamp((d - .55) / .45));
      if (f > 0) {                                     // aside into a pile, then over the folder and down into it
        const s2 = fw * .62 / cw, tx = folder.x + fw * (.13 + i * .03), ty = folder.y - fw * .06 + i * fw * .022;
        const px = (phone ? (W - fw * .74) / 2 : W / 2 + W * .035) + i * fw * .03;
        const py = (phone ? folder.y + fw * .74 + 30 : H * .4 - fw * .46) + i * fw * .022;
        x = mix(mix(x, px, f), tx, over); y = mix(mix(mix(y, py, f), ty - fw * .3, over), ty, down); s = mix(1, s2, f);
        o *= 1 - lin(11.5, 11.7);
      }
      show(c.el, onPages ? o : 0);
      // Only the top of a page shows once it is in the folder.
      const hidden = down * (100 - 100 * fw * .6 / (cw * 1.36 * s));
      c.sheet.style.clipPath = hidden > 0 ? `inset(-20px -20px ${hidden}% -20px)` : '';
      c.label.style.opacity = lin(8.85, 9) * (1 - clamp(f * 5));
      c.el.classList.toggle('held', i === 2 && lift > .3);
      c.el.classList.toggle('filed', f > .5);
      c.el.style.zIndex = f > 0 ? (over < 1 ? 10 - i : i + 1) : i === 2 && lift > 0 ? 9 : i === 0 ? 8 : 5 - i;
      c.el.style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${TILT[i] * f}deg)`;
    });
    const folderOn = D > 0 ? 1 - lin(11.5, 11.7) : 0;
    show(folderBack, folderOn); show(folderFront, folderOn);
    pens.forEach((path, i) => {
      const [a, b] = PEN_TIMES[i], p = clamp((D - a) / (b - a));
      path.style.setProperty('--p', p);
      path.style.visibility = p > 0 ? 'inherit' : 'hidden';
    });
    show(folderName, Math.min(lin(10.57, 10.7), 1 - lin(11.5, 11.7)));
    fileRows.forEach((li, i) => li.style.opacity = Math.min(lin(10.6 + i * .04, 10.7 + i * .04), 1 - lin(11.5, 11.7)));

    // Your turn.
    price.style.opacity = lin(12.84, 12.94);           // the orange covers the window from 12.84 on
    price.style.pointerEvents = T < 12.84 ? 'none' : '';
    const n = Math.round(lin(11.75, 12.15) * yoursChars.length);
    yoursChars.forEach((c, i) => c.classList.toggle('v', i >= n));

    scenes.forEach((s, i) => {
      const [a, b] = CAPTIONS[i];
      show(s, during(a, b, .12));
      s.style.transform = `translateY(${(1 - go(a, a + .2)) * 18}px)`;
    });

    // The dot.
    let i = 0;
    while (i + 1 < ROUTE.length && T >= ROUTE[i + 1][0]) i++;
    const [from, to, name] = ROUTE[i], p = i ? go(from, to) : 1;
    const B = places[name](), A = p < 1 ? places[ROUTE[i - 1][2]]() : B;
    const d = {};
    for (const k of ['x', 'y', 'w', 'h', 'r']) d[k] = mix(A[k], B[k], p);
    if (name !== 'flood') d.y -= Math.sin(p * Math.PI) * Math.min(60, Math.hypot(A.x - B.x, A.y - B.y) * .12);
    dot.style.width = d.w + 'px'; dot.style.height = d.h + 'px'; dot.style.borderRadius = d.r + 'px';
    dot.style.transform = `translate(${d.x}px, ${d.y}px)`;
    // While the camera pulls back there is no caret to show.
    dot.style.opacity = T > 7.7 && T < 8.85 ? 0 : name === 'card' ? lin(8.85, 9) : '';
    dot.classList.toggle('blink', idle && p === 1 && !!B.caret && T < 7.7);
  };

  // ── Run only while something moves ──
  const goal = () => clamp(-story.getBoundingClientRect().top / (story.offsetHeight - H)) * (END + WAIT + DRAW);
  let running = false, started = 0, last = 0;
  const tick = now => {
    started ||= now;
    const dt = Math.min(50, now - (last || now)); last = now;
    desk = clamp((now - started - 600) / 5200);
    const g = goal(), gap = g - R;
    R = Math.abs(gap) < .002 || Math.abs(gap) > 4 ? g : R + gap * (1 - Math.exp(-dt / 90));
    T = R < HOLD ? R : Math.max(HOLD, R - WAIT);
    D = clamp((T - FOLD) / DRAW);
    if (T > FOLD) T = Math.max(FOLD, T - DRAW);
    const done = R === g && desk >= 1;
    render(done);
    if (done) { running = false; last = 0; } else requestAnimationFrame(tick);
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  const relayout = () => { measure(); wake(); };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', relayout);
  stage.addEventListener('animationend', wake);        // a date that has just dropped in has moved: place the dot again
  document.fonts?.ready.then(relayout);
  // The "why" screen lives inside the pinned stage, so its link goes to the moment when every point is showing.
  const toWhy = () => scrollTo(0, story.offsetTop + (story.offsetHeight - H) * 1.5 / (END + WAIT + DRAW));
  $('a[href="#why"]').addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', '#why'); toWhy(); });
  addEventListener('popstate', () => { if (location.hash === '#why') toWhy(); });
  if (location.hash === '#why') addEventListener('load', () => requestAnimationFrame(toWhy));

  // Below the story: the texts around the screenshot and the questions rise in once, as they come into the window.
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.real h2, .real dl > div, .faq h2, .faq dl > div').forEach(el => { el.classList.add('rise'); seen.observe(el); });

  const late = $('.late');                             // the footer's drawing fades in when it comes into the window
  const payer = $('.payer');                           // and so does Otto, beside the price
  [late, payer].forEach(el => { el.classList.add('draw'); seen.observe(el); });
  // Footer parallax: the page slides off the drawing, the stars lag most and the moon rises. All of it is at rest at the bottom.
  const footer = $('footer'), ending = $('.ending'), moon = $('.moon'), stars = $('.stars');
  let depth = 1, drifting = false;                     // 1 = footer just below the window, 0 = fully in view
  const drift = () => {
    const b = footer.getBoundingClientRect(), to = 1 - clamp((innerHeight - b.top) / b.height);
    depth = Math.abs(to - depth) < .001 ? to : mix(depth, to, .1);
    ending.style.transform = `translateY(${-depth * b.height * .28}px)`;
    moon.setAttribute('transform', `translate(0 ${depth * 60})`);       // in the drawing's own units
    stars.setAttribute('transform', `translate(0 ${-depth * 45})`);
    drifting = depth !== to;
    if (drifting) requestAnimationFrame(drift);
  };
  const stir = () => { if (!drifting) { drifting = true; requestAnimationFrame(drift); } };
  addEventListener('scroll', stir, { passive: true });
  addEventListener('resize', stir);
  stir();

  measure();
  dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
  const partway = scrollY > innerHeight * .2;          // reloaded part-way: skip the drawing
  if (partway) started = -9000;
  running = true;
  tick(performance.now());                             // set the first view now, even if the tab is still in the background
  if (!partway) started = last = 0;                    // the drawing's clock starts when the page is really on screen
}
