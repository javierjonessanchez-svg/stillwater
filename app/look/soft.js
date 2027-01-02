// The swipe in For You. The paintings stand still; the next one is uncovered along a slanted gold edge, and the words slide and melt away (look.css).
// This writes how far the edge leans, 0 when a page rests and 1 halfway, on the two pages in view and their words.
export function swipeEdge(feed) {
  let worn = [], asked = 0;
  const draw = () => {
    asked = 0;
    const at = feed.scrollTop / (feed.clientHeight || 1), i = Math.max(0, Math.floor(at)), lean = Math.sin(Math.PI * Math.min(1, Math.max(0, at - i)));
    const near = lean < .004 ? [] : [...feed.children].slice(i, i + 2).flatMap((p) => [p, ...p.querySelectorAll('.l-say,.l-info')]);
    for (const e of worn) if (!near.includes(e)) { e.style.removeProperty('--lean'); e.classList.remove('l-move'); }
    for (const e of near) { e.style.setProperty('--lean', lean.toFixed(3)); e.classList.add('l-move'); }
    worn = near;
  };
  feed.addEventListener('scroll', () => { asked ||= requestAnimationFrame(draw); }, { passive: true });
}
