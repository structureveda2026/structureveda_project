/**
 * Canonical registry for Special Puja ceremonies (Shodasha Samskars,
 * Vedic Birthday Puja, Pinda Daan, and Tirth Shradh) used for backend
 * existence validation and wishlist item hydration.
 */

const SAMSKAR_RITES = [
  {
    id: "garbhadhana",
    name: "Garbhadhana",
    shortDescription:
      "The consecrated union of husband and wife with Vedic mantras to invoke a noble, virtuous soul into the womb.",
  },
  {
    id: "punsavana",
    name: "Punsavana",
    shortDescription:
      "Performed in the third month to ensure healthy physical and mental development of the fetus, invoking strength and valor.",
  },
  {
    id: "simantonnayana",
    name: "Simantonnayana",
    shortDescription:
      "The Vedic baby shower rite where the expectant mother's hair is lovingly parted with auspicious mantras to banish anxiety.",
  },
  {
    id: "jatakarma",
    name: "Jatakarma",
    shortDescription:
      "The newborn is welcomed into the universe as the father chants sacred mantras for supreme intellect (Medha Janana).",
  },
  {
    id: "namakarana",
    name: "Namakarana",
    shortDescription:
      "Formal bestowing of an auspicious name aligned with the newborn's birth constellation, Rashi, and Kuladevata.",
  },
  {
    id: "nishkramana",
    name: "Nishkramana",
    shortDescription:
      "The child's first ceremonial outing to behold the radiant Sun, cool Moon, and five cosmic elements.",
  },
  {
    id: "annaprashana",
    name: "Annaprashana",
    shortDescription:
      "The baby's auspicious first sacred taste of solid Annam (sweet rice Kheer with ghee and honey).",
  },
  {
    id: "chudakarana",
    name: "Chudakarana (Mundan)",
    shortDescription:
      "First ceremonial shaving of infant hair to purify past-life impressions and nourish cranial vigor.",
  },
  {
    id: "karnavedha",
    name: "Karnavedha",
    shortDescription:
      "Symbolic and physiological piercing of ear lobes honoring Surya and solar health meridians.",
  },
  {
    id: "vidyarambha",
    name: "Vidyarambha (Aksharabhyasam)",
    shortDescription:
      "Initiating the child into formal sacred learning by invoking Saraswati and Ganesha and writing Om on rice.",
  },
  {
    id: "upanayana",
    name: "Upanayana (Yajnopavita / Janeu)",
    shortDescription:
      "Bestowal of the sacred Yajnopavita thread and Gayatri Mantra initiation into spiritual second birth.",
  },
  {
    id: "vedarambha",
    name: "Vedarambha",
    shortDescription:
      "Formal initiation into Vedic hymns, Samhitas, and Upanishads at the feet of a learned Acharya.",
  },
  {
    id: "keshanta",
    name: "Keshanta (Godana)",
    shortDescription:
      "Rite of passage marking young adulthood and renewing pledges of dharma, restraint, and charity.",
  },
  {
    id: "samavartana",
    name: "Samavartana (Snataka)",
    shortDescription:
      "Traditional Vedic graduation honoring completion of Brahmacharya studies before household duties.",
  },
  {
    id: "vivaha",
    name: "Vivaha (Vedic Marriage)",
    shortDescription:
      "Sacred alliance uniting two souls with Saptapadi vows before consecrated Agni for Dharma, Artha, Kama, and Moksha.",
  },
  {
    id: "antyeshti",
    name: "Antyeshti (Last Rites)",
    shortDescription:
      "The final Samskara returning the physical body to Panchamahabhutas through sacred Agni offerings.",
  },
].map((item) => ({
  ...item,
  slug: item.id,
  category: "Special Puja · Shodasha Samskars",
  subType: "samskar",
  startingPrice: 5100,
  formattedPrice: "₹5,100",
  detailUrl: `/yagya-puja/special-puja/samskar/${item.id}`,
  bookUrl: `/yagya-puja/special-puja/samskar/${item.id}/book`,
}));

const BIRTHDAY_SERVICES = [
  {
    id: "ayushya-homa",
    name: "Maha Ayushya Homa",
    shortDescription:
      "Ancient Rigvedic fire ritual dissolving longevity afflictions to bless the Yajman with health, vigor, and vitality.",
    slug: "ayushya-homa",
    bookUrl: "/yagya-puja/homa/ayushya-homa/book",
  },
  {
    id: "markandeya-puja",
    name: "Chiranjivi Markandeya Puja",
    shortDescription:
      "Dedicated to immortal Sage Markandeya, bestowing steadfast longevity and deep spiritual fearlessness.",
    slug: "maha-mrityunjaya-puja",
    bookUrl: "/yagya-puja/puja/maha-mrityunjaya-puja/book",
  },
  {
    id: "nakshatra-shanti",
    name: "Janma Nakshatra Shanti & Navagraha Puja",
    shortDescription:
      "Harmonizes birth planetary configurations and ruling Nakshatra deities to dissolve annual astrological doshas.",
    slug: "navagraha-shanti-puja",
    bookUrl: "/yagya-puja/puja/navagraha-shanti-puja/book",
  },
  {
    id: "rudrabhishek-birthday",
    name: "Kashi Ekadasa Rudrabhishek",
    shortDescription:
      "Sacred Panchamrit abhishek of Lord Shiva performed at Kashi with eleven continuous recitations of Sri Rudram.",
    slug: "rudrabhishek-puja",
    bookUrl: "/yagya-puja/puja/rudrabhishek-puja/book",
  },
].map((item) => ({
  ...item,
  category: "Special Puja · Vedic Birthday Puja",
  subType: "birthday-puja",
  startingPrice: 5100,
  formattedPrice: "₹5,100",
  detailUrl: "/yagya-puja/special-puja/birthday-puja",
}));

const PINDA_DAAN_SERVICES = [
  {
    id: "gaya-pinda-daan",
    name: "Gaya Tirtha",
    shortDescription:
      "Sacred Pinda Daan at Vishnupad Temple, Falgu River, and Akshaya Vat liberating ancestors with eternal peace.",
  },
  {
    id: "kashi-pinda-daan",
    name: "Kashi (Varanasi)",
    shortDescription:
      "Traditional Pinda Daan & Tarpanam at Manikarnika Ghat, Dashashwamedh Ghat, and Pishacha Mochan Kund.",
  },
  {
    id: "prayagraj-pinda-daan",
    name: "Triveni Sangam (Prayagraj)",
    shortDescription:
      "King of all Tirthas for sacred Tarpana, Veni Daan, and ancestral liberation at the holy confluence.",
  },
  {
    id: "badrinath-brahma-kapal",
    name: "Brahma Kapal (Badrinath)",
    shortDescription:
      "Sacred Brahma Kapal Ghat ancestral offering along the Alaknanda River for final Pitru liberation.",
  },
  {
    id: "haridwar-tarpana",
    name: "Haridwar & Rishikesh",
    shortDescription:
      "Ancestral peace rites performed at Har Ki Pauri and Kushavarta Ghat along Mother Ganga.",
  },
].map((item) => ({
  ...item,
  slug: item.id,
  category: "Special Puja · Pinda Daan",
  subType: "pinda-daan",
  startingPrice: 5100,
  formattedPrice: "₹5,100",
  detailUrl: "/yagya-puja/special-puja/pinda-daan",
  bookUrl: "/yagya-puja/puja/kashi-ganga-pujan/book",
}));

const TIRTH_SHRADH_SERVICES = [
  {
    id: "pitru-paksha-shradh",
    name: "Mahalaya Pitru Paksha Shradh",
    shortDescription:
      "The sacred 16-day lunar fortnight ancestral offering with Panchabali, Kusha Tarpanam, and Brahmana Bhojana.",
  },
  {
    id: "tripindi-shradh",
    name: "Tripindi Shradh (Pitru Dosha Nivarana)",
    shortDescription:
      "Special ancestral ritual dissolving Pitru Dosha with Three Kalasha Sthapana and Graha Shanti.",
  },
  {
    id: "narayan-bali",
    name: "Narayan Bali & Nag Bali",
    shortDescription:
      "Prescribed in Garuda Purana for departed souls, invoking Lord Narayana for spiritual peace and Moksha.",
  },
  {
    id: "amavasya-tarpana",
    name: "Monthly Amavasya Tarpana",
    shortDescription:
      "Monthly sacred water, black sesame, and Kusha grass offering nourishing Devas, Rishis, and Pitrus.",
  },
].map((item) => ({
  ...item,
  slug: item.id,
  category: "Special Puja · Tirth Shradh",
  subType: "tirth-shradh",
  startingPrice: 5100,
  formattedPrice: "₹5,100",
  detailUrl: "/yagya-puja/special-puja/tirth-shradh",
  bookUrl: "/yagya-puja/puja/kashi-ganga-pujan/book",
}));

export const SPECIAL_PUJA_REGISTRY = [
  ...SAMSKAR_RITES,
  ...BIRTHDAY_SERVICES,
  ...PINDA_DAAN_SERVICES,
  ...TIRTH_SHRADH_SERVICES,
];

const SPECIAL_PUJA_BY_ID = new Map(
  SPECIAL_PUJA_REGISTRY.map((entry) => [entry.id, entry]),
);

export const findSpecialPujaRegistryEntry = (itemIdOrSlug) => {
  if (!itemIdOrSlug) return null;
  const key = String(itemIdOrSlug).trim().toLowerCase();
  return SPECIAL_PUJA_BY_ID.get(key) || null;
};
