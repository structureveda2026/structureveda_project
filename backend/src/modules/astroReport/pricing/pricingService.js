import { rows } from "../db.js";
import { AppError } from "../utils/errors.js";

/**
 * Price and discount of the report, controlled from the admin panel.
 * One row in `astro_report_settings`. Until an admin saves it, the price comes
 * from ASTRO_REPORT_PRICE_INR (default 149) with no discount.
 * The server calculates the amount; the browser never sends a price.
 */

const DISCOUNT_TYPES = ["none", "percent", "flat"];
const MAX_PRICE = 100000;

export const createPricingRepository = () => ({
  async get() {
    const result = await rows(`SELECT value, updated_at FROM astro_report_settings WHERE key = 'pricing'`);
    return result[0] ? { ...result[0].value, updatedAt: result[0].updated_at } : null;
  },
  async save(value) {
    await rows(
      `INSERT INTO astro_report_settings (key, value) VALUES ('pricing', $1::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
       RETURNING key`,
      [JSON.stringify(value)],
    );
  },
});

const isWhole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

export const validatePricing = (input, now = new Date()) => {
  const errors = [];
  const fail = (path, message) => errors.push({ path, message });
  const { priceInr, discountType = "none", discountValue = 0, discountLabel = "", discountEndsAt = null } = input ?? {};

  if (!isWhole(priceInr, 1, MAX_PRICE)) fail("priceInr", `Price must be a whole number from 1 to ${MAX_PRICE}.`);
  if (!DISCOUNT_TYPES.includes(discountType)) fail("discountType", "Discount type must be none, percent or flat.");
  if (typeof discountLabel !== "string" || discountLabel.trim().length > 40) {
    fail("discountLabel", "Label can be at most 40 characters.");
  }

  let value = 0;
  let endsAt = null;
  if (discountType === "percent") {
    value = discountValue;
    if (!isWhole(value, 1, 99)) fail("discountValue", "Percent discount must be from 1 to 99.");
  } else if (discountType === "flat") {
    value = discountValue;
    if (!isWhole(value, 1, MAX_PRICE) || value >= priceInr) {
      fail("discountValue", "Flat discount must be at least ₹1 and less than the price.");
    }
  }
  if (discountType !== "none" && discountEndsAt) {
    const date = new Date(discountEndsAt);
    if (Number.isNaN(date.getTime())) fail("discountEndsAt", "Not a valid date.");
    else if (date <= now) fail("discountEndsAt", "The end date must be in the future.");
    else endsAt = date.toISOString();
  }

  if (errors.length) {
    throw new AppError(400, "VALIDATION_ERROR", errors[0].message, { errors });
  }
  return {
    priceInr,
    discountType,
    discountValue: value,
    discountLabel: discountType === "none" ? "" : discountLabel.trim(),
    discountEndsAt: endsAt,
  };
};

/** What a customer pays right now. */
export const computeQuote = (settings, now = new Date()) => {
  const base = settings.priceInr;
  if (base == null) return { listPriceInr: null, finalInr: null, discountActive: false, discountLabel: "" };

  const expired = settings.discountEndsAt && new Date(settings.discountEndsAt) <= now;
  let off = 0;
  if (!expired && settings.discountType === "percent") off = Math.round((base * settings.discountValue) / 100);
  if (!expired && settings.discountType === "flat") off = settings.discountValue;
  off = Math.min(Math.max(off, 0), base - 1);

  return {
    listPriceInr: base,
    finalInr: base - off,
    discountActive: off > 0,
    discountLabel: off > 0 ? settings.discountLabel || "" : "",
    discountEndsAt: off > 0 ? settings.discountEndsAt ?? null : null,
  };
};

export const createPricingService = ({ config, repo = createPricingRepository(), now = () => new Date() }) => {
  const getSettings = async () =>
    (await repo.get()) ?? {
      priceInr: config.product.priceInr,
      discountType: "none",
      discountValue: 0,
      discountLabel: "",
      discountEndsAt: null,
    };

  return {
    getSettings,
    async quote() {
      return computeQuote(await getSettings(), now());
    },
    async save(input) {
      await repo.save(validatePricing(input, now()));
      const settings = await getSettings();
      return { settings, quote: computeQuote(settings, now()) };
    },
  };
};