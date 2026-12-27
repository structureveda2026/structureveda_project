/** Contents list from finished pages: chapters (level 0), areas of life and months (level 1). */
export const buildToc = (pages) => {
  const toc = [];
  for (const page of pages) {
    for (const { block, from } of page.items ?? []) {
      if (from > 0) continue;
      const base = { key: block.key, page: page.index, number: page.number };
      if (block.chapterStart) toc.push({ ...base, title: block.chapter.title, level: 0 });
      else if (block.toc) toc.push({ ...base, title: block.toc, level: 1 });
    }
  }
  return toc;
};