/** Static astrology reference data used by the report design. */

export const SIGNS = [
  { n: 1, name: "Aries", sanskrit: "Mesha", lord: "Mars" },
  { n: 2, name: "Taurus", sanskrit: "Vrishabha", lord: "Venus" },
  { n: 3, name: "Gemini", sanskrit: "Mithuna", lord: "Mercury" },
  { n: 4, name: "Cancer", sanskrit: "Karka", lord: "Moon" },
  { n: 5, name: "Leo", sanskrit: "Simha", lord: "Sun" },
  { n: 6, name: "Virgo", sanskrit: "Kanya", lord: "Mercury" },
  { n: 7, name: "Libra", sanskrit: "Tula", lord: "Venus" },
  { n: 8, name: "Scorpio", sanskrit: "Vrishchika", lord: "Mars" },
  { n: 9, name: "Sagittarius", sanskrit: "Dhanu", lord: "Jupiter" },
  { n: 10, name: "Capricorn", sanskrit: "Makara", lord: "Saturn" },
  { n: 11, name: "Aquarius", sanskrit: "Kumbha", lord: "Saturn" },
  { n: 12, name: "Pisces", sanskrit: "Meena", lord: "Jupiter" },
];

export const signByNumber = (n) => SIGNS[(((n - 1) % 12) + 12) % 12];

/** Chart planet codes -> name + a colour that reads well on the navy chart panel. */
export const PLANETS = {
  Su: { name: "Sun", color: "#f4b942" },
  Mo: { name: "Moon", color: "#cfe0ff" },
  Ma: { name: "Mars", color: "#ff7a6b" },
  Me: { name: "Mercury", color: "#62d9a6" },
  Ju: { name: "Jupiter", color: "#ffd66b" },
  Ve: { name: "Venus", color: "#ffa6d5" },
  Sa: { name: "Saturn", color: "#93a9ff" },
  Ra: { name: "Rahu", color: "#c4c4d6" },
  Ke: { name: "Ketu", color: "#e2b07a" },
};

/** Dasha abbreviations used in the Vimshottari tables. */
export const DASHA_PLANETS = {
  Ket: { name: "Ketu", color: "#c9915a" },
  Ven: { name: "Venus", color: "#e58fbf" },
  Sun: { name: "Sun", color: "#e9a928" },
  Mon: { name: "Moon", color: "#9db8ea" },
  Mar: { name: "Mars", color: "#e2604f" },
  Rah: { name: "Rahu", color: "#8f8fa6" },
  Jup: { name: "Jupiter", color: "#d6b13c" },
  Sat: { name: "Saturn", color: "#6f86e0" },
  Mer: { name: "Mercury", color: "#3fb98a" },
};

export const dashaName = (code) => DASHA_PLANETS[code]?.name ?? code;
export const dashaColor = (code) => DASHA_PLANETS[code]?.color ?? "#c5a15d";