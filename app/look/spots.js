// Pick a scene place for a card, deterministically and without recent repeats.

export const SPOTS = ['shore', 'mountain', 'olive', 'desert', 'night', 'rain', 'lake', 'road', 'cloud', 'dusk'];

export const BY_MOOD = {
  dawn: ['mountain', 'cloud', 'road'],
  gold: ['road', 'olive', 'dusk'],
  mist: ['lake', 'rain', 'mountain'],
  night: ['night', 'dusk'],
  sea: ['shore', 'lake'],
  rose: ['dusk', 'cloud'],
  storm: ['rain', 'cloud'],
  forest: ['olive', 'mountain', 'road'],
  desert: ['desert', 'road'],
};

// Simple string hash to pick where to start in a list.
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function lastThree(before) {
  const defined = before.filter((place) => place !== undefined);
  return defined.slice(-3);
}

export function spotOf(id, mood, before = []) {
  const recent = lastThree(before);
  const list = BY_MOOD[mood] || SPOTS;

  const start = hash(String(id)) % list.length;
  for (let i = 0; i < list.length; i++) {
    const place = list[(start + i) % list.length];
    if (!recent.includes(place)) return place;
  }

  // All places for this mood are recent: fall back to the full set.
  const fallbackStart = hash(String(id)) % SPOTS.length;
  for (let i = 0; i < SPOTS.length; i++) {
    const place = SPOTS[(fallbackStart + i) % SPOTS.length];
    if (!recent.includes(place)) return place;
  }

  // Never reached with a sane before list, but always return a place.
  return SPOTS[fallbackStart];
}
