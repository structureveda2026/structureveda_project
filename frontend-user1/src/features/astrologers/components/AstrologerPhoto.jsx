/** The astrologer's own photo, or their initials when there is no genuine photo yet. */
const AstrologerPhoto = ({ astrologer }) => {
  if (astrologer.image) {
    return (
      <img
        src={astrologer.image}
        alt={astrologer.name}
        className="h-full w-full object-cover"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    );
  }
  const initials = astrologer.name
    .replace(/^(Acharya|Pandit|Dr\.|Smt\.)\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span role="img" aria-label={astrologer.name} className="grid h-full w-full place-items-center font-serif text-[26px] font-bold text-[#8a5a12]">
      {initials}
    </span>
  );
};

export default AstrologerPhoto;