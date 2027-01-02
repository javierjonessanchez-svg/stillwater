// Split a verse into a big key and a smaller rest, never altering the words.

const STOPS = new Set([';', ':', '.', '!', '?']); // a good place to stop
const PAUSES = new Set([',', '\u2014']); // only when no stop fits
const FAIR = 18; // a shorter key before a stop ("He said:") gives way to a pause
const CLOSERS = new Set(['\u2019', '\u201d', "'", '"', ')', ']']);

function words(s) {
  return s.split(' ').filter((w) => w.length > 0);
}

export function splitVerse(text, max = 34) {
  // Normalize whitespace: all runs become one space, ends trimmed.
  const t = String(text ?? '').trim().replace(/\s+/g, ' ');

  // Short enough: keep it all in the key.
  if (t.length <= max + 8) return { key: t, rest: '' };

  // cut positions (index of the space after the mark). The longest key of each sort wins, as positions grow.
  let stop = -1, short = -1, pause = -1, open = 0; // open: where the sentence we are in began

  for (let p = 1; p < t.length; p++) {
    if (t[p] !== ' ') continue;

    // Skip closing marks just before the space, then look at the mark.
    let j = p - 1;
    while (j >= 0 && CLOSERS.has(t[j])) j--;
    const strong = STOPS.has(t[j]), weak = PAUSES.has(t[j]);
    const began = open;
    if (strong) open = p + 1;
    if (!strong && !weak) continue;

    const key = t.slice(0, p);
    if (key.length < 10 || key.length > max || words(key).length < 2 || words(t.slice(p + 1)).length < 2) continue;

    if (strong) { if (key.length >= FAIR) stop = p; else short = p; }
    // one lone word of the next sentence never hangs at the end ("... Sion! Shout,")
    else if (words(t.slice(began, p)).length > 1) pause = p;
  }

  const best = [stop, pause, short].find((x) => x > 0) ?? -1;
  if (best === -1) return { key: t, rest: '' };
  return { key: t.slice(0, best), rest: t.slice(best + 1) };
}
