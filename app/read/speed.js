// Speed-reading mode: one word at a time. Pure ES module, safe to import in Node (no DOM at top level).

const LOAD_ERROR = "This chapter isn't on this phone yet.";
const START_WPM = 250;
const MIN_WPM = 100;
const MAX_WPM = 700;
const STEP_WPM = 25;
const FIRST_PAUSE = 600;
const MIN_SIZE = 0.85;
const MAX_SIZE = 2;
const CLOSERS = /[)\]}"'”’»]+$/u;

// Correct any speed to 100..700 in steps of 25, falling back to 250 when broken.
function fixWpm(value) {
  const n = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN);
  if (!Number.isFinite(n)) return START_WPM;
  return Math.min(MAX_WPM, Math.max(MIN_WPM, Math.round((n - MIN_WPM) / STEP_WPM) * STEP_WPM + MIN_WPM));
}

// Correct chapter text size to 0.85..2, falling back to 1 when broken.
export function fixSize(value) {
  const n = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, n));
}

// Return a supported chapter font name, falling back to serif.
export function fixFont(value) {
  const s = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return s === 'sans' || s === 'easy' ? s : 'serif';
}

// Split one whitespace-free piece after each long dash, keeping the dash on the left part.
function splitDashes(piece) {
  if (!piece.includes('—')) return [piece];
  const out = [];
  let cur = '';
  for (const ch of piece) {
    cur += ch;
    if (ch === '—') { out.push(cur); cur = ''; }
  }
  if (cur) out.push(cur);
  return out;
}

// Classify a word ending: 2 for a sentence end, 1 for a comma/clause/dash, 0 otherwise.
function endKind(w) {
  const core = w.replace(CLOSERS, '');
  if (/[.!?]$/.test(core)) return 2;
  if (/[,;:—–-]$/.test(core)) return 1;
  return 0;
}

// Turn a chapter (array of verse strings, index 0 = verse 1) into display tokens, skipping missing verses.
export function tokens(chapter) {
  const out = [];
  (Array.isArray(chapter) ? chapter : []).forEach((verse, vi) => {
    if (typeof verse !== 'string') return;
    let first = true;
    for (const piece of verse.trim().split(/\s+/u)) {
      if (!piece) continue;
      for (const w of splitDashes(piece)) {
        out.push({ w, v: vi + 1, first, end: endKind(w) });
        first = false;
      }
    }
  });
  return out;
}

// Return the whole-word index of the letter to mark: 1st, 2nd, 3rd, 4th or 5th letter by word length.
export function pivot(word) {
  const w = String(word ?? '');
  const n = w.length;
  const size = (w.match(/\p{L}/gu) || []).length; // letters only: quotation marks and commas don't count
  const want = size <= 1 ? 1 : size <= 5 ? 2 : size <= 9 ? 3 : size <= 13 ? 4 : 5;
  let seen = 0;
  let last = -1;
  for (let i = 0; i < n; i++) {
    if (/\p{L}/u.test(w[i])) {
      seen++;
      last = i;
      if (seen === want) return i;
    }
  }
  return last < 0 ? 0 : last;
}

// Milliseconds a token is held at a given speed before pacing normalisation.
export function hold(token, wpm) {
  const base = 60000 / wpm;
  let ms = base;
  const letters = (String(token.w).match(/\p{L}/gu) || []).length;
  if (letters > 8) ms *= 1.3;
  if (token.end === 1) ms += base * 0.5;
  else if (token.end === 2) ms += base * 1.2;
  return ms;
}

// Hold times for a whole list, scaled so the total equals list.length * 60000 / wpm exactly.
export function paced(list, wpm) {
  if (!Array.isArray(list) || list.length === 0) return [];
  const raw = list.map((t) => hold(t, wpm));
  const total = raw.reduce((a, b) => a + b, 0);
  const target = list.length * 60000 / wpm;
  const k = total > 0 ? target / total : 1;
  return raw.map((x) => x * k);
}

// Index of the start of the current sentence, or the previous sentence when within 3 words of this one's start.
export function back(list, i) {
  if (!Array.isArray(list) || list.length === 0) return 0;
  const at = Math.max(0, Math.min(list.length - 1, Math.trunc(Number(i)) || 0));
  let s = 0;
  for (let k = at; k > 0; k--) {
    if (list[k - 1].end === 2) { s = k; break; }
  }
  if (at - s >= 3) return s;
  let p = 0;
  for (let k = s - 1; k > 0; k--) {
    if (list[k - 1].end === 2) { p = k; break; }
  }
  return Math.max(0, p);
}

// Index of the first token at or after a verse number, falling back to the start of the chapter.
function startIndex(list, verse) {
  const at = list.findIndex((t) => t.v === verse);
  if (at >= 0) return at;
  const after = list.findIndex((t) => t.v > verse);
  return after >= 0 ? after : 0;
}

// Build the speed-reading widget inside host and return { play, pause, place, close, setSize, setFont }.
// The speed has a button of its own beside Play; it opens Slower, the number and Faster, and nothing else.
// onState(playing) says when the words run, so the page can clear everything else away.
export function speed(host, options = {}) {
  const { load, next, name, wpm: startWpm, size: startSize, font: startFont, onPlace, onWpm, onState } = options;
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const clock = () => win.performance.now();

  // Create an element with optional class and text, never HTML.
  const el = (tag, cls, text) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  // Call a user callback without letting an exception stop the clock.
  const call = (fn, arg) => { if (typeof fn === 'function') { try { fn(arg); } catch (_) { /* keep going */ } } };

  let wpm = fixWpm(startWpm);
  let chapterSize = fixSize(startSize);
  let chapterFont = fixFont(startFont);
  let state = 'loading'; // loading | paused | playing | finished | error | closed
  let list = [];
  let dur = [];
  let idx = 0;
  let chapterRef = { b: '', c: 1, v: 1 };
  let startVerse = 1;
  let lastVerse = null;
  let raf = 0;
  let due = 0;
  let shownAt = 0;
  let firstHold = false;
  let loadSeq = 0;
  let closed = false;
  let wordSpans = [];
  let verseSpans = new Map();
  let curSpan = null;
  let curVerseEl = null;
  let curVerse = null;
  let lastLineTop = null;
  let followWaitUntil = 0;
  let followTimer = 0;
  let progTimer = 0;
  let programmatic = false;
  let progSmooth = false;
  let progTarget = 0;

  // --- markup (textContent only) ---
  const root = el('div', 'speed');
  root.setAttribute('data-font', chapterFont);
  root.style.setProperty('--rd-size', String(chapterSize));
  const stage = el('div', 'sp-stage');
  stage.setAttribute('aria-hidden', 'true');
  const refEl = el('div', 'sp-ref');
  const wrap = el('div', 'sp-wrap');
  const guides = el('div', 'sp-guides');
  guides.append(el('i', 'sp-guide'), el('i', 'sp-guide'));
  const wordEl = el('div', 'sp-word');
  const leftEl = el('span', 'sp-left');
  const pivEl = el('span', 'sp-piv');
  const rightEl = el('span', 'sp-right');
  wordEl.append(leftEl, pivEl, rightEl);
  wrap.append(guides, wordEl);
  stage.append(refEl, wrap);

  const chapterEl = el('div', 'sp-verse');
  const progress = el('div', 'sp-progress');
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-label', 'Chapter progress');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', '0');
  const fill = el('div', 'sp-progress-fill');
  progress.append(fill);

  const controls = el('div', 'sp-controls');
  const backBtn = el('button', 'sp-btn sp-back', 'Back');
  backBtn.type = 'button';
  backBtn.setAttribute('aria-label', 'Back one sentence');
  const playBtn = el('button', 'sp-btn sp-play', 'Play');
  playBtn.type = 'button';
  const slowBtn = el('button', 'sp-btn sp-slower', 'Slower');
  slowBtn.type = 'button';
  const wpmEl = el('span', 'sp-wpm');
  const fastBtn = el('button', 'sp-btn sp-faster', 'Faster');
  fastBtn.type = 'button';
  const pace = el('div', 'sp-pace');
  pace.hidden = true;
  pace.setAttribute('role', 'group');
  pace.setAttribute('aria-label', 'Reading speed');
  wpmEl.setAttribute('aria-live', 'polite');
  pace.append(slowBtn, wpmEl, fastBtn);
  const rateBtn = el('button', 'sp-btn sp-rate');
  rateBtn.type = 'button';
  const rateNum = el('b', '');
  rateBtn.append(rateNum, el('small', '', 'wpm'));
  controls.append(backBtn, playBtn, rateBtn, pace);
  root.append(stage, chapterEl, progress, controls);
  host.replaceChildren(root);

  // Ask the caller for a name, with a plain fallback such as "John 3:16".
  function label(ref) {
    let s = '';
    try { s = String(name(ref)); } catch (_) { s = ''; }
    if (s) return s;
    const book = ref.b !== undefined && ref.b !== '' ? ref.b + ' ' : '';
    return book + ref.c + (ref.v !== undefined ? ':' + ref.v : '');
  }

  // Chapter title without the verse number, e.g. "John 3".
  function chapterName(ref) {
    return label({ ...ref, v: 1 }).replace(/:\s*\d+\s*$/u, '');
  }

  // Valid starting verse (1 or more) from a ref.
  function verseOf(ref) {
    const v = Number(ref && ref.v);
    return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
  }

  // Refresh the "N words a minute" label.
  function drawWpm() {
    wpmEl.textContent = wpm + ' words a minute';
    rateNum.textContent = wpm;
    rateBtn.setAttribute('aria-label', 'Reading speed, ' + wpm + ' words a minute');
  }

  // Open or close the speed's own small panel.
  function showPace(open) {
    pace.hidden = !open;
    rateBtn.setAttribute('aria-expanded', String(open));
  }
  function onRate() { showPace(pace.hidden); }
  // A press anywhere else closes it, and so does Escape.
  function onOutside(e) { if (!pace.hidden && !pace.contains(e.target) && !rateBtn.contains(e.target)) showPace(false); }
  function onPaceKey(e) { if (e.key === 'Escape' && !pace.hidden) { e.stopPropagation(); showPace(false); rateBtn.focus(); } }

  // Apply the chosen chapter text size and font to the root.
  function drawType() {
    root.setAttribute('data-font', chapterFont);
    root.style.setProperty('--rd-size', String(chapterSize));
  }

  // Sync play/pause text, button availability and playing style with the current state.
  function drawControls() {
    const active = state === 'paused' || state === 'playing';
    root.classList.toggle('sp-playing', state === 'playing');
    call(onState, state === 'playing');
    playBtn.textContent = state === 'playing' ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-label', state === 'playing' ? 'Pause' : 'Play');
    playBtn.disabled = !active;
    backBtn.disabled = !active;
  }

  // Draw the chapter progress line (0..100) and expose the value to assistive tech.
  function drawProgress(override) {
    const total = list.length;
    const pct = override !== undefined ? override : (total ? Math.min(100, ((idx + 1) / total) * 100) : 0);
    fill.style.width = pct + '%';
    progress.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  // Size the word so its marked letter stays at the centre and long words shrink to fit, never wrapping.
  function fitWord() {
    wordEl.style.fontSize = '';
    const base = parseFloat(win.getComputedStyle(wordEl).fontSize) || 56;
    wordEl.style.fontSize = base + 'px';
    const avail = wrap.clientWidth;
    let L = leftEl.getBoundingClientRect().width;
    let P = pivEl.getBoundingClientRect().width;
    const R = rightEl.getBoundingClientRect().width;
    let size = base;
    if (avail > 0) {
      const extent = Math.max(L + P / 2, R + P / 2);
      if (extent > avail / 2) size = base * (avail / 2) / extent;
    }
    wordEl.style.fontSize = size + 'px';
    L = leftEl.getBoundingClientRect().width;
    P = pivEl.getBoundingClientRect().width;
    wordEl.style.transform = 'translate(' + (-(L + P / 2)) + 'px, -50%)';
  }

  // Paint the current token: left part, accent pivot letter, right part, reference above.
  function drawWord() {
    const tok = list[idx];
    if (!tok) {
      leftEl.textContent = '';
      pivEl.textContent = '';
      rightEl.textContent = '';
      refEl.textContent = '';
      return;
    }
    const p = pivot(tok.w);
    leftEl.textContent = tok.w.slice(0, p);
    pivEl.textContent = tok.w.slice(p, p + 1);
    rightEl.textContent = tok.w.slice(p + 1);
    refEl.textContent = label({ b: chapterRef.b, c: chapterRef.c, v: tok.v });
    fitWord();
  }

  // Draw the whole chapter once: verse groups with a small number and one span per word.
  function renderChapter() {
    wordSpans = new Array(list.length);
    verseSpans = new Map();
    curSpan = null;
    curVerseEl = null;
    curVerse = null;
    lastLineTop = null;
    const frag = doc.createDocumentFragment();
    let box = null;
    let verseNo = 0;
    for (let k = 0; k < list.length; k++) {
      const tok = list[k];
      if (!box || tok.v !== verseNo) {
        verseNo = tok.v;
        box = el('span', 'sp-v');
        box.dataset.v = String(verseNo);
        const num = el('span', 'sp-vn', String(verseNo));
        box.append(num, doc.createTextNode(' '));
        verseSpans.set(verseNo, box);
        frag.append(box);
      }
      const span = el('span', 'sp-vw', tok.w);
      span.dataset.i = String(k);
      box.append(span, doc.createTextNode(' '));
      wordSpans[k] = span;
    }
    chapterEl.replaceChildren(frag);
    chapterEl.scrollTop = 0;
  }

  // Move the current-word class and, when the verse changes, the current-verse class.
  function markCurrent(j) {
    const span = wordSpans[j] || null;
    if (curSpan !== span) {
      if (curSpan) curSpan.classList.remove('sp-vw-on');
      if (span) span.classList.add('sp-vw-on');
      curSpan = span;
    }
    const tok = list[j];
    const v = tok ? tok.v : null;
    if (v !== curVerse) {
      if (curVerseEl) curVerseEl.classList.remove('sp-v-on');
      curVerseEl = v !== null ? (verseSpans.get(v) || null) : null;
      if (curVerseEl) curVerseEl.classList.add('sp-v-on');
      curVerse = v;
    }
  }

  // Set the chapter scroll position ourselves, smooth only when motion is allowed.
  function setScroll(top, smooth) {
    programmatic = true;
    progSmooth = smooth;
    progTarget = top;
    if (progTimer) clearTimeout(progTimer);
    progTimer = setTimeout(() => { programmatic = false; progSmooth = false; progTimer = 0; }, smooth ? 700 : 60);
    if (!smooth) {
      const prev = chapterEl.style.scrollBehavior;
      chapterEl.style.scrollBehavior = 'auto';
      chapterEl.scrollTop = top;
      progTarget = chapterEl.scrollTop;
      chapterEl.style.scrollBehavior = prev;
    } else {
      chapterEl.scrollTop = top;
    }
  }

  // Scroll so a line sits one third from the top, or only when outside the middle third.
  function scrollLine(top, always, smooth) {
    const h = chapterEl.clientHeight;
    if (!h) return;
    const y = top - chapterEl.scrollTop;
    if (!always && y >= h / 3 && y <= (h * 2) / 3) return;
    setScroll(Math.max(0, top - h / 3), smooth);
  }

  // Put the current word's line in view, used when loading or after a layout change.
  function positionCurrent(smooth) {
    if (!curSpan) return;
    const top = curSpan.offsetTop;
    lastLineTop = top;
    scrollLine(top, true, smooth);
  }

  // Reveal the current word when paused, without moving if it is already in the middle third.
  function revealCurrent() {
    if (!curSpan) return;
    const top = curSpan.offsetTop;
    lastLineTop = top;
    scrollLine(top, false, true);
  }

  // Check the line only when the word's offsetTop changed from the last word's.
  function followOnWord(span) {
    if (!span) return;
    const top = span.offsetTop;
    if (top === lastLineTop) return;
    lastLineTop = top;
    if (state !== 'playing') return;
    if (clock() < followWaitUntil) return;
    scrollLine(top, false, true);
  }

  function clearFollowTimer() {
    if (followTimer) { clearTimeout(followTimer); followTimer = 0; }
  }

  // Wait three seconds after a hand scroll before following again.
  function waitAfterHandScroll() {
    if (state !== 'playing') return;
    followWaitUntil = clock() + 3000;
    clearFollowTimer();
    followTimer = setTimeout(() => {
      followTimer = 0;
      if (state !== 'playing' || !curSpan) return;
      const top = curSpan.offsetTop;
      lastLineTop = top;
      scrollLine(top, false, true);
    }, 3000);
  }

  // Replace the area under the word with a message and optional real buttons.
  function panel(text, buttons) {
    chapterEl.replaceChildren();
    chapterEl.append(el('p', 'sp-msg', text));
    if (buttons && buttons.length) {
      const row = el('div', 'sp-actions');
      for (const b of buttons) {
        const btn = el('button', 'sp-btn', b.label);
        btn.type = 'button';
        btn.addEventListener('click', b.run);
        row.append(btn);
      }
      chapterEl.append(row);
    }
  }

  // Report the current place to the caller.
  function announce() {
    if (!list.length) return;
    call(onPlace, { b: chapterRef.b, c: chapterRef.c, v: list[idx].v });
  }

  // Redraw word, progress and current chapter marks for the current index, then report the place.
  function place() {
    if (!list.length || (state !== 'paused' && state !== 'playing')) return;
    drawWord();
    drawProgress();
    markCurrent(idx);
    lastVerse = list[idx].v;
    announce();
  }

  // Stop at the end of the chapter and offer the next one; never continue on its own.
  function finish() {
    state = 'finished';
    firstHold = false;
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
    clearFollowTimer();
    idx = Math.max(0, list.length - 1);
    drawProgress(100);
    drawControls();
    let nextRef = null;
    try { nextRef = typeof next === 'function' ? next({ ...chapterRef }) : null; } catch (_) { nextRef = null; }
    const buttons = [];
    if (nextRef) buttons.push({ label: 'Go on to ' + chapterName(nextRef), run: () => loadChapter(nextRef, verseOf(nextRef)) });
    panel(chapterName(chapterRef) + ', finished', buttons);
  }

  // One animation-frame clock: advance when due, one word per frame at most, never skipping.
  function frame(t) {
    raf = 0;
    if (state !== 'playing') return;
    if (t >= due) {
      if (idx + 1 >= list.length) { finish(); return; }
      idx++;
      firstHold = false;
      drawWord();
      drawProgress();
      markCurrent(idx);
      followOnWord(curSpan);
      shownAt = t;
      const tok = list[idx];
      if (tok.v !== lastVerse) { lastVerse = tok.v; announce(); }
      due += dur[idx];
      if (due <= t) due = t + dur[idx];
    }
    raf = win.requestAnimationFrame(frame);
  }

  // Start playing from the current word, holding the first word for 600 ms.
  function play() {
    if (state !== 'paused' || !list.length) return;
    state = 'playing';
    firstHold = true;
    lastVerse = list[idx].v;
    followWaitUntil = 0;
    clearFollowTimer();
    drawControls();
    shownAt = clock();
    due = shownAt + FIRST_PAUSE;
    if (!raf) raf = win.requestAnimationFrame(frame);
  }

  // Pause on the current word and report the place.
  function pause() {
    if (state !== 'playing') return;
    state = 'paused';
    firstHold = false;
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
    clearFollowTimer();
    followWaitUntil = 0;
    drawControls();
    announce();
  }

  // Toggle between playing and paused (used by the word area and the play button).
  function togglePlay() {
    if (state === 'playing') pause();
    else if (state === 'paused') play();
  }

  // Go to the start of this sentence, or the previous one when near this sentence's start.
  function backOne() {
    if (!list.length || (state !== 'paused' && state !== 'playing')) return;
    const j = back(list, idx);
    if (j === idx) return;
    idx = j;
    if (state === 'playing') {
      firstHold = false;
      drawWord();
      drawProgress();
      markCurrent(idx);
      followOnWord(curSpan);
      shownAt = clock();
      const changed = list[idx].v !== lastVerse;
      lastVerse = list[idx].v;
      if (changed) announce();
      due = shownAt + dur[idx];
    } else {
      place();
      revealCurrent();
    }
  }

  // Change the speed (corrected to 100..700 in steps of 25), keeping the current word's progress and calling onWpm.
  function setWpm(value) {
    const nextWpm = fixWpm(value);
    if (nextWpm === wpm) return;
    wpm = nextWpm;
    drawWpm();
    if (state === 'playing' && list.length) {
      const t = clock();
      const span = Math.max(1, due - shownAt);
      const frac = Math.min(0.99, Math.max(0, (t - shownAt) / span));
      dur = paced(list, wpm);
      const windowLen = firstHold ? FIRST_PAUSE : dur[idx];
      shownAt = t - windowLen * frac;
      due = shownAt + windowLen;
    }
    call(onWpm, wpm);
  }

  // Keep the current place in view after a chapter text size or font change.
  function afterTypeChange() {
    if (!list.length || (state !== 'paused' && state !== 'playing')) return;
    fitWord();
    if (curSpan) positionCurrent(false);
  }

  // Change the chapter text size (corrected to 0.85..2) and the font, updating the root.
  function setSize(value) {
    chapterSize = fixSize(value);
    drawType();
    afterTypeChange();
    return chapterSize;
  }

  function setFont(value) {
    chapterFont = fixFont(value);
    drawType();
    afterTypeChange();
    return chapterFont;
  }

  // Load a chapter, tokenise it, pace it and open it paused at the requested verse.
  function loadChapter(target, verse) {
    const seq = ++loadSeq;
    chapterRef = { ...target };
    startVerse = verse;
    state = 'loading';
    firstHold = false;
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
    clearFollowTimer();
    followWaitUntil = 0;
    programmatic = false;
    if (progTimer) { clearTimeout(progTimer); progTimer = 0; }
    progSmooth = false;
    list = [];
    dur = [];
    idx = 0;
    lastVerse = null;
    wordSpans = [];
    verseSpans = new Map();
    curSpan = null;
    curVerseEl = null;
    curVerse = null;
    lastLineTop = null;
    leftEl.textContent = '';
    pivEl.textContent = '';
    rightEl.textContent = '';
    refEl.textContent = '';
    drawProgress(0);
    drawControls();
    panel('Loading…');
    Promise.resolve().then(() => load({ ...target })).then((chapter) => {
      if (closed || seq !== loadSeq) return;
      list = tokens(chapter);
      dur = paced(list, wpm);
      if (!list.length) { finish(); return; }
      idx = startIndex(list, startVerse);
      state = 'paused';
      renderChapter();
      drawControls();
      place();
      positionCurrent(false);
    }).catch(() => {
      if (closed || seq !== loadSeq) return;
      state = 'error';
      drawControls();
      panel(LOAD_ERROR, [{ label: 'Try again', run: () => loadChapter({ ...chapterRef }, startVerse) }]);
    });
  }

  // Tapping any word of the chapter continues from that word, paused or playing.
  function onChapterClick(e) {
    if (state === 'playing') { togglePlay(); return; } // while the words run, a tap anywhere stops them
    if (state !== 'paused') return;
    const hit = e.target && e.target.closest ? e.target.closest('.sp-vw') : null;
    if (!hit || !chapterEl.contains(hit)) return;
    const j = Number(hit.dataset.i);
    if (!Number.isInteger(j) || j < 0 || j >= list.length || j === idx) return;
    idx = j;
    place();
    revealCurrent();
  }

  // Hand scrolling never pauses, but following waits three seconds.
  function onChapterScroll() {
    if (closed) return;
    if (programmatic) {
      if (progSmooth) return;
      if (Math.abs(chapterEl.scrollTop - progTarget) <= 1) return;
      programmatic = false;
      if (progTimer) { clearTimeout(progTimer); progTimer = 0; }
    }
    waitAfterHandScroll();
  }

  function onHandInput() {
    programmatic = false;
    progSmooth = false;
    if (progTimer) { clearTimeout(progTimer); progTimer = 0; }
    waitAfterHandScroll();
  }

  // Keyboard shortcuts: space toggles, left goes back, up speeds up, down slows down.
  function onKey(e) {
    if (options.busy?.()) return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const inControl = e.target && e.target.closest && e.target.closest('button, a, input, textarea, select, [contenteditable]');
    if (e.key === ' ' || e.key === 'Spacebar') {
      if (inControl) return;
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      backOne();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setWpm(wpm + STEP_WPM);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setWpm(wpm - STEP_WPM);
    }
  }

  // Pause and keep the place when the page becomes hidden.
  function onVisibility() { if (doc.hidden) pause(); }

  // Re-fit the current word and re-check the current line when the viewport changes.
  function onResize() {
    if (!list.length || (state !== 'paused' && state !== 'playing')) return;
    fitWord();
    lastLineTop = null;
    if (!curSpan) return;
    if (state === 'playing') followOnWord(curSpan);
    else positionCurrent(false);
  }

  const onSlow = () => setWpm(wpm - STEP_WPM);
  const onFast = () => setWpm(wpm + STEP_WPM);

  stage.addEventListener('click', togglePlay);
  chapterEl.addEventListener('click', onChapterClick);
  chapterEl.addEventListener('scroll', onChapterScroll);
  chapterEl.addEventListener('wheel', onHandInput, { passive: true });
  chapterEl.addEventListener('touchmove', onHandInput, { passive: true });
  backBtn.addEventListener('click', backOne);
  playBtn.addEventListener('click', togglePlay);
  slowBtn.addEventListener('click', onSlow);
  fastBtn.addEventListener('click', onFast);
  rateBtn.addEventListener('click', onRate);
  controls.addEventListener('keydown', onPaceKey);
  doc.addEventListener('pointerdown', onOutside);
  doc.addEventListener('keydown', onKey);
  doc.addEventListener('visibilitychange', onVisibility);
  win.addEventListener('resize', onResize);

  // Stop the clock, remove every listener and take the widget out of the page.
  function close() {
    closed = true;
    loadSeq++;
    state = 'closed';
    call(onState, false);
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
    clearFollowTimer();
    if (progTimer) { clearTimeout(progTimer); progTimer = 0; }
    programmatic = false;
    progSmooth = false;
    doc.removeEventListener('keydown', onKey);
    doc.removeEventListener('visibilitychange', onVisibility);
    win.removeEventListener('resize', onResize);
    stage.removeEventListener('click', togglePlay);
    chapterEl.removeEventListener('click', onChapterClick);
    chapterEl.removeEventListener('scroll', onChapterScroll);
    chapterEl.removeEventListener('wheel', onHandInput);
    chapterEl.removeEventListener('touchmove', onHandInput);
    backBtn.removeEventListener('click', backOne);
    playBtn.removeEventListener('click', togglePlay);
    slowBtn.removeEventListener('click', onSlow);
    fastBtn.removeEventListener('click', onFast);
    doc.removeEventListener('pointerdown', onOutside);
    host.replaceChildren();
  }

  showPace(false);
  drawWpm();
  drawControls();
  const firstRef = options.ref && typeof options.ref === 'object' ? { ...options.ref } : { b: '', c: 1, v: 1 };
  loadChapter(firstRef, verseOf(firstRef));

  return { play, pause, place, close, setSize, setFont };
}
