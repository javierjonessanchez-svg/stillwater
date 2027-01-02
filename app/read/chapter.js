// Whole-chapter Bible reader: pure helpers plus a scrolling DOM widget. No top-level DOM access.

const LINE_BOOKS = new Set(['PSA', 'PRO', 'JOB', 'SNG', 'LAM', 'ECC']);
const FONTS = ['serif', 'sans', 'easy'];
const COLORS = ['Yellow', 'Pink', 'Blue', 'Green'];
const PLACE_MS = 200; // at most five onPlace calls per second
const SWIPE_MIN = 60; // sideways swipe distance in pixels
const MIN_SCALE = 0.85;
const MAX_SCALE = 2;
const BASE_PX = 18;

export const MARKS = [1, 2, 3, 4, 5, 6, 7, 8];

export function flow(chapter, book) {
  // Turns verse strings into laid-out verses, skipping empty ones but keeping numbering.
  const line = LINE_BOOKS.has(book);
  const verses = [];
  for (let i = 0; i < chapter.length; i++) {
    const text = chapter[i];
    if (text === '') continue;
    verses.push({ v: i + 1, text, line });
  }
  return verses;
}

export function step(books, ref, dir) {
  // Returns the chapter one step away in book order, or null past either end.
  const i = books.findIndex((b) => b.id === ref.b);
  if (i < 0) return null;
  const c = ref.c + dir;
  if (ref.c < 1 || ref.c > books[i].n) return null;
  if (c >= 1 && c <= books[i].n) return { b: ref.b, c };
  if (c > books[i].n) {
    const next = books[i + 1];
    return next ? { b: next.id, c: 1 } : null;
  }
  const prev = books[i - 1];
  return prev ? { b: prev.id, c: prev.n } : null;
}

export function mark(now, kind, color) {
  // Returns the mark number for a fill or line colour, or 0 when tapped again.
  if (kind !== 'fill' && kind !== 'line') return 0;
  const c = Math.trunc(Number(color));
  if (!(c >= 1 && c <= 4)) return 0;
  const n = kind === 'line' ? c + 4 : c;
  return Number(now) === n ? 0 : n;
}

export function range(list) {
  // Formats verse numbers as a short reference such as "16-18, 20".
  const nums = Array.from(new Set((list || []).map(Number).filter((n) => Number.isFinite(n)))).sort((a, b) => a - b);
  const parts = [];
  let start = null;
  let prev = null;
  for (const n of nums) {
    if (start === null) { start = n; prev = n; continue; }
    if (n === prev + 1) { prev = n; continue; }
    parts.push(start === prev ? String(start) : start + '-' + prev);
    start = n; prev = n;
  }
  if (start !== null) parts.push(start === prev ? String(start) : start + '-' + prev);
  return parts.join(', ');
}

export function chapter(host, opts) {
  // Builds the scrolling chapter reader inside host and returns its controller.
  const { books, load, name, ref, size = 1, font = 'serif', marks, onPlace, onEdge, onMark, onStudy, onCopy, onHead, notes, onNote, busy } = opts;
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  // Converts a size multiplier into a clamped pixel font size.
  const px = (n) => (BASE_PX * Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(n) || 1))).toFixed(2) + 'px';

  function make(tag, cls) {
    // Creates an element with an optional class name.
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function hasSelection() {
    // Reports whether the reader currently has non-empty text selected.
    const sel = win.getSelection ? win.getSelection() : null;
    return !!(sel && !sel.isCollapsed && String(sel).trim().length > 0);
  }

  host.classList.add('ch-host');
  host.dataset.font = FONTS.includes(font) ? font : 'serif';
  host.setAttribute('role', 'region');
  host.setAttribute('aria-label', 'Bible chapter');

  const scroller = make('div', 'ch-scroll');
  const page = make('div', 'ch-page');
  page.style.fontSize = px(size);

  const errBox = make('div', 'ch-error');
  errBox.hidden = true;
  const errMsg = make('p');
  errMsg.textContent = "This chapter isn't on this phone yet.";
  const retryBtn = make('button', 'ch-retry');
  retryBtn.type = 'button';
  retryBtn.textContent = 'Try again';
  errBox.append(errMsg, retryBtn);

  const bar = make('div', 'ch-bar');
  bar.hidden = true;
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Verse actions');
  const bin = make('div', 'ch-bin');
  const btop = make('div', 'ch-btop');
  const bref = make('span', 'ch-bref');
  const bclose = make('button', 'ch-bclose');
  bclose.type = 'button';
  bclose.setAttribute('aria-label', 'Close');
  bclose.textContent = '\u00d7';
  btop.append(bref, bclose);
  const bseg = make('div', 'ch-bseg');
  const bColour = make('button', 'ch-bsegbtn ch-bfill');
  bColour.type = 'button';
  bColour.textContent = 'Colour';
  const bUnder = make('button', 'ch-bsegbtn ch-bline');
  bUnder.type = 'button';
  bUnder.textContent = 'Underline';
  bseg.append(bColour, bUnder);
  const bcolors = make('div', 'ch-bcolors');
  const swatches = COLORS.map((label, i) => {
    // Builds one round colour button labelled Yellow, Pink, Blue or Green.
    const b = make('button', 'ch-cbtn ch-c' + (i + 1));
    b.type = 'button';
    b.dataset.color = String(i + 1);
    b.setAttribute('aria-label', label);
    b.setAttribute('aria-pressed', 'false');
    return b;
  });
  bcolors.append(...swatches);
  const bacts = make('div', 'ch-bacts');
  const bclear = make('button', 'ch-bbtn ch-bclear');
  bclear.type = 'button';
  bclear.textContent = 'Clear';
  const bcopy = make('button', 'ch-bbtn ch-bcopy');
  bcopy.type = 'button';
  bcopy.textContent = 'Copy';
  const bstudy = make('button', 'ch-bbtn ch-bstudy');
  bstudy.type = 'button';
  bstudy.textContent = 'Study';
  bacts.append(bclear, bcopy, bstudy);
  bin.append(btop, bseg, bcolors, bacts);
  bar.append(bin);

  const live = make('div', 'ch-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');

  scroller.append(page);
  host.append(scroller, errBox, bar, live);

  let closed = false;
  let token = 0; // bumps on every load request so stale promises are ignored
  let loading = false;
  let error = false;
  let bookData = null;
  const cache = new Map();
  let cur = { b: ref.b, c: ref.c, v: ref.v };
  let retryTarget = null;
  let verseMap = new Map(); // verse number -> { el, text } for the painted chapter
  const picked = new Set();
  let mode = 'fill';
  let drag = null;
  let suppressClick = false;
  let pointerHadSelection = false;
  let supTimer = 0;
  let placeTimer = 0;
  let lastPlaceAt = 0;
  let quietUntil = 0;
  let anchor = null; // { v, offset } of the first visible verse before a relayout
  let geom = { w: 0, h: 0 };
  let ro = null;

  function storedMark(v) {
    // Reads the stored mark number for a verse, treating errors as zero.
    try {
      return Number(marks ? marks(cur.b, cur.c, v) : 0) || 0;
    } catch (e) {
      return 0;
    }
  }

  function applyMarks() {
    // Paints each verse's stored mark class from 1 to 8, clearing old ones first.
    for (const [v, item] of verseMap) {
      for (let i = 1; i <= 8; i++) item.el.classList.remove('ch-m' + i);
      const n = storedMark(v);
      if (n >= 1 && n <= 8) item.el.classList.add('ch-m' + n);
    }
  }

  function sortedPicked() {
    // Returns the picked verse numbers in ascending order.
    return Array.from(picked).sort((a, b) => a - b);
  }

  function paintPicks() {
    // Syncs aria-pressed and the picked class on every painted verse.
    for (const [v, item] of verseMap) {
      const on = picked.has(v);
      item.el.setAttribute('aria-pressed', String(on));
      item.el.classList.toggle('ch-picked', on);
    }
  }

  function syncBarSpace() {
    // Gives the page enough bottom padding that the open bar never hides the last lines.
    if (bar.hidden) {
      page.style.paddingBottom = '';
      return;
    }
    page.style.paddingBottom = Math.ceil(bar.getBoundingClientRect().height) + 20 + 'px';
  }

  function updateBar() {
    // Shows or hides the selection bar and refreshes its label, switch and pressed swatches.
    if (closed) return;
    const vs = sortedPicked();
    if (!vs.length) {
      bar.hidden = true;
      page.style.paddingBottom = '';
      return;
    }
    bref.textContent = name(cur.b, cur.c) + ':' + range(vs);
    bColour.setAttribute('aria-pressed', String(mode === 'fill'));
    bUnder.setAttribute('aria-pressed', String(mode === 'line'));
    const offset = mode === 'line' ? 4 : 0;
    for (const sw of swatches) {
      const want = Number(sw.dataset.color) + offset;
      const all = vs.every((v) => storedMark(v) === want);
      sw.setAttribute('aria-pressed', String(all));
    }
    bstudy.hidden = vs.length !== 1;
    bar.hidden = false;
    syncBarSpace();
  }

  function topLine() {
    // The line where reading begins: below whatever lies over the top of the scroller (scroll-padding-top in the styles).
    return scroller.getBoundingClientRect().top + (parseFloat(win.getComputedStyle(scroller).scrollPaddingTop) || 0);
  }

  function measureFirst() {
    // Finds the first verse whose text is visible at the top and its offset from the scroller top.
    const top = topLine();
    let fallback = { v: 1, offset: 0, el: null };
    const foot = scroller.getBoundingClientRect().top + scroller.clientHeight;
    for (const [v, item] of verseMap) {
      const r = item.el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const found = { v, offset: r.top - top, el: item.el };
      fallback = found;
      // the first verse that begins on screen; a verse longer than the screen counts by itself
      if (r.top >= top - 2 && r.top < foot) return found;
      if (r.top >= foot || (r.top < top && r.bottom >= foot)) return found;
    }
    return fallback;
  }

  function computeState(first) {
    // Adds the end-of-text flag to the first-visible verse measurement.
    let last = true;
    if (verseMap.size) {
      let lastItem = null;
      for (const item of verseMap.values()) lastItem = item;
      if (lastItem) {
        const sRect = scroller.getBoundingClientRect();
        last = lastItem.el.getBoundingClientRect().bottom <= sRect.top + scroller.clientHeight + 2;
      }
    }
    return { v: first.v, last };
  }

  function emitPlace() {
    // Measures the current reading position and reports it through onPlace.
    if (placeTimer) { clearTimeout(placeTimer); placeTimer = 0; }
    if (closed || error) return;
    lastPlaceAt = Date.now();
    anchor = measureFirst();
    const st = computeState(anchor);
    cur.v = st.v;
    if (onPlace) onPlace({ b: cur.b, c: cur.c, v: st.v, last: st.last });
  }

  function schedulePlace() {
    // Reports the reading position immediately, then at most every 200 ms while scrolling.
    if (closed || error) return;
    if (placeTimer) return;
    const wait = Math.max(0, PLACE_MS - (Date.now() - lastPlaceAt));
    if (wait === 0) {
      emitPlace();
      return;
    }
    placeTimer = setTimeout(() => {
      placeTimer = 0;
      if (!closed && !error) emitPlace();
    }, wait);
  }

  function applyAnchor(a) {
    // Scrolls so the anchored verse sits at the same offset from the top as before a relayout.
    if (!a) return;
    const item = verseMap.get(a.v);
    if (!item) return;
    const top = topLine();
    const r = item.el.getBoundingClientRect();
    scroller.scrollTop += (r.top - top) - a.offset;
  }

  function alignVerse(v) {
    // Scrolls the requested verse (or the next one present) near the top of the scroller.
    let target = verseMap.get(v);
    if (!target) {
      let best = null;
      for (const [vv, item] of verseMap) {
        if (vv > v && (best === null || vv < best)) best = vv;
      }
      if (best !== null) target = verseMap.get(best);
    }
    if (!target) return;
    const top = topLine();
    const r = target.el.getBoundingClientRect();
    scroller.scrollTop += (r.top - top) - 16;
  }

  function renderChapter(bId, c, chapterText) {
    // Paints the heading, verses, end buttons and marks into the page using textContent only.
    error = false;
    errBox.hidden = true;
    if (placeTimer) { clearTimeout(placeTimer); placeTimer = 0; }
    picked.clear();
    page.replaceChildren();
    live.textContent = name(bId, c);
    const verses = flow(chapterText, bId);
    const head = make('header', 'ch-head');
    const heading = make('div', 'ch-heading');
    heading.textContent = name(bId, c);
    const num = make('div', 'ch-num');
    num.textContent = String(c);
    head.append(heading, num);
    const versesEl = make('div', 'ch-text');
    versesEl.classList.toggle('ch-lines', verses.length > 0 && verses[0].line);
    verseMap = new Map();
    for (const item of verses) {
      const s = make('span', 'ch-v');
      s.dataset.v = String(item.v);
      s.setAttribute('role', 'button');
      s.setAttribute('tabindex', '0');
      s.setAttribute('aria-pressed', 'false');
      const vn = make('span', 'ch-vn');
      vn.setAttribute('aria-hidden', 'true');
      vn.textContent = String(item.v);
      s.append(vn, doc.createTextNode(item.text + (item.line ? '' : ' ')));
      versesEl.append(s);
      verseMap.set(item.v, { el: s, text: item.text });
    }
    if (!verses.length) {
      const none = make('p', 'ch-none');
      none.textContent = 'This version has no text here.';
      versesEl.append(none);
    }
    const nav = make('nav', 'ch-nav');
    nav.setAttribute('aria-label', 'Chapters');
    const prev = step(books, { b: bId, c }, -1);
    const next = step(books, { b: bId, c }, 1);
    if (prev) {
      const b = make('button', 'ch-navbtn ch-prevbtn');
      b.type = 'button';
      b.textContent = name(prev.b, prev.c);
      b.addEventListener('click', onPrevClick);
      nav.append(b);
    }
    if (next) {
      const b = make('button', 'ch-navbtn ch-nextbtn');
      b.type = 'button';
      b.textContent = name(next.b, next.c);
      b.addEventListener('click', onNextClick);
      nav.append(b);
    }
    const own = onHead ? onHead(name(bId, c)) : null; // the app may lend its own head, with a picture
    page.append(own || head, versesEl, nav);
    applyMarks();
    updateBar();
    addNotes(bId, c);
  }

  async function addNotes(bId, c) {
    // Puts a small mark behind the last verse of each passage that has a note. The place you were reading stays still.
    const my = token;
    let list = null;
    try { list = notes ? await notes(bId, c) : null; } catch (e) {}
    if (!Array.isArray(list) || my !== token || closed || error) return;
    const spots = list.filter((n) => verseMap.has(n[0]));
    if (!spots.length) return;
    anchor = measureFirst();
    for (const n of spots) {
      const b = make('button', 'ch-note');
      b.type = 'button';
      b.setAttribute('aria-label', 'Note on verse ' + range(Array.from({ length: n[0] - (n[3] || n[0]) + 1 }, (_, i) => n[0] - i)));
      b.addEventListener('click', () => {
        if (suppressClick || hasSelection()) return;
        if (onNote) onNote({ b: bId, c }, n);
      });
      verseMap.get(n[0]).el.after(b, doc.createTextNode(' '));
    }
    relayout(true);
  }

  function showError() {
    // Replaces the page with the offline message and a retry button.
    error = true;
    loading = false;
    drag = null;
    if (placeTimer) { clearTimeout(placeTimer); placeTimer = 0; }
    if (retryTarget) cur = { b: retryTarget.b, c: retryTarget.c, v: retryTarget.v };
    page.replaceChildren();
    verseMap = new Map();
    picked.clear();
    updateBar();
    errBox.hidden = false;
    live.textContent = "This chapter isn't on this phone yet.";
  }

  async function loadChapter(target) {
    // Loads the book if needed, paints the chapter, and drops any stale load.
    const my = ++token;
    loading = true;
    retryTarget = target;
    let book = cache.get(target.b);
    if (!book) {
      try {
        book = await load(target.b);
        if (!Array.isArray(book)) throw new Error('Bad book');
      } catch (e) {
        if (my !== token || closed) return;
        loading = false;
        showError();
        return;
      }
      if (my !== token || closed) return;
      cache.set(target.b, book);
    }
    if (my !== token || closed) return;
    loading = false;
    bookData = book;
    cur = { b: target.b, c: target.c, v: target.v };
    renderChapter(target.b, target.c, book[target.c - 1] || []);
    quietUntil = Date.now() + 100;
    if (target.v != null && target.v !== 1) alignVerse(target.v);
    else scroller.scrollTop = 0;
    geom = { w: Math.max(1, scroller.clientWidth), h: Math.max(1, scroller.clientHeight) };
    emitPlace();
  }

  function goStep(dir) {
    // Moves to the neighbouring chapter from its top, or reports the edge.
    const next = step(books, { b: cur.b, c: cur.c }, dir);
    if (!next) {
      if (onEdge) onEdge(dir);
      return;
    }
    loadChapter({ b: next.b, c: next.c, v: undefined });
  }

  function go(next) {
    // Opens a chapter, optionally at a verse.
    if (closed || !next) return;
    const num = next.v != null ? Number(next.v) : NaN;
    loadChapter({ b: next.b, c: next.c, v: Number.isFinite(num) ? num : undefined });
  }

  function turn(dir) {
    // Goes to the previous or next chapter from its top, or reports the Bible edge.
    if (closed || loading) return;
    if (dir !== 1 && dir !== -1) return;
    if (error) {
      goStep(dir);
      return;
    }
    goStep(dir);
  }

  function place() {
    // Returns the current position as {b, c, v}.
    if (error) return { b: cur.b, c: cur.c, v: cur.v != null ? cur.v : 1 };
    return { b: cur.b, c: cur.c, v: measureFirst().v };
  }

  function retry() {
    // Retries the chapter whose load failed.
    if (closed || !retryTarget) return;
    loadChapter(retryTarget);
  }

  function onPrevClick() {
    // Previous-chapter button handler.
    turn(-1);
  }

  function onNextClick() {
    // Next-chapter button handler.
    turn(1);
  }

  function togglePick(v) {
    // Picks or unpicks one verse and refreshes the bar.
    const item = verseMap.get(v);
    if (!item) return;
    if (picked.has(v)) picked.delete(v);
    else picked.add(v);
    const on = picked.has(v);
    item.el.setAttribute('aria-pressed', String(on));
    item.el.classList.toggle('ch-picked', on);
    updateBar();
  }

  function blockClick() {
    // Swallows the click that may follow a scroll, swipe or cancelled gesture.
    suppressClick = true;
    if (supTimer) clearTimeout(supTimer);
    supTimer = setTimeout(() => { suppressClick = false; supTimer = 0; }, 350);
  }

  function onPageClick(e) {
    // Turns a clean tap or assistive click on a verse into a pick or unpick.
    const el = e.target && e.target.closest ? e.target.closest('.ch-v') : null;
    const blocked = suppressClick || pointerHadSelection || hasSelection();
    suppressClick = false;
    pointerHadSelection = false;
    if (closed || error || !el || !page.contains(el)) return;
    if (blocked) return;
    togglePick(Number(el.dataset.v));
  }

  function onPageKeyDown(e) {
    // Lets Enter or Space pick the focused verse, unless a sheet is open.
    if (closed || (busy && busy())) return;
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    const el = e.target && e.target.closest ? e.target.closest('.ch-v') : null;
    if (!el || !page.contains(el)) return;
    e.preventDefault();
    if (e.repeat) return;
    togglePick(Number(el.dataset.v));
  }

  function onKeyDown(e) {
    // Left and right arrows change the chapter; the other keys scroll as usual.
    if (closed || (busy && busy()) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      turn(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      turn(1);
    }
  }

  function clearPicks() {
    // Unpicks every verse and hides the bar.
    if (closed) return;
    picked.clear();
    paintPicks();
    updateBar();
  }

  function onModeFill() {
    // Switches the colour buttons to fill marks.
    mode = 'fill';
    updateBar();
  }

  function onModeLine() {
    // Switches the colour buttons to underline marks.
    mode = 'line';
    updateBar();
  }

  function onSwatch(e) {
    // Applies the tapped colour to all picked verses, starting from the first verse's mark.
    if (closed) return;
    const vs = sortedPicked();
    if (!vs.length) return;
    const color = Number(e.currentTarget.dataset.color);
    const n = mark(storedMark(vs[0]), mode, color);
    if (onMark) onMark(vs.map((v) => ({ b: cur.b, c: cur.c, v })), n);
    picked.clear();
    paintPicks();
    repaint();
  }

  function onCopyClick() {
    // Hands the picked verses and their text to the copy callback.
    if (closed) return;
    const vs = sortedPicked();
    if (!vs.length) return;
    if (onCopy) {
      onCopy(vs.map((v) => {
        const item = verseMap.get(v);
        return { b: cur.b, c: cur.c, v, text: item ? item.text : '' };
      }));
    }
  }

  function onStudyClick() {
    // Opens study for the one picked verse.
    if (closed) return;
    const vs = sortedPicked();
    if (vs.length !== 1) return;
    if (onStudy) onStudy({ b: cur.b, c: cur.c, v: vs[0] });
  }

  function onPointerDown(e) {
    // Starts tracking a possible tap or sideways swipe.
    if (closed || error || loading || drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    suppressClick = false;
    pointerHadSelection = hasSelection();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sy: scroller.scrollTop,
      axis: '',
      captured: false,
    };
  }

  function onPointerMove(e) {
    // Decides the gesture axis; sideways movement is reserved for chapter swipes.
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (drag.axis !== 'x') return;
    if (e.cancelable) e.preventDefault();
    if (!drag.captured) {
      drag.captured = true;
      try { scroller.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function onPointerUp(e) {
    // Turns the chapter on a clear sideways swipe; blocks the tap if the gesture moved.
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.captured) {
      try { scroller.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const swiped = Math.abs(dx) > SWIPE_MIN && Math.abs(dx) > 2 * Math.abs(dy);
    const moved = Math.abs(dx) > 8 || Math.abs(dy) > 8;
    const scrolled = Math.abs(scroller.scrollTop - d.sy) > 2;
    if (swiped) {
      blockClick();
      turn(dx < 0 ? 1 : -1);
      return;
    }
    if (moved || scrolled) blockClick();
  }

  function onPointerCancel(e) {
    // Abandons an interrupted gesture and blocks any stray click.
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag = null;
    blockClick();
  }

  function onScroll() {
    // Tracks the reading position and reports it at most five times a second.
    if (closed || Date.now() < quietUntil) return;
    const w = Math.max(1, scroller.clientWidth);
    const h = Math.max(1, scroller.clientHeight);
    if (w !== geom.w || h !== geom.h) {
      relayout(false);
      return;
    }
    anchor = measureFirst();
    schedulePlace();
  }

  function relayout(force) {
    // Keeps the first visible verse in place after a width, size or font change.
    if (closed || error || loading || !bookData) return;
    const w = Math.max(1, scroller.clientWidth);
    const h = Math.max(1, scroller.clientHeight);
    if (!force && w === geom.w && h === geom.h) return;
    geom = { w, h };
    quietUntil = Date.now() + 100;
    if (!bar.hidden) syncBarSpace();
    applyAnchor(anchor);
    anchor = measureFirst();
    emitPlace();
  }

  function onResize() {
    // Re-anchors the reading position when the host changes size.
    if (closed || error || loading || !bookData) return;
    relayout(false);
  }

  function setSize(n) {
    // Changes the letter size, keeping the first visible verse where it is.
    if (closed) return;
    const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(n) || 1));
    anchor = measureFirst();
    page.style.fontSize = px(s);
    relayout(true);
  }

  function setFont(f) {
    // Changes the reading font, keeping the first visible verse where it is.
    if (closed || !FONTS.includes(f)) return;
    anchor = measureFirst();
    host.dataset.font = f;
    relayout(true);
  }

  function repaint() {
    // Repaints the stored marks and refreshes the bar's pressed buttons.
    if (closed) return;
    applyMarks();
    updateBar();
  }

  function close() {
    // Removes every listener, observer and generated node.
    if (closed) return;
    closed = true;
    token++;
    if (placeTimer) { clearTimeout(placeTimer); placeTimer = 0; }
    if (supTimer) { clearTimeout(supTimer); supTimer = 0; }
    doc.removeEventListener('keydown', onKeyDown);
    scroller.removeEventListener('pointerdown', onPointerDown);
    scroller.removeEventListener('pointermove', onPointerMove);
    scroller.removeEventListener('pointerup', onPointerUp);
    scroller.removeEventListener('pointercancel', onPointerCancel);
    scroller.removeEventListener('scroll', onScroll);
    page.removeEventListener('click', onPageClick);
    page.removeEventListener('keydown', onPageKeyDown);
    retryBtn.removeEventListener('click', retry);
    bclose.removeEventListener('click', clearPicks);
    bColour.removeEventListener('click', onModeFill);
    bUnder.removeEventListener('click', onModeLine);
    bclear.removeEventListener('click', clearPicks);
    bcopy.removeEventListener('click', onCopyClick);
    bstudy.removeEventListener('click', onStudyClick);
    for (const sw of swatches) sw.removeEventListener('click', onSwatch);
    if (ro) ro.disconnect();
    host.classList.remove('ch-host');
    host.removeAttribute('data-font');
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
    host.replaceChildren();
  }

  retryBtn.addEventListener('click', retry);
  bclose.addEventListener('click', clearPicks);
  bColour.addEventListener('click', onModeFill);
  bUnder.addEventListener('click', onModeLine);
  bclear.addEventListener('click', clearPicks);
  bcopy.addEventListener('click', onCopyClick);
  bstudy.addEventListener('click', onStudyClick);
  for (const sw of swatches) sw.addEventListener('click', onSwatch);
  scroller.addEventListener('pointerdown', onPointerDown);
  scroller.addEventListener('pointermove', onPointerMove);
  scroller.addEventListener('pointerup', onPointerUp);
  scroller.addEventListener('pointercancel', onPointerCancel);
  scroller.addEventListener('scroll', onScroll, { passive: true });
  page.addEventListener('click', onPageClick);
  page.addEventListener('keydown', onPageKeyDown);
  doc.addEventListener('keydown', onKeyDown);
  if (typeof win.ResizeObserver === 'function') {
    ro = new win.ResizeObserver(onResize);
    ro.observe(host);
  }

  const startV = ref.v != null ? Number(ref.v) : NaN;
  loadChapter({ b: ref.b, c: ref.c, v: Number.isFinite(startV) ? startV : undefined });

  return { go, turn, place, setSize, setFont, repaint, close };
}
