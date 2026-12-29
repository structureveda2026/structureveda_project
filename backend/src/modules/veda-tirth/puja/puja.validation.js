export const destinations = ["kashi", "ayodhya", "vrindavan", "haridwar"];
export const categories = [
  "daily-puja-temple-seva", "abhishek-special-puja", "aarti-havan",
  "personalized-sankalp-puja", "dosh-nivaran-tirth-puja", "pind-daan-shraddha",
  "festive-auspicious-occasion",
];
export const catalogueStatuses = ["draft", "published", "archived"];
export const bookingTransitions = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const slots = { morning: 8, noon: 13, evening: 20 };
const wishes = [
  "Sarva Kalyan / General", "Health & Longevity", "Prosperity & Career",
  "Marriage & Relationships", "Peace & Spiritual Growth", "Pitru Shanti",
];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const mobile = /^[6-9]\d{9}$/;
export const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export class PujaError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

function invalid(field, message) {
  throw new PujaError(400, message, field);
}

function object(value, field) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    invalid(field, `${field} must be an object.`);
  }
  return value;
}

function string(value, field, max, { optional = false, pattern } = {}) {
  if (optional && (value == null || value === "")) return "";
  if (typeof value !== "string") invalid(field, `Enter a valid ${field}.`);
  const trimmed = value.trim();
  if (optional && !trimmed) return "";
  if (!trimmed || trimmed.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(trimmed) ||
      (pattern && !pattern.test(trimmed))) {
    invalid(field, `Enter a valid ${field} (up to ${max} characters).`);
  }
  return trimmed;
}

function choice(value, field, choices) {
  if (!choices.includes(value)) invalid(field, `Select a valid ${field}.`);
  return value;
}

function integer(value, field, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    invalid(field, `${field} must be a whole number from ${min} to ${max}.`);
  }
  return value;
}

function boolean(value, field, defaultValue) {
  if (value === undefined) return defaultValue;
  if (typeof value !== "boolean") invalid(field, `${field} must be true or false.`);
  return value;
}

function date(value, field, optional = false) {
  const formatted = string(value, field, 10, { optional, pattern: /^\d{4}-\d{2}-\d{2}$/ });
  if (!formatted) return "";
  const parsed = new Date(`${formatted}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== formatted) {
    invalid(field, `Choose a valid calendar date for ${field}.`);
  }
  return formatted;
}

function uniqueStrings(value, field, limit, max, pattern, caseInsensitive = false) {
  if (!Array.isArray(value) || value.length > limit) invalid(field, `Select up to ${limit} ${field}.`);
  const values = value.map((entry) => string(entry, field, max, { pattern }));
  const unique = new Set(caseInsensitive ? values.map((entry) => entry.toLowerCase()) : values);
  if (unique.size !== values.length) invalid(field, `Remove duplicate ${field}.`);
  return values;
}

export function packagePrice(pkg, mode) {
  if (mode === "online") return pkg.price;
  return pkg.inPersonPrice ?? Math.round((pkg.price * 1.35) / 100) * 100 + 100;
}

export function validateOffering(body, previous = {}) {
  const input = { ...previous, ...object(body, "puja") };
  const slug = string(input.slug, "slug", 120, { pattern: slugPattern });
  if (["addons", "bookings", "enquiries"].includes(slug)) invalid("slug", "This slug is reserved.");
  const image = string(input.image, "image", 500, { optional: true });
  if (image && !/^\/(?![\/\\])[^\s\\]+$|^https:\/\/[^\s\\]+$/i.test(image)) {
    invalid("image", "Use a site-relative image path or an HTTPS URL.");
  }
  if (!Array.isArray(input.packages) || !input.packages.length || input.packages.length > 15) {
    invalid("packages", "Add between 1 and 15 packages.");
  }
  const packages = input.packages.map((entry) => {
    const pkg = object(entry, "package");
    return {
      id: string(pkg.id, "package ID", 80, { pattern: slugPattern }),
      name: string(pkg.name, "package name", 120),
      hindiName: string(pkg.hindiName, "Hindi package name", 120, { optional: true }),
      price: integer(pkg.price, "online price", 1, 1000000),
      ...(pkg.inPersonPrice == null ? {} : { inPersonPrice: integer(pkg.inPersonPrice, "in-person price", 1, 1000000) }),
      description: string(pkg.description, "package description", 2000, { optional: true }),
      features: uniqueStrings(pkg.features ?? [], "package features", 20, 240),
      recommended: boolean(pkg.recommended, "recommended package", false),
    };
  });
  if (new Set(packages.map(({ id }) => id)).size !== packages.length) invalid("packages", "Package IDs must be unique.");
  if (packages.filter(({ recommended }) => recommended).length > 1) invalid("packages", "Recommend only one package.");

  return {
    deityMantra: "", deityHindiName: "", benefits: [], samagri: [], rituals: [],
    prasadSummary: "", prasadItems: [], shastriAuthority: "", whatsappProofTime: "",
    mantraCount: "", tags: [], tag: "", faqs: [],
    ...previous,
    id: slug,
    slug,
    title: string(input.title, "title", 200),
    hindiTitle: string(input.hindiTitle, "Hindi title", 200, { optional: true }),
    temple: string(input.temple, "temple", 220),
    destination: choice(input.destination, "destination", destinations),
    categorySlug: choice(input.categorySlug, "category", categories),
    category: input.categorySlug,
    pujaType: choice(input.pujaType, "ritual type", ["standard", "pitru", "dosh", "festival"]),
    description: string(input.description, "description", 8000),
    deity: string(input.deity, "deity", 120, { optional: true }),
    duration: string(input.duration, "duration", 80, { optional: true }),
    image,
    includesPrasad: boolean(input.includesPrasad, "includes Prasad", false),
    fixedFestivalDate: input.pujaType === "festival" ? date(input.fixedFestivalDate, "festival date", true) : "",
    packages,
    startingPrice: Math.min(...packages.map(({ price }) => price)),
    onlinePrice: Math.min(...packages.map(({ price }) => price)),
    inPersonPrice: Math.min(...packages.map((pkg) => packagePrice(pkg, "in-person"))),
  };
}

export function validateBooking(body) {
  const input = object(body, "booking");
  const mode = choice(input.mode, "booking mode", ["online", "in-person"]);
  const delivery = input.delivery == null ? null : object(input.delivery, "delivery address");
  const pitru = input.pitru == null ? null : object(input.pitru, "ancestor details");
  const birth = input.birth == null ? null : object(input.birth, "birth details");
  return {
    pujaSlug: string(input.pujaSlug, "puja", 120, { pattern: slugPattern }),
    packageId: string(input.packageId, "package", 80, { pattern: slugPattern }),
    mode,
    pujaDate: date(input.pujaDate, "puja date", true),
    slot: choice(input.slot, "muhurat slot", Object.keys(slots)),
    devoteeName: string(input.devoteeName, "devotee name", 120),
    devoteePhone: string(input.devoteePhone, "devotee phone", 10, { pattern: mobile }),
    devoteeEmail: string(input.devoteeEmail, "email", 254, { optional: true, pattern: /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/ }),
    gotra: string(input.gotra, "gotra", 30, { optional: true, pattern: /^[\p{L}\p{M} ]+$/u }),
    wish: choice(input.wish, "sankalp wish", wishes),
    familyMembers: uniqueStrings(input.familyMembers ?? [], "family members", 20, 120, undefined, true),
    attendeeCount: mode === "in-person" ? integer(input.attendeeCount, "attendees", 1, 20) : null,
    addonIds: uniqueStrings(input.addonIds ?? [], "add-ons", 20, 120, slugPattern).sort(),
    delivery: delivery && {
      name: string(delivery.name, "recipient name", 120),
      phone: string(delivery.phone, "recipient phone", 10, { pattern: mobile }),
      address: string(delivery.address, "delivery address", 500),
      city: string(delivery.city, "city", 100),
      pincode: string(delivery.pincode, "pincode", 6, { pattern: /^[1-9]\d{5}$/ }),
    },
    pitru: pitru && {
      name: string(pitru.name, "ancestor name", 120),
      relation: string(pitru.relation, "ancestor relation", 80),
      tithi: string(pitru.tithi, "ancestor tithi", 100, { optional: true }),
    },
    birth: birth && {
      date: date(birth.date, "birth date"),
      time: string(birth.time, "birth time", 5, { optional: true, pattern: /^(?:[01]\d|2[0-3]):[0-5]\d$/ }),
      place: string(birth.place, "birth place", 160),
    },
  };
}

export function validateEnquiry(body) {
  const input = object(body, "enquiry");
  return {
    kind: "enquiry",
    pujaSlug: string(input.pujaSlug, "puja", 120, { pattern: slugPattern }),
    devoteeName: string(input.devoteeName, "name", 120),
    devoteePhone: string(input.devoteePhone, "WhatsApp number", 10, { pattern: mobile }),
    pujaDate: date(input.pujaDate, "preferred date", true),
    message: string(input.message, "message", 500, { optional: true }),
  };
}

const indiaClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", hourCycle: "h23",
});

export function describeEnquiry(enquiry, puja, now = new Date()) {
  const parts = Object.fromEntries(indiaClock.formatToParts(now).map(({ type, value }) => [type, value]));
  if (enquiry.pujaDate && enquiry.pujaDate < `${parts.year}-${parts.month}-${parts.day}`) {
    invalid("preferred date", "Choose today or a future date.");
  }
  return {
    title: puja.title, temple: puja.temple, destination: puja.destination,
    pujaDate: enquiry.pujaDate || null, total: null, addons: [],
  };
}

export function quoteBooking(booking, puja, availableAddons, now = new Date()) {
  const parts = Object.fromEntries(indiaClock.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const pkg = puja.packages.find(({ id }) => id === booking.packageId);
  if (!pkg) invalid("package", "This package is unavailable for the selected puja.");
  const festival = puja.pujaType === "festival";
  const pujaDate = festival ? (puja.fixedFestivalDate || null) : booking.pujaDate;
  if ((festival && booking.pujaDate && booking.pujaDate !== pujaDate) || (!festival && !pujaDate) ||
      (pujaDate && (pujaDate < today || (pujaDate === today && Number(parts.hour) >= slots[booking.slot])))) {
    invalid("puja date", "Choose an available date and muhurat.");
  }
  if (puja.pujaType === "pitru" ? !booking.pitru || booking.wish !== "Pitru Shanti" : booking.pitru) {
    invalid("ancestor details", "Ancestor details and Pitru Shanti are required for Pitru Puja only.");
  }
  if (puja.pujaType === "dosh" ? !booking.birth || booking.birth.date > today : booking.birth) {
    invalid("birth details", "Enter a valid birth date and place for Dosh Puja only.");
  }
  if ((!puja.includesPrasad && booking.delivery) || (puja.includesPrasad && booking.mode === "online" && !booking.delivery)) {
    invalid("delivery address", "Provide delivery details when this booking includes Prasad shipping.");
  }
  const items = booking.addonIds.map((id) => {
    const addon = availableAddons.find((entry) => entry.id === id && entry.destination === puja.destination);
    if (!addon) invalid("add-ons", "An add-on is unavailable for this destination.");
    return { id, name: addon.name, amount: addon.price };
  });
  const packageAmount = packagePrice(pkg, booking.mode);
  return {
    title: puja.title, temple: puja.temple, destination: puja.destination,
    packageName: pkg.name, packageAmount, addons: items, pujaDate,
    total: packageAmount + items.reduce((sum, item) => sum + item.amount, 0),
  };
}
