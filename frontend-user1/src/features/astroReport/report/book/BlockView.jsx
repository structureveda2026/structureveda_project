/** One block, or the part of a paragraph that landed on this page. */
const BlockView = ({ block, from = 0, to = null }) => {
  if (!block.text) return block.node;
  const cls = [
    block.cls,
    block.dropCap ? "has-cap" : "",
    from > 0 ? "is-cont" : "",
    to !== null ? "is-split" : "",
  ].join(" ");
  return (
    <p className={cls} data-n={block.n}>
      {block.text.slice(from, to ?? undefined).trim()}
    </p>
  );
};

export default BlockView;
