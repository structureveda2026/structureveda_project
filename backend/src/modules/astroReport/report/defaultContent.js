/**
 * Default SITE CONTENT: the wording shared by every report. Taken from the
 * reference PDF. Editable later through the admin API (PUT /content); an edited
 * copy stored in the database always wins over these defaults.
 */
export const DEFAULT_SITE_CONTENT = {
  brand: {
    name: "Veda Structure",
    astrologerName: "Veda Structure Private Limited",
    services: ["Astrology", "Numerology", "Consultation", "Gemstone", "Vedic-Yagya", "Remedies"],
    phone: "+919621340116",
    email: "support@vedastructure.com",
    website: "www.vedastructure.com",
  },
  cover: {
    title: "Annual Astrology Report 2027",
    mantra: "ॐ गं गणपतये नमः",
    wordLeft: "शुभ",
    wordRight: "लाभ",
  },
  chapters: {
    profile: { title: "Birth Details" },
    charts: { title: "Birth Charts" },
    dasha: { title: "Vimshottari Dasha" },
    favourable: {
      title: "Favourable Points",
      intro: [
        "Favourable Points give you the knowledge of your friendly combination. People with your radical, lucky or friendly numbers are your good friends or partners. Similarly people with your friendly ascendent are benefic and those with friendly sign are close to you. Again lucky days, years and periods of benefic planets bring prosperity, happiness and success.",
        "Wearing favourable stones, metals & Colours bring forth mental and physical happiness. Lucky stone enhances the luck. Starting any important work at favourable time brings success. Meditation of the God (Ishta Deva) & racital of favourable mantra gives mental peace & eternal happiness. Dealing in or donating favourable items, cereals, liquids etc. brings prosperity at home. This way usage of favourable points in daily life can be highly useful.",
      ],
    },
    gems: {
      title: "Gem Selection",
      intro: [
        "Gems are advised to increase the benefic effects in a natives life. Scientifically, Gems are capable of collecting the cosmic rays of the planet concerned and pass on to one's body to enhance the effect of that planet. That is why, we only recommend Gem for a planet benefic to the horoscope. A planet is benefic if it is placed or is lord of Lagna, Trikona or Kendra and is malefic if it is lord of 6, 8, 12 houses. It is benefic if it is placed with or aspected by friends. It is considered malefic if it is lord of Badhak house that is 11th lord for moveable, 9th lord for fixed and 7th lord for mixed ascendants. Above considerations define the goodness of the planets for Gem Selection.",
        "Table below describes the area of work and benefic factor of the planet is percentage along with graphical display. Power of different Gems in different dashas is given in the other table. It is suggested to wear Gems throughout life without bothering for dasha or transits of the planets obtains over 75% marks. For those who secure 50-75% marks, it is suggested to wear gems in dasha of friendly planet or it is required to enhance the requisite area of concern. Gems for planets which obtain less than 50% should be normally ignored unless it obtains more than 50% marks in particular dasha.",
      ],
    },
    yearly: { title: "Yearly Prediction - 2027" },
    monthly: { title: "Month-wise Prediction - 2027" },
  },
  closing: { title: "", message: "", disclaimer: "" },
};