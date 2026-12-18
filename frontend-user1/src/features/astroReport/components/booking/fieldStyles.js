export const fieldId = (name) => `ar-field-${name}`;

const BASE =
  "w-full min-h-[52px] rounded-xl border bg-white px-4 text-[16px] text-[#101a35] placeholder:text-[#101a35]/35 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-[#f3efe4] disabled:text-[#101a35]/55";

/** Shared input/select styling; `invalid` switches to the error treatment. */
export const inputClass = (invalid) =>
  `${BASE} ${
    invalid
      ? "border-[#b3261e] focus:border-[#b3261e] focus:ring-[#b3261e]/20"
      : "border-[#d9c9a1] hover:border-[#c5a15d] focus:border-[#c5a15d] focus:ring-[#c5a15d]/25"
  }`;