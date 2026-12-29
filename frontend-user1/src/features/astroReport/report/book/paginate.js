/**
 * Splits a report into book pages. Pure logic: the DOM work lives in measure.js.
 *
 * blocks: [{ key, text?, keepNext?, breakBefore? }]
 *   text        the block is prose and may continue on the next page
 *   keepNext    never leave this block alone at the foot of a page (headings)
 *   breakBefore start a new page
 *
 * m: { gap(i), height(i, from), minHeight(i), split(i, from, room) -> end | null }
 *
 * Returns [[{ index, from, to }, ...], ...] ; `to` is null when the text runs to its end.
 */
export const paginate = (blocks, pageHeight, m) => {
  const pages = [];
  let page = [];
  let used = 0;

  const flush = () => {
    if (page.length > 0) pages.push(page);
    page = [];
    used = 0;
  };
  const gap = (i) => (page.length === 0 ? 0 : m.gap(i));

  // Room needed to start block i, including whatever a heading must stay attached to.
  const needed = (i) => {
    let total = gap(i);
    let j = i;
    for (;;) {
      const last = !blocks[j].keepNext || j + 1 >= blocks.length || blocks[j + 1].breakBefore;
      total += last && blocks[j].text ? m.minHeight(j) : m.height(j, 0);
      if (last) return total;
      j += 1;
      total += m.gap(j);
    }
  };

  blocks.forEach((block, i) => {
    if (block.breakBefore) flush();
    if (page.length > 0 && used + needed(i) > pageHeight) flush();

    if (!block.text) {
      used += gap(i) + m.height(i, 0);
      page.push({ index: i, from: 0, to: null });
      return;
    }

    let from = 0;
    for (;;) {
      const room = pageHeight - used - gap(i);
      const rest = m.height(i, from);
      if (rest <= room) {
        used += gap(i) + rest;
        page.push({ index: i, from, to: null });
        return;
      }
      const end = m.split(i, from, room);
      if (end === null) {
        if (page.length > 0) {
          flush();
          continue;
        }
        used += rest; // cannot be divided any further: place it as it is
        page.push({ index: i, from, to: null });
        return;
      }
      page.push({ index: i, from, to: end });
      flush();
      from = end;
    }
  });

  flush();
  return pages;
};

/** Index of the page holding `key` (the first one, if the block spans several). */
export const pageOfKey = (pages, key) => pages.findIndex((p) => p.items?.some((item) => item.block.key === key));

/** Adds cover, contents and closing pages. `spread` books need left/right pages to pair up. */
export const assemble = (contentPages, { spread }) => {
  const pages = [{ type: "cover", id: "cover" }];
  if (spread) pages.push({ type: "endpaper", id: "endpaper-front" });
  const firstNumbered = pages.length;
  pages.push({ type: "contents", id: "contents" });
  contentPages.forEach((items, i) => pages.push({ type: "text", id: `text-${i}`, items }));
  if (spread && pages.length % 2 === 0) pages.push({ type: "endpaper", id: "endpaper-back" });
  pages.push({ type: "closing", id: "closing" });
  return pages.map((page, i) => ({
    ...page,
    index: i,
    number: page.type === "text" || page.type === "contents" ? i - firstNumbered + 1 : null,
  }));
};