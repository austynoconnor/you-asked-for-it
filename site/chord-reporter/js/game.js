/* Screens, input and scoring. */
(() => {
  const { PHYSICAL, letter, sort, parse, format, tapeRow } = Steno;
  const { CASES, WORDS, get } = Cases;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const same = (a, b) => a.length === b.length && a.every(k => b.includes(k));
  const byStroke = Object.fromEntries(Object.values(WORDS).map(w => [w.stroke, w.word]));

  /* ---------- saved progress and settings ---------- */
  const save = Object.assign(
    { medals: {}, best: 0, tap: matchMedia('(pointer: coarse)').matches, timer: true, sound: true, voice: false },
    (() => { try { return JSON.parse(localStorage.getItem('chord-reporter')) || {}; } catch { return {}; } })()
  );
  const store = () => { try { localStorage.setItem('chord-reporter', JSON.stringify(save)); } catch { /* private mode */ } };
  Sound.on = save.sound;

  const say = text => { $('#live').textContent = text; };
  function speak(text) {
    if (!save.voice || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.rate = 0.85; u.lang = 'en-US';
    speechSynthesis.speak(u);
  }

  /* ---------- keyboard markup ---------- */
  // [steno keys, column, row, row span, printed label]
  const LAYOUT = [
    ['S-', 1, 1, 2, 'Q A'], ['T-', 2, 1, 1, 'W'], ['K-', 2, 2, 1, 'S'], ['P-', 3, 1, 1, 'E'], ['W-', 3, 2, 1, 'D'],
    ['H-', 4, 1, 1, 'R'], ['R-', 4, 2, 1, 'F'], ['*', 5, 1, 2, 'T Y'],
    ['-F', 6, 1, 1, 'U'], ['-R', 6, 2, 1, 'J'], ['-P', 7, 1, 1, 'I'], ['-B', 7, 2, 1, 'K'], ['-L', 8, 1, 1, 'O'], ['-G', 8, 2, 1, 'L'],
    ['-T', 9, 1, 1, 'P'], ['-S', 9, 2, 1, ';'], ['-D', 10, 1, 1, '['], ['-Z', 10, 2, 1, "'"],
    ['A-', 3, 3, 1, 'C'], ['O-', 4, 3, 1, 'V'], ['-E', 6, 3, 1, 'N'], ['-U', 7, 3, 1, 'M']
  ];
  const keyboardHTML = () => `<div class="keys">${LAYOUT.map(([k, c, r, span, q]) =>
    `<div class="key" data-k="${k}" style="grid-area:${r}/${c}/span ${span}/span 1"><b>${letter(k)}</b><i>${q}</i></div>`).join('')}</div>`;

  /* ---------- input: many keys down, one stroke out ---------- */
  const held = new Map();   // physical source -> steno key
  let stroke = new Set();
  let onStroke = null;      // current screen's handler
  let target = null;        // lets tap mode finish a word by itself

  function paintPressed() {
    $$('.key').forEach(el => el.classList.toggle('down', stroke.has(el.dataset.k)));
  }
  function clearStroke() { held.clear(); stroke = new Set(); paintPressed(); }
  function send() {
    const keys = sort(stroke);
    clearStroke();
    if (keys.length && onStroke) onStroke(keys);
  }
  function press(source, key) {
    if (!onStroke) return;
    Sound.key();
    if (save.tap) {
      stroke.has(key) ? stroke.delete(key) : stroke.add(key);
      paintPressed();
      if (target && same(sort(stroke), target)) send();
      return;
    }
    held.set(source, key); stroke.add(key); paintPressed();
  }
  function release(source) {
    if (save.tap || !held.delete(source)) return;
    if (!held.size) send();
  }

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('dialog')) return;
    if (e.key === 'Escape' && $('.play')) return home();
    if (!onStroke) return;
    if (save.tap && (e.code === 'Space' || e.code === 'Enter') && !e.target.closest('button')) { e.preventDefault(); return send(); }
    if (save.tap && e.code === 'Backspace') { e.preventDefault(); return clearStroke(); }
    const key = PHYSICAL[e.code];
    if (!key) return;
    e.preventDefault();
    if (touch) { touch = false; coach(coached, coachLit); }
    if (!e.repeat) press(e.code, key);
  });
  addEventListener('keyup', e => release(e.code));
  addEventListener('blur', clearStroke);
  addEventListener('pointerdown', e => {
    const el = e.target.closest('.key');
    if (!el || !el.dataset.k) return;
    e.preventDefault();
    press('p' + e.pointerId, el.dataset.k);
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => release('p' + e.pointerId));

  /* ---------- shared bits ---------- */
  let ticker = 0;
  function reset() { clearInterval(ticker); onStroke = null; target = null; coached = null; clearStroke(); window.speechSynthesis?.cancel(); }
  const medals = n => `<span class="medals" role="img" aria-label="${n} of 3 gavels">${[1, 2, 3].map(i => `<span class="${i <= n ? 'won' : ''}">${Art.gavel}</span>`).join('')}</span>`;

  const TOGGLES = [
    ['tap', 'Tap mode', 'Tap keys one at a time instead of holding them together'],
    ['timer', 'Judge timer', 'The judge loses patience while you write'],
    ['sound', 'Sound', 'Keys, gavels and mumbling'],
    ['voice', 'Voice', 'Read each line out loud']
  ];
  const togglesHTML = () => `<div class="toggles"><button class="toggle help-btn" data-go="help">How to play</button>${TOGGLES.map(([id, name, tip]) =>
    `<button class="toggle" data-toggle="${id}" aria-pressed="${save[id]}" title="${tip}">${name}</button>`).join('')}</div>`;
  function setToggle(id, v) {
    save[id] = v; store();
    if (id === 'sound') Sound.on = v;
    if (id === 'voice' && !v) window.speechSynthesis?.cancel();
    if (id === 'tap') { clearStroke(); const h = $('.howto'); if (h) h.innerHTML = howto(); }
    if (id === 'timer') $('.patience:not(.clock)')?.classList.toggle('off', !v);
    $$(`[data-toggle="${id}"]`).forEach(b => b.setAttribute('aria-pressed', v));
  }
  // The key printed on a normal keyboard for each steno key.
  const PRINTED = { 'S-':'A','T-':'W','K-':'S','P-':'E','W-':'D','H-':'R','R-':'F','A-':'C','O-':'V','*':'T','-E':'N','-U':'M','-F':'U','-R':'J','-P':'I','-B':'K','-L':'O','-G':'L','-T':'P','-S':';','-D':'[','-Z':"'" };
  let touch = matchMedia('(pointer: coarse)').matches;
  let coached = null, coachLit = false;
  function howto() {
    if (!coached) return '';
    if (!coachLit) return 'Write the word in yellow. Wait a moment and the keys light up.';
    const many = coached.keys.length > 1;
    if (touch) return save.tap ? (many ? 'Tap the lit keys, one by one.' : 'Tap the lit key.') : (many ? 'Hold all the lit keys, then let go.' : 'Tap the lit key.');
    const caps = coached.segs.flatMap((g, i) => g.keys.map(k => `<kbd data-seg="${i % 5}">${PRINTED[k]}</kbd>`)).join('');
    if (!many) return `Press ${caps} on your keyboard.`;
    return save.tap ? `Press ${caps} one by one.` : `Hold ${caps} together, then let go.`;
  }
  function coach(item, lit) { coached = item; coachLit = lit; const h = $('.howto'); if (h) h.innerHTML = howto(); }

  /* ---------- how to play, and the sound chart ---------- */
  const CHART = [
    ['Start of a word', 'Left hand', 'B=PW C=K CH=KH D=TK F=TP G=TKPW H=H J=SKWR K=K L=HR M=PH N=TPH P=P QU=KW R=R S=S SH=SH T=T TH=TH V=SR W=W'],
    ['Middle', 'Thumbs', 'a=A e=E i=EU o=O u=U oo=AO a…e=AEU ee=AOE i…e=AOEU o…e=OE'],
    ['End of a word', 'Right hand', 'b=-B ch=-FP d=-D g=-G k=-BG l=-L m=-PL n=-PB ng=-PBG p=-P r=-R s=-S sh=-RB t=-T z=-Z']
  ];
  const caps = keys => keys.map(k => `<kbd>${touch ? letter(k) : PRINTED[k]}</kbd>`).join('');
  const catKeys = () => { const c = get('cat'); return keyboardHTML().replace(/data-k="([^"]+)"/g, (m, k) => { const i = c.segs.findIndex(g => g.keys.includes(k)); return i < 0 ? m.replace('data-k', 'data-x') : `data-x="${k}" data-seg="${i}"`; }); };
  function help() {
    if ($('dialog')) return;
    const d = document.createElement('dialog');
    d.className = 'help';
    d.innerHTML = `
      <div class="help-top"><h2>How to play</h2><button class="btn ghost close">Close</button></div>
      <p class="lead">You write a whole word in one press. Here is “cat”.</p>
      ${catKeys()}
      <ol class="steps">
        <li data-seg="0"><b>c</b><span>Your left hand starts the word.</span></li>
        <li data-seg="1"><b>a</b><span>Your thumbs do the middle.</span></li>
        <li data-seg="2"><b>t</b><span>Your right hand ends it.</span></li>
      </ol>
      <p>${touch ? 'Tap the lit keys in any order. The word finishes by itself.' : `Hold ${caps(get('cat').keys)} together, then let go. The big letter on a key is its sound. The small letter is the key to press on your keyboard.`}</p>
      <h3>Good to know</h3>
      <ul>
        <li>Write what you hear. Spelling does not matter.</li>
        <li>Some sounds need two or more keys. The game shows you each one.</li>
        <li>Stuck? Wait a moment and the right keys light up.</li>
        <li>Too many keys to hold? Turn on <strong>Tap mode</strong> and press them one by one. Press a key again to undo it.</li>
        <li>Want more time? Turn off <strong>Judge timer</strong>.</li>
      </ul>
      <h3>Sound chart</h3>
      <p>${touch ? 'Letters shown are the big letters on the keys.' : 'Letters shown are the keys on your keyboard.'}</p>
      <div class="chart">${CHART.map(([name, hand, list]) => `<section><h4>${name}<small>${hand}</small></h4><dl>${list.split(' ').map(x => { const [t, k] = x.split('='); return `<div><dt>${t}</dt><dd>${caps(parse(k))}</dd></div>`; }).join('')}</dl></section>`).join('')}</div>`;
    app.append(d);
    clearStroke();
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.close')) { d.close(); d.remove(); } });
    d.showModal();
  }

  app.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.toggle) { setToggle(b.dataset.toggle, !save[b.dataset.toggle]); b.blur(); }
    else if (b.dataset.case) openCase(+b.dataset.case);
    else if (b.dataset.go === 'home') home();
    else if (b.dataset.go === 'night') night();
    else if (b.dataset.go === 'help') help();
  });

  /* ---------- home ---------- */
  function home() {
    reset();
    const next = Math.max(0, CASES.findIndex(c => !save.medals[c.id]));
    const started = Object.keys(save.medals).length;
    app.innerHTML = `
      <main class="home">
        <nav class="site"><a href="../"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5l-7 7 7 7M4 12h16"/></svg>You Asked For It</a><a href="../#chord-reporter">Vote for this game</a></nav>
        <header class="hero">
          <div class="hero-copy">
            <h1>Chord<br>Reporter</h1>
            <p>Court reporters write whole words in one press. Learn how, by taking the record at eight very silly trials.</p>
            <div class="row">
              <button class="btn" data-case="${next}">${started ? `Continue with the ${CASES[next].who}` : 'Take your seat'}</button>
              <button class="btn ghost" data-go="help">How to play</button>
              <button class="btn ghost" data-go="night">Night Court${save.best ? `, best ${save.best}` : ''}</button>
            </div>
          </div>
          <div class="hero-judge">${Art.judge}<div class="bench"><span>Order in the court</span></div></div>
        </header>
        <section class="docket" aria-labelledby="docket">
          <h2 id="docket">Today’s docket</h2>
          <ol>${CASES.map((c, i) => `
            <li><button class="file" data-case="${i}">
              <span class="mug mug-${i % 4}">${Art[c.id]}</span>
              <span class="file-text"><strong>The People v. The ${c.who}</strong><span>${c.charge}</span></span>
              <span class="file-foot"><span>${c.learn}</span>${medals(save.medals[c.id] || 0)}</span>
            </button></li>`).join('')}</ol>
        </section>
        <footer><p>These are real strokes. They match the standard dictionary in Plover, the free steno software, so what you learn here works there. <a href="../">See more projects and vote</a></p>${togglesHTML()}</footer>
      </main>`;
    scrollTo(0, 0);
  }

  /* ---------- courtroom ---------- */
  function courtroom({ who, title, step, bar }) {
    const presiding = who === 'judge' ? Art.gooseJudge : Art.judge;
    app.innerHTML = `
      <main class="play">
        <nav class="bar"><a class="back exit" href="../"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5l-7 7 7 7M4 12h16"/></svg>All projects</a><button class="back" data-go="home">Docket</button><h1>${title}</h1><span class="step">${step}</span>${togglesHTML()}</nav>
        <section class="scene">
          <div class="judge">${presiding}<div class="quip" hidden></div>
            <div class="bench"><div class="patience ${bar === 'Time' ? 'clock' : save.timer ? '' : 'off'}" ${bar ? '' : 'hidden'}><span>${bar || ''}</span><div><i></i></div></div></div></div>
          <div class="bubble"><div class="line"></div><div class="note"></div></div>
          <div class="witness"><div class="who">${Art[who]}</div><div class="box"></div></div>
        </section>
        <section class="desk">
          <div class="tape" aria-hidden="true"><ol></ol></div>
          <div class="machine"><div class="sounds"></div>${keyboardHTML()}<p class="howto">${howto()}</p></div>
        </section>
        <div class="overlay" hidden></div>
      </main>`;
    scrollTo(0, 0);
  }
  function overlay(html, onMain) {
    onStroke = null; clearStroke();
    const o = $('.overlay');
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    o.hidden = false;
    const main = $('.main', o);
    main?.addEventListener('click', () => { o.hidden = true; onMain(); });
    setTimeout(() => main?.focus(), 350); // a held steno key must not close the card
  }
  function talk(who, words) {
    Sound.talk(who, Math.min(8, words * 2));
    const w = $('.who'); if (!w) return;
    w.classList.remove('talking'); void w.offsetWidth; w.classList.add('talking');
  }
  let quipTimer = 0;
  function quip(text) {
    const q = $('.quip'); if (!q || !text) return;
    q.textContent = text; q.hidden = false;
    $('.judge').classList.add('talking');
    clearTimeout(quipTimer);
    quipTimer = setTimeout(() => { q.hidden = true; $('.judge')?.classList.remove('talking'); }, 4200);
  }
  function printTape(keys, word, ok) {
    const li = document.createElement('li');
    li.className = ok ? '' : 'bad';
    li.innerHTML = `<pre>${tapeRow(keys)}</pre><span>${word}</span>`;
    const ol = $('.tape ol'); ol.append(li);
    while (ol.children.length > 9) ol.firstChild.remove();
  }
  function showHint(item) {
    $$('.machine .key').forEach(el => {
      const i = item ? item.segs.findIndex(s => s.keys.includes(el.dataset.k)) : -1;
      el.dataset.seg = i < 0 ? '' : i % 5;
    });
    $('.sounds').innerHTML = item ? item.segs.map((s, i) =>
      `<span data-seg="${i % 5}"><b>${s.text}</b>${format(s.keys)}</span>`).join('') : '';
  }
  const names = keys => keys.map(k => letter(k)).join(' ');
  const nameKeys = keys => keys.map(k => touch ? letter(k) : `${letter(k)} (your ${PRINTED[k]} key)`).join(' and ');
  function explain(got, want) {
    const missing = want.filter(k => !got.includes(k)), extra = got.filter(k => !want.includes(k));
    const heard = byStroke[format(got)];
    return [heard && `That says “${heard}”.`, missing.length && `You missed ${nameKeys(missing)}.`, extra.length && `Leave out ${nameKeys(extra)}.`].filter(Boolean).join(' ');
  }

  // Many keyboards drop keys when several are held. Spot it and offer tap mode.
  let dropped = 0;
  function watchForDroppedKeys(got, want) {
    if (save.tap || touch) return;
    const subset = got.length < want.length && got.every(k => want.includes(k));
    dropped = subset && want.length >= 3 ? dropped + 1 : 0;
    if (dropped < 3) return;
    dropped = 0;
    const h = $('.howto');
    h.innerHTML = 'Some keyboards miss keys when you hold many at once. <button class="mini">Use tap mode</button>';
    $('.mini', h).onclick = () => setToggle('tap', true);
  }

  /* ---------- a word waiting to be written ---------- */
  function expect(item, { hint, hintAfter = 0, onHit, onMiss }) {
    let hinted = false, timer = 0;
    const reveal = () => { hinted = true; showHint(item); coach(item, true); };
    target = item.keys;
    showHint(null); coach(item, false);
    hint ? reveal() : hintAfter && (timer = setTimeout(reveal, hintAfter));
    onStroke = got => {
      const ok = same(got, item.keys);
      printTape(got, ok ? item.word : byStroke[format(got)] || '?', ok);
      if (ok) { dropped = 0; clearTimeout(timer); $('.note').textContent = ''; onHit({ hinted }); return; }
      Sound.miss(); clearTimeout(timer); reveal(); $('.quip').hidden = true;
      const text = explain(got, item.keys);
      $('.note').textContent = text; say(text);
      got.filter(k => !item.keys.includes(k)).forEach(k => flash($(`.key[data-k="${k}"]`), 'wrong'));
      flash($('.bubble'), 'shake');
      watchForDroppedKeys(got, item.keys);
      onMiss?.();
    };
    return () => clearTimeout(timer);
  }
  function flash(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 450); }

  /* ---------- a case: practice, trial, verdict ---------- */
  function openCase(i) {
    reset();
    const c = CASES[i];
    courtroom({ who: c.id, title: `The People v. The ${c.who}`, step: 'Practice' });
    overlay(`
      <p class="stamp">Case ${i + 1}</p>
      <h2>The People v. The ${c.who}</h2>
      <p class="charge">${c.charge}.</p>
      ${i === 0 ? '<p>You will write whole words in one press. We start with one key, and the game shows you every key to use. No timer on this one.</p>' : `<p>New today: <strong>${c.learn}</strong>.</p>`}
      <div class="row"><button class="btn main">${i === 0 ? 'Start' : 'Practice first'}</button><button class="btn ghost skip">Skip to the trial</button></div>`,
      () => practice(i));
    $('.skip').onclick = () => { $('.overlay').hidden = true; trial(i); };
  }

  function practice(i) {
    const c = CASES[i];
    const sounds = c.sounds.map(([s, text, tip]) => {
      const keys = parse(s), w = byStroke[s];
      return { word: text, tip, keys, segs: w === text ? get(w).segs : [{ text, keys }] };
    });
    // Learn three words with the keys lit, then write the same three without them.
    const items = [...sounds];
    for (let k = 0; k < c.drill.length; k += 3) {
      const set = c.drill.slice(k, k + 3).map(get);
      items.push(...set, ...set.map(w => ({ ...w, recall: true })));
    }
    let n = 0;
    const next = () => {
      if (n === items.length) {
        Sound.gavel();
        return overlay(`<h2>All rise</h2><p>The ${c.who.toLowerCase()} is ready to talk. Write down every word. If you get stuck, wait a moment and the keys light up.</p>
          <div class="row"><button class="btn main">Start the trial</button></div>`, () => trial(i));
      }
      const it = items[n];
      $('.step').textContent = `Practice ${n + 1} of ${items.length}`;
      $('.line').innerHTML = `<span class="word now big">${it.word}</span>${it.tip || it.recall ? `<span class="tip">${it.tip || 'Now without the lights.'}</span>` : ''}`;
      say(it.recall ? it.word : `${it.word}. Press ${nameKeys(it.keys)}`); speak(it.word);
      expect(it, { hint: !it.recall, hintAfter: 3000, onHit() { Sound.good(n % 8); n++; next(); } });
    };
    talk(c.id, 2); next();
  }

  function trial(i) {
    reset();
    const c = CASES[i], lines = c.lines.map(l => l.split(' ').map(get));
    courtroom({ who: c.id, title: `The People v. The ${c.who}`, step: '', bar: i ? 'Patience' : '' });
    const total = lines.flat().length, lasts = 62 - i * 2.5;
    let li = 0, wi = 0, misses = 0, hints = 0, patience = 100, combo = 0, started = 0, last = 0, stopHint = () => {};
    const paint = () => {
      const f = $('.patience i'); if (!f) return;
      f.style.transform = `scaleX(${patience / 100})`;
      $('.judge').style.setProperty('--rage', 1 - patience / 100);
      $('.patience').classList.toggle('low', patience < 30);
    };
    ticker = setInterval(() => {
      const now = performance.now(), dt = Math.min(500, now - last) / 1000; last = now;
      if ($('dialog') || !i || !started || !save.timer || document.hidden) return;
      patience = Math.max(0, patience - dt * 100 / lasts); paint();
      if (!patience) lose();
    }, 100);

    function lose() {
      reset(); stopHint(); Sound.gavel(); Sound.lose();
      overlay(`<p class="stamp">Contempt of court</p><h2>The judge ran out of patience</h2>
        <p>You had ${lines.slice(0, li).flat().length + wi} of ${total} words on the record. Go again, or turn off the judge timer and take your time.</p>
        <div class="row"><button class="btn main">Try again</button><button class="btn ghost calm">Turn off the timer</button></div>`, () => trial(i));
      $('.calm').onclick = () => { setToggle('timer', false); trial(i); };
    }
    const showLine = () => {
      $('.step').textContent = `Line ${li + 1} of ${lines.length}`;
      $('.line').innerHTML = lines[li].map(w => `<span class="word">${w.word}</span>`).join(' ');
      const text = lines[li].map(w => w.word).join(' ');
      say(text); speak(text); talk(c.id, lines[li].length);
    };
    const next = () => {
      $$('.word').forEach((el, k) => { el.classList.toggle('done', k < wi); el.classList.toggle('now', k === wi); });
      stopHint = expect(lines[li][wi], {
        hintAfter: i < 2 ? 1800 : 2600,
        onHit({ hinted }) {
          started ||= performance.now();
          if (hinted) hints++;
          combo = hinted ? 0 : combo + 1; Sound.good(combo);
          patience = Math.min(100, patience + 10); paint();
          if (++wi < lines[li].length) return next();
          quip(c.quips[li]); wi = 0;
          if (++li === lines.length) return win();
          showLine(); next();
        },
        onMiss() { started ||= performance.now(); misses++; patience = Math.max(1, patience - 5); paint(); }
      });
    };
    function win() {
      const minutes = (performance.now() - started) / 60000;
      reset(); showHint(null); Sound.gavel(); Sound.win();
      const accuracy = Math.round(100 * total / (total + misses)), solo = Math.round(100 * (total - hints) / total), wpm = Math.round(total / minutes);
      const won = accuracy >= 95 && solo >= 80 ? 3 : accuracy >= 80 && solo >= 40 ? 2 : 1;
      save.medals[c.id] = Math.max(save.medals[c.id] || 0, won); store();
      const nextCase = CASES[i + 1];
      overlay(`<p class="stamp">${c.verdict}</p><h2>${c.sentence}</h2>${medals(won)}
        <dl><div><dt>Words a minute</dt><dd>${wpm}</dd></div><div><dt>Accuracy</dt><dd>${accuracy}%</dd></div><div><dt>Without hints</dt><dd>${solo}%</dd></div></dl>
        ${won < 3 ? '<p>For three gavels: 95% accuracy and 80% of words without hints.</p>' : ''}
        <div class="row"><button class="btn main">${nextCase ? `Next: the ${nextCase.who}` : 'Go to Night Court'}</button><button class="btn ghost again">Again</button><button class="btn ghost share">Copy result</button></div>
        <p><a href="../#chord-reporter">Having fun? Vote for this game</a></p>`,
        () => nextCase ? openCase(i + 1) : night());
      $('.again').onclick = () => trial(i);
      share(`I took the record in The People v. The ${c.who}. Verdict: ${c.verdict.toLowerCase()}. ${wpm} words a minute, ${accuracy}% accurate, in real steno.`);
    }
    showLine(); next();
  }
  function share(text) {
    const b = $('.share');
    b.onclick = async () => {
      const url = location.protocol.startsWith('http') ? ` ${location.origin}${location.pathname}` : '';
      try { await navigator.clipboard.writeText(text + url); b.textContent = 'Copied'; } catch { b.textContent = 'Copy is blocked here'; }
    };
  }

  /* ---------- Night Court: 60 seconds of random words ---------- */
  function night() {
    reset();
    const SECONDS = 60;
    let who = 'cat';
    courtroom({ who, title: 'Night Court', step: '0 points', bar: 'Time' });
    const open = CASES.filter((c, i) => i === 0 || save.medals[c.id]);
    const pool = [...new Set(open.flatMap(c => c.drill))].map(get);
    overlay(`<p class="stamp">60 seconds</p><h2>Night Court</h2>
      <p>Everyone is shouting at once. Write as many words as you can. Longer strokes score more, and a streak doubles, then triples your points.</p>
      <p>Words come from the trials you have finished: ${pool.length} so far.</p>
      <div class="row"><button class="btn main">Let them in</button></div>`, run);
    function run() {
      const ends = performance.now() + SECONDS * 1000;
      let points = 0, words = 0, streak = 0, prev = null, stopHint = () => {};
      ticker = setInterval(() => {
        const left = Math.max(0, ends - performance.now()) / 1000;
        $('.patience i').style.transform = `scaleX(${left / SECONDS})`;
        $('.patience').classList.toggle('low', left < 10);
        if (!left) finish();
      }, 100);
      const next = () => {
        let it; do it = pool[Math.floor(Math.random() * pool.length)]; while (it === prev); prev = it;
        if (words % 4 === 0 && words) { who = open[Math.floor(Math.random() * open.length)].id; $('.who').innerHTML = Art[who]; }
        $('.line').innerHTML = `<span class="word now big">${it.word}</span>`;
        speak(it.word); talk(who, 1);
        stopHint = expect(it, {
          hintAfter: 2000,
          onHit({ hinted }) {
            words++; streak = hinted ? 0 : streak + 1;
            points += it.keys.length * (streak >= 10 ? 3 : streak >= 5 ? 2 : 1);
            $('.step').textContent = `${points} points${streak >= 5 ? `, x${streak >= 10 ? 3 : 2}` : ''}`;
            Sound.good(streak); next();
          },
          onMiss() { streak = 0; }
        });
      };
      function finish() {
        reset(); stopHint(); Sound.gavel();
        const record = points > save.best;
        if (record) { save.best = points; store(); Sound.win(); }
        overlay(`<p class="stamp">${record ? 'New record' : 'Court is closed'}</p><h2>${points} points, ${words} words</h2>
          <p>${record ? 'Your best shift yet.' : `Your best is ${save.best}.`}</p>
          <div class="row"><button class="btn main">Again</button><button class="btn ghost" data-go="home">Docket</button><button class="btn ghost share">Copy result</button></div>`, night);
        share(`I survived Night Court with ${points} points and ${words} words, in real steno.`);
      }
      next();
    }
  }

  home();
})();
