/**
 * Measures blocks that are rendered in a hidden copy of the page (see Paginator.jsx)
 * and finds where a paragraph should break. Implements the `m` that paginate() needs.
 */
export const createMeasure = (root, blocks) => {
  const nodes = [...root.querySelectorAll(":scope > [data-b]")];
  const cache = nodes.map((node) => {
    const gap = parseFloat(getComputedStyle(node).paddingTop) || 0;
    return { gap, height: node.getBoundingClientRect().height - gap };
  });

  // One reusable clone per prose block, so the originals (owned by React) stay untouched.
  let probe = null;
  const probeFor = (i) => {
    if (probe?.i === i) return probe;
    probe?.node.remove();
    const node = nodes[i].cloneNode(true);
    node.style.paddingTop = "0";
    root.appendChild(node);
    const p = node.firstElementChild;
    probe = { i, node, p, line: parseFloat(getComputedStyle(p).lineHeight) || 24 };
    return probe;
  };
  const heightOf = (i, from, to) => {
    const { node, p } = probeFor(i);
    p.classList.toggle("is-cont", from > 0);
    p.textContent = blocks[i].text.slice(from, to);
    return node.getBoundingClientRect().height;
  };

  return {
    gap: (i) => cache[i].gap,
    height: (i, from) => (from ? heightOf(i, from) : cache[i].height),
    minHeight: (i) => Math.min(cache[i].height, (blocks[i].dropCap ? 4 : 2) * probeFor(i).line + 2),
    split: (i, from, room) => {
      const { text, dropCap } = blocks[i];
      const { line } = probeFor(i);
      const minLines = dropCap && from === 0 ? 4 : 2;
      if (room < minLines * line) return null;

      // Leave at least two lines for the next page.
      const limit = Math.min(room, heightOf(i, from) - 2 * line) + 0.5;
      if (limit < minLines * line) return null;

      const stops = [];
      for (let k = text.indexOf(" ", from + 1); k !== -1; k = text.indexOf(" ", k + 1)) stops.push(k + 1);
      let lo = 0;
      let hi = stops.length - 1;
      let best = null;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (heightOf(i, from, stops[mid]) <= limit) {
          best = stops[mid];
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
      return best;
    },
    dispose: () => probe?.node.remove(),
  };
};