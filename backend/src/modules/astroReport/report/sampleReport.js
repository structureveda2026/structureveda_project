/**
 * DEFAULT SAMPLE REPORT: the content of the reference PDF ("Opal Robinson"),
 * structured for the new report design. Shown at /astro-report/sample until an
 * admin saves a different sample (PUT /sample); DELETE /sample restores this.
 *
 * Text is reproduced as in the PDF. Two page-break glitches were repaired:
 *  - sentences split across pages are joined into one paragraph;
 *  - the "Travel and Transfer" paragraph repeated a fragment ("During the first
 *    half of the year, short journeys. During the first half of the year, short")
 *    at the page break; it now reads as one sentence.
 */

const row = (label, value, extra = {}) => ({ label, value, ...extra });

const ants = (list) => list.map(([planet, ends]) => ({ planet, ends }));

export const SAMPLE_REPORT_DATA = {
  cover: {
    name: "Opal Robinson",
    birthDateLine: "17 Oct 2007",
    birthTimeLine: "05:00 AM",
    place: "Crestview",
  },

  profile: {
    personalRows: [
      row("Sex", "Female"),
      row("Date of Birth", "16-17/10/2007", { highlight: true }),
      row("Day", "Tue-Wednesday"),
      row("Time of Birth", "05:00:00 Hour", { highlight: true }),
      row("Ishta", "55:18:04 Ghati"),
      row("City", "Crestview", { highlight: true }),
      row("State", "Florida"),
      row("Country", "United States"),
    ],
    astronomyRows: [
      row("Latitude", "34:45:00 North"),
      row("Longitude", "86:34:00 West"),
      row("Zone", "90:00:00 West"),
      row("Loc Time Corr", "00:13:44 Hour"),
      row("War Time Corr", "-01:00:00 Hour"),
      row("Local Mean Time", "04:13:44 Hour"),
      row("Equation of Time", "00:14:26 Hour"),
      row("Siderial Time", "05:55:51 Hour"),
      row("Sunrise", "06:52:46 Hour"),
      row("Sunset", "18:10:31 Hour"),
      row("Day Duration", "11:17:45 Hour"),
      row("Sun Pos. (Ayan)", "Dakshinayan"),
      row("Sun Pos. (Gola)", "Dakshin"),
      row("Season", "Sharad"),
      row("Sun Degree", "29:41:11 Virgo"),
      row("Ascendent Degree", "05:09:57 Virgo"),
    ],
    avakahadaTitle: "Avakahada Chakra",
    avakahadaRows: [
      row("Ascendent-Lord", "Virgo - Mercury"),
      row("Rasi-Lord", "Sagittarius - Jupiter", { highlight: true }),
      row("Naksh.-Charan", "Moola - 3", { highlight: true }),
      row("Nakshatra Lord", "Ketu"),
      row("Yoga", "Atigand"),
      row("Karan", "Taitila"),
      row("Gana", "Rakshas"),
      row("Yoni", "Shwan"),
      row("Nadi", "Adya"),
      row("Varan", "Kshatriya"),
      row("Vashya", "Manav"),
      row("Varga", "Mooshak"),
      row("Yunja", "Antya"),
      row("Hansak", "Agni"),
      row("Name Alphabet", "Bhaa-Bhavna"),
      row("Paya(Rasi-Nak)", "Iron - Copper"),
      row("SunSign(West)", "Libra"),
    ],
  },

  // Signs are numbered 1 (Aries) to 12 (Pisces). Houses are computed from the ascendant sign.
  charts: {
    lagnaSign: 6,
    moonSign: 9,
    placements: [
      { planet: "Su", sign: 6 },
      { planet: "Mo", sign: 9 },
      { planet: "Ma", sign: 3 },
      { planet: "Me", sign: 7 },
      { planet: "Ju", sign: 8 },
      { planet: "Ve", sign: 5 },
      { planet: "Sa", sign: 5 },
      { planet: "Ra", sign: 11 },
      { planet: "Ke", sign: 5 },
    ],
  },

  dasha: {
    balance: "Ketu 3 Years 0 Months 17 Days",
    mahadashas: [
      {
        planet: "Ket", years: 7, starts: "17/10/2007", ends: "03/11/2010",
        antardashas: ants([["Ket", null], ["Ven", null], ["Sun", null], ["Mon", null], ["Mar", "17/10/2007"], ["Rah", "22/10/2007"], ["Jup", "27/09/2008"], ["Sat", "06/11/2009"], ["Mer", "03/11/2010"]]),
      },
      {
        planet: "Ven", years: 20, starts: "03/11/2010", ends: "03/11/2030",
        antardashas: ants([["Ven", "05/03/2014"], ["Sun", "05/03/2015"], ["Mon", "03/11/2016"], ["Mar", "03/01/2018"], ["Rah", "02/01/2021"], ["Jup", "03/09/2023"], ["Sat", "03/11/2026"], ["Mer", "03/09/2029"], ["Ket", "03/11/2030"]]),
      },
      {
        planet: "Sun", years: 6, starts: "03/11/2030", ends: "03/11/2036",
        antardashas: ants([["Sun", "21/02/2031"], ["Mon", "22/08/2031"], ["Mar", "28/12/2031"], ["Rah", "21/11/2032"], ["Jup", "09/09/2033"], ["Sat", "22/08/2034"], ["Mer", "28/06/2035"], ["Ket", "03/11/2035"], ["Ven", "03/11/2036"]]),
      },
      {
        planet: "Mon", years: 10, starts: "03/11/2036", ends: "03/11/2046",
        antardashas: ants([["Mon", "03/09/2037"], ["Mar", "04/04/2038"], ["Rah", "04/10/2039"], ["Jup", "02/02/2041"], ["Sat", "03/09/2042"], ["Mer", "03/02/2044"], ["Ket", "03/09/2044"], ["Ven", "04/05/2046"], ["Sun", "03/11/2046"]]),
      },
      {
        planet: "Mar", years: 7, starts: "03/11/2046", ends: "03/11/2053",
        antardashas: ants([["Mar", "01/04/2047"], ["Rah", "19/04/2048"], ["Jup", "26/03/2049"], ["Sat", "04/05/2050"], ["Mer", "02/05/2051"], ["Ket", "28/09/2051"], ["Ven", "27/11/2052"], ["Sun", "04/04/2053"], ["Mon", "03/11/2053"]]),
      },
      {
        planet: "Rah", years: 18, starts: "03/11/2053", ends: "03/11/2071",
        antardashas: ants([["Rah", "16/07/2056"], ["Jup", "10/12/2058"], ["Sat", "16/10/2061"], ["Mer", "04/05/2064"], ["Ket", "22/05/2065"], ["Ven", "22/05/2068"], ["Sun", "16/04/2069"], ["Mon", "16/10/2070"], ["Mar", "03/11/2071"]]),
      },
      {
        planet: "Jup", years: 16, starts: "03/11/2071", ends: "03/11/2087",
        antardashas: ants([["Jup", "21/12/2073"], ["Sat", "04/07/2076"], ["Mer", "10/10/2078"], ["Ket", "16/09/2079"], ["Ven", "17/05/2082"], ["Sun", "05/03/2083"], ["Mon", "04/07/2084"], ["Mar", "10/06/2085"], ["Rah", "03/11/2087"]]),
      },
      {
        planet: "Sat", years: 19, starts: "03/11/2087", ends: "04/11/2106",
        antardashas: ants([["Sat", "06/11/2090"], ["Mer", "16/07/2093"], ["Ket", "25/08/2094"], ["Ven", "25/10/2097"], ["Sun", "07/10/2098"], ["Mon", "08/05/2100"], ["Mar", "17/06/2101"], ["Rah", "23/04/2104"], ["Jup", "04/11/2106"]]),
      },
      {
        planet: "Mer", years: 17, starts: "04/11/2106", ends: "04/11/2123",
        antardashas: ants([["Mer", "02/04/2109"], ["Ket", "30/03/2110"], ["Ven", "28/01/2113"], ["Sun", "04/12/2113"], ["Mon", "06/05/2115"], ["Mar", "02/05/2116"], ["Rah", "19/11/2118"], ["Jup", "24/02/2121"], ["Sat", "04/11/2123"]]),
      },
      {
        planet: "Ket", years: 7, starts: "04/11/2123", ends: null,
        antardashas: ants([["Ket", "01/04/2124"], ["Ven", "02/06/2125"], ["Sun", "07/10/2125"], ["Mon", "08/05/2126"], ["Mar", "05/10/2126"], ["Rah", "18/10/2127"], ["Jup", null], ["Sat", null], ["Mer", null]]),
      },
    ],
    notes: [
      "The above dasa periods have been computed on the basis of Moon Degree. However, as per bhayat / bhabhog the balance of dasa is Ket 3 Y 0 M 12 D.",
      "The Dates given for Dasa periods show their endings. Divisions of Vimshottari Dasa for Complete 120 years are given here without any consideration of longivity.",
    ],
  },

  favourable: {
    rows: [
      row("Radical No.", "8", { kind: "numbers" }),
      row("Lucky No.", "9", { kind: "numbers" }),
      row("Friendly Nos.", "1, 2, 8, 9", { kind: "numbers" }),
      row("Evil Nos.", "3, 7", { kind: "numbers" }),
      row("Good Years", "26, 35, 44, 53, 62", { kind: "numbers" }),
      row("Fav.Days", "Wed, Fri"),
      row("Fav.Planets", "Mercury, Venus"),
      row("Friendly Signs", "Pisces, Leo"),
      row("Friendly Asc", "Sagittarius, Taurus, Cancer"),
      row("God-worship", "Hanumaan"),
      row("Fav.Stone", "Emerald"),
      row("Other Stones", "Onyx, Peridot"),
      row("Lucky Stone", "Diamond"),
      row("Fav.Metal", "Bronze"),
      row("Fav.Color", "Green", { kind: "color" }),
      row("Fav.Direction", "North"),
      row("Fav.Time", "2 hrs after Sunrise"),
      row("Items-donate", "Ivory, Camphor, Fruit"),
      row("Cereals", "Moong"),
      row("Liquids", "Ghee"),
    ],
  },

  gems: {
    rows: [
      { gem: "Emerald", planet: "Mer", power: 100, area: "Wealth, Career success, Good health" },
      { gem: "Diamond", planet: "Ven", power: 73, area: "Savings, Fame, Wealth" },
      { gem: "Pearl", planet: "Mon", power: 72, area: "Comforts, Earnings" },
      { gem: "Cat's eye", planet: "Ket", power: 52, area: "Savings, Good health" },
      { gem: "Y-Sapphire", planet: "Jup", power: 50, area: "Power, Comforts, Marital bliss" },
      { gem: "B-Sapphire", planet: "Sat", power: 47, area: "Expenses, Kids problem, Disease & enemies" },
      { gem: "Ruby", planet: "Sun", power: 31, area: "Bad health, Expenses" },
      { gem: "Gomed", planet: "Rah", power: 3, area: "Disease & enemies, Expenses" },
      { gem: "Coral", planet: "Mar", power: 0, area: "Professional problems, Accident, Disputes" },
    ],
    dashaWise: {
      gems: ["Ruby", "Pearl", "Coral", "Emerald", "Y-Sapphire", "Diamond", "B-Sapphire", "Gomed", "Cat's eye"],
      rows: [
        { dasha: "Ket", ending: "03/11/2010", values: [6, 59, 9, 100, 50, 80, 22, 0, 64] },
        { dasha: "Ven", ending: "03/11/2030", values: [6, 59, 0, 100, 50, 86, 55, 16, 58] },
        { dasha: "Sun", ending: "03/11/2036", values: [53, 78, 9, 100, 56, 61, 22, 0, 28] },
        { dasha: "Mon", ending: "03/11/2046", values: [44, 84, 0, 100, 50, 73, 47, 0, 28] },
        { dasha: "Mar", ending: "03/11/2053", values: [44, 78, 22, 94, 56, 73, 47, 0, 58] },
        { dasha: "Rah", ending: "03/11/2071", values: [6, 59, 0, 100, 50, 80, 55, 28, 28] },
        { dasha: "Jup", ending: "03/11/2087", values: [44, 78, 9, 94, 62, 61, 47, 3, 52] },
        { dasha: "Sat", ending: "04/11/2106", values: [6, 59, 0, 100, 50, 80, 61, 16, 28] },
        { dasha: "Mer", ending: "04/11/2123", values: [44, 59, 0, 100, 50, 80, 47, 3, 52] },
      ],
    },
  },

  yearly: {
    year: 2027,
    overview: [
      "During first half of the year, Saturn would be in Pisces Sign Seventh House and on June 03, it enters Aries Sign Eighth House. On October 03, on becoming retrograde Saturn would again enter Pisces Sign Seventh House. Rahu would remain in Capricorn Sign Fifth House. On January 25, Retrograde Jupiter would enter Cancer Sign Eleventh House and on June 26 on turning direct it enters Leo Sign Twelfth House, further on November 26, it would enter Virgo Sign First House due to its rapid motion. From April 26 to July 05, retrograde Mars would remain in Leo Sign Twelfth House. Venus would be combust from July 21 to September 07.",
    ],
    sections: [
      {
        title: "Profession",
        icon: "profession",
        paragraphs: [
          "First half of the year would be moderately auspicious for work and profession perspective. You would climb a ladder of success in your profession. Jupiter posited in Eleventh House would surely take you to the highest pedestal of success. You would be recipient of cooperation of higher officials and experienced persons. You would take advantage of this cooperation and proceed further for progress of your profession. Your success would be a bit curbed, if you are carrying out a business in partnership with someone. Aspectual effect of Saturn on Fourth House could be a factor for transfer of those who are in service.",
          "After June, time period would turn a little towards negativity. At that time you could be deceived or might bear losses in your business for progress of your profession. Your success would be a bit curbed, if you are carrying out a business in partnership with someone. Aspectual effect of Saturn on Fourth House could be a factor for transfer of those who are in service. After June time period would turn a little towards negativity. At that time you could be deceived or might bear losses in your business. Hidden foes or opponents would be a hindrance in the path of your profession. Proceed further with constructive thoughts and self-confidence since during the end of the year, transit of Saturn and Jupiter would turn to be favorable. During that span to time, you would have excellent gains from your business and domain of work.",
        ],
      },
      {
        title: "Wealth, Property",
        icon: "wealth",
        paragraphs: [
          "First half of the year would be quite favorable for economic perspective. There would be ceaseless flow of income because of positional effect of Jupiter in Eleventh house. Your brothers would play a vital role in consolidating your economic status. You could get rid of debts. There are probabilities for receiving block and delayed wealth but time interval could be a bit adverse after the transit of Jupiter.",
          "After June, span of time would be quite unfavorable. Your economic status might decline drastically. Hence do not make any investment in ventures involving any sort of risk. Be very cautious and attentive for transactions. Time period would again turn to positivity after November 26.",
        ],
      },
      {
        title: "House, Family and Society",
        icon: "family",
        paragraphs: [
          "This year would have moderate effects for family point of view. During the first half of the year, you would not be able to spend due time with your family members because of over prior engagements but an environment of peace and harmony would prevail in the family cooperation of brothers would always be available. Social status and prestige would see higher levels. Saturn in Seventh House is an indication for deterioration of health of your wife.",
          "After June, transit of both Jupiter and Saturn would become unfavorable. During that time interval, you could develop differences in views with any members of the society. A feeling of malice would culminate with each other. Give an impetus to your tolerance and take decision by applying your all mental capabilities.",
        ],
      },
      {
        title: "Children",
        icon: "children",
        paragraphs: [
          "First half of the year would bestow its benedictions upon the children. Due to aspectual effect of Jupiter on Fifth House, there could be some problems regarding health of your children and this might be an impediment in the path of their progress.",
          "After June, worries related to children could pave an ascending path due to the effect of Rahu posited in Fifth House. Problems related to health of children might crop up which could have negative impact upon their studies. The pregnant women might face miscarriage during this interval. After November 26, time period for your second child is turning favorable.",
        ],
      },
      {
        title: "Health",
        icon: "health",
        paragraphs: [
          "First half of the year would bear a crop of average yield for health perspective. Because of aspectual effect of Saturn and Rahu on Ascendant, you might develop some health problems. Health might deteriorate all of a sudden but you would recover soon due to the positional effect of Jupiter in Eleventh House.",
          "After June 26, time period would turn unfavorable to a great extent. During this interval there might be problems caused by weather borne diseases, accidents or any other physical ailments. Jupiter, being posited in watery sign in Twelfth House, phlegmatic diseases or weather borne diseases might be caused. Under such circumstances, it is indispensable to be cautious about health. It would be beneficial to practice Yoga and take exercises early in the morning. Restoration of health would start from November 21.",
        ],
      },
      {
        title: "Career and Competition",
        icon: "career",
        paragraphs: [
          "First half of the year would not blow favorable winds for students. An impediment in way of your education could be there as Rahu is posited in Fifth House. A feeling of indolence might be an obstruction in way of your education. To add a feather of success in cap, the competitors shall have to burn mid night oil.",
          "After June 26, time period would turn a bit adverse. During this interval to bag success in competitive examinations, one is bound to put unwearied efforts. Unemployment natives shall have to wait for getting employment. Time period would turn to be much favorable for students after November 20.",
        ],
      },
      {
        title: "Travel and Transfer",
        icon: "travel",
        paragraphs: [
          "This year would have sweet fragrance for journeys. During the first half of the year, short journeys would be accomplished but after June 26, Jupiter in Twelfth House is a sign-post for your journey to an alien land.",
          "The aspectual effect of Jupiter on Fourth House would persuade the natives residing at distant places to visit their birth place.",
        ],
      },
      {
        title: "Religious Deeds and Propitiation of Planets",
        icon: "religion",
        paragraphs: [
          "First half of the year would be propitious for religious ceremonies. Jupiter being in Eleventh House would induce more inclination towards worships and Path for you. An attitude towards of god or Mantra Path would be inculcated. You would undertake some specific worship along with your wife due to the aspectual influence of Jupiter on Saturn in seventh House. After June 06 Jupiter would transit Twelfth House, so you would develop a feeling of more donations and charities.",
        ],
        list: [
          "Serve a Hindu priest in a temple (Brahman), Monks, Hermits, religious preachers and elders.",
          "Donate yellow pulses, banana or sweets made us of Besan in charity in a temple and observe fast on Thursday.",
          "Donate black colored items/articles or black blankets in charity on Saturday.",
          "Offer a feast to mendicants.",
        ],
      },
    ],
  },

  monthly: [
    {
      month: "January 2027",
      paragraphs: [
        "This month the sad happenings will be on the heavier side as compared to the positive results.",
        "You will have to work very hard for even minor achievements. Success will tend to elude you. Most of your ventures will fall flat at the very outset. There will be monetary losses in business and your financial position will be off-balanced due to this. You will lack the luxuries and comforts in life.",
        "To add to your problems your mother will not keep good health. She will be susceptible to various diseases. To avoid any serious complication, you must take good care of her and get her thoroughly checked up.",
        "Along with this you will be deprived of the comfort of a vehicle. The only source of relief will be the love and support that you get from your husband and children. The atmosphere at home will be pleasant and congenial.",
      ],
    },
    {
      month: "February 2027",
      paragraphs: [
        "This month will bring you a lot of pleasure, comfort and luxuries. You will remain in high spirits throughout this month.",
        "Your children will be obedient and well-behaved. They will keep you happy and content by doing well in their respective fields. The general atmosphere at home will be congenial and harmonious and there will be mutual understanding and harmony among the family members.",
        "This month will prove to be excellent for your financial position as well. You will get the desired success and profit in business. Money will flow in from many sources, as a result of which, you will be affluent with wealth and luxuries. There will also be an upliftment in your status and in the society, you will be known as a dignified and respectable woman.",
        "To add to your happiness you will have an active love life this month. You will seek pleasure by having short flings. Men will be lucky for you.",
      ],
    },
    {
      month: "March 2027",
      paragraphs: [
        "This month is full of tension, difficulties and disappointments. There will seldom be a comfortable moment in your life this month.",
        "You will be suffering from physical ailments. You will be susceptible to diseases especially caused due to excessive heat or bile. Constant illness will make you physically weak and gloomy. So to avoid any serious complication, you must take good care of your health.",
        "You will face trouble at your place of work as well. Your superiors will not be satisfied with your work so try to be polite with them.",
        "Do not blindly trust your subordinates as they may try to deceive you. The enemies will only add to your problems by creating hurdles on your path.",
      ],
    },
    {
      month: "April 2027",
      paragraphs: [
        "This month you will be getting negative results in much greater proportion as compared to the positive events. Success will tend to elude you in most of your important ventures.",
        "You will not be on good terms with your husband. The two of you will keep on fighting even over minor issues. There will be lack of mutual understanding in your relationship as a result of which you will get on each others nerves. This will disturb the atmosphere at home.",
        "You will face trouble at your place of work also. Your business partner may try to cheat you so do not trust him. There will be monetary losses in business which will put you in a state of destitution. Out of frustration you may take a drastic step which you will have to repent later. So before taking any major step, you should carefully weigh its pros and corns.",
      ],
    },
    {
      month: "May 2027",
      paragraphs: [
        "This month will be full of disappointments, trouble and sadness for you. There will be seldom be a happy moment in your life this month.",
        "On the positive side there will be sudden gain of wealth. It can be through inheritance or by winning a lottery but you will not be able to save the money. You will keep the company of notorious people and develop wasteful habits. There will be monetary losses in business. Financial loss due to robbery is also indicated. There will be monetary losses in court cases also.",
        "There is a risk of your having an accident so be careful while cooking or traveling. You are advised to keep away from fire or explosives also. You will be susceptible to diseases caused due to excessive heat or bile. The only source of relief will be the sympathetic attitude of your family members. They will fully cooperate with you.",
      ],
    },
    {
      month: "June 2027",
      paragraphs: [
        "You will develop a strong inclination towards religious this month. Most of your time will be spent in worshipping God as this will give you tremendous mental peace. There will be a religious celebration at home and in this process you will get acquainted with some spiritual persons.",
        "Luck will favour you in getting success in most of your ventures. You will get the desired profit in business and there will be an inflow of money from other sources also. You will be in a strong financial position.",
        "There will an upliftment in your status and in the society you will be known as a respectable and dignified lady.",
      ],
    },
    {
      month: "July 2027",
      paragraphs: [
        "This month will be exceptionally fruitful and auspicious for you. There will rarely be a gloomy moment in your life.",
        "You will get bright opportunities in your profession. If you are in business, you will get the desired profit. Money will flow in from many sources as a result of which your financial position will be strong. There will be an upliftment in your status and in the society you will be known as a respectable and dignified lady.",
        "Your father will love and support you and with his proper guidance you will be able to pursue the right path.",
        "Along with this you will also enjoy good health. You will be filled with strength, vitality and courage and with a killer instant you will get rid of all the hurdles and difficulties on your path.",
      ],
    },
    {
      month: "August 2027",
      paragraphs: [
        "This month is full of pleasure, success and achievements. There will seldom be a sad moment in your life this month.",
        "There will be frequent wealth gains this month. It can be through inheritance or by winning a lottery. You will get the desired profit in business, due to which you will become financially strong. There will be no dearth of wealth or luxuries in your life and you will lead a comfortable and luxurious life. There will be an upliftment in your status and in the society you will have respectable standing.",
        "Along with this you will also enjoy good health and mental peace you will be filled with energy, strength and vitality. Even at home the atmosphere will be congenial. Your family members will cooperate with you.",
      ],
    },
    {
      month: "September 2027",
      paragraphs: [
        "This month will be full of failure, troubles and frustrations for you. There will seldom be a happy moment in your life during this period.",
        "You will keep the company of notorious people and develop extravagant habits. You will blow away a lot of money on fruitless ventures as a result of which you will constantly be in want of money. You will be deprived of luxuries and comforts in life.",
        "Along with this your health will also spell trouble. You will be susceptible to various diseases and you may even develop a serious complication due to which you will have to be hospitalized. This will cause you heavy expenses. So you must take good care of your health and get yourself thoroughly checked up. There is also risk of your having an accident due to which you will suffer from some kind of blood disorder.",
      ],
    },
    {
      month: "October 2027",
      paragraphs: [
        "This month you will enjoy good health and mental peace. You will have tremendous resistance from diseases and only on rare occasion will you be suffering from even minor ailments. You will be filled with energy, strength and vitality both mentally as well as physically. You will get success in ventures by virtue of your in exhaustible energy and strength.",
        "The result of your physical strength and mental agility will show on your field of work. If you are in service, you will make a major contribution in your work. If in business you will get the desired profit and success. This will make you financially strong and there will also be an upliftment in your status.",
      ],
    },
    {
      month: "November 2027",
      paragraphs: [
        "You will earn a lot of money this month. If you are in business you will get the desired profit and success in business. Money will flow in from various sources and if you are in service a promotion and increment are strongly indicated. Your financial position will be strong and your life will be flourished with various luxuries. To add your pleasure, there will be a celebration in the family. It can be birth of a child or marriage ceremony of one of your family members.",
        "On the negative side, there will be disputes within the family. It can be over ancestral property also. But you will get the support and cooperation of your husband and children.",
        "This month you will be susceptible to cold and cough. But nothing serious in indicated.",
      ],
    },
    {
      month: "December 2027",
      paragraphs: [
        "This month will bring a lot of fun, happiness and luxuries for you. The negative events will be rare.",
        "You will be filled with immense courage and strength to face the difficult situations in life. You will face and overcome the problems with boldness and daring. Fear in any form will not be known to you. Due to your brave and courageous disposition, you will be able to defeat your enemies.",
        "Having a flair for writing, you will get some of your articles published which will be widely read and appreciated. This will get you fame and recognition in the society.",
        "Along with this you will get on well with your brothers and sisters. They will extend their whole-hearted support you. Even your husband and children will dote on you. There will seldom be any dispute within the family.",
      ],
    },
  ],
};