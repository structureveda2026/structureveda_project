/**
 * Live products from the Veda Store's Shopify catalogue.
 *
 * The main website holds no product data of its own: name, photo, price, stock and reviews are read from the same
 * Shopify Storefront API the store uses, so a change in Shopify admin shows up in both places.
 *
 * Env (same values as the store; the Storefront token is a public, browser-safe token):
 *   VITE_SHOPIFY_STORE_DOMAIN       your-store.myshopify.com
 *   VITE_SHOPIFY_STOREFRONT_TOKEN   <storefront public token>
 *   VITE_SHOPIFY_API_VERSION        optional, default 2026-01
 */

export const STORE_URL = "https://store.vedastructure.com";

/** The collections the store builds its catalogue from. A product outside them has no page on the store. */
const COLLECTIONS = [
  ["rudraksha", "Rudraksha"],
  ["gemstones", "Gemstones"],
  ["yantra", "Yantra"],
  ["puja-kits", "Puja Kits"],
  ["mala", "Malas"],
  ["bracelets", "Bracelets"],
  ["rudraksha-kavach", "Rudraksha Kavach"],
  ["puja-samagri", "Puja Samagri"],
  ["spiritual-essentials", "Spiritual Essentials"],
  ["vedic-gifts", "Vedic Gifts"],
];

/** Optional Shopify collection: put products in it to choose what the home page shows. */
const FEATURED_COLLECTION = "featured";

const env = import.meta.env ?? {};

const config = () => ({
  domain: String(env.VITE_SHOPIFY_STORE_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/+$/, ""),
  token: env.VITE_SHOPIFY_STOREFRONT_TOKEN || "",
  version: env.VITE_SHOPIFY_API_VERSION || "2026-01",
});

export const isStoreConnected = () => {
  const { domain, token } = config();
  return Boolean(domain && token);
};

const PRODUCT_FIELDS = `
  fragment StoreProduct on Product {
    handle
    title
    description
    tags
    availableForSale
    images(first: 1) { nodes { url(transform: { maxWidth: 640 }) } }
    discountPercentage: metafield(namespace: "custom", key: "discount_percentage") { value }
    rating: metafield(namespace: "custom", key: "rating") { value }
    reviewCount: metafield(namespace: "custom", key: "review_count") { value }
    variants(first: 25) {
      nodes { availableForSale price { amount } compareAtPrice { amount } }
    }
  }
`;

const collectionField = (alias, handle, size) =>
  `${alias}: collection(handle: "${handle}") { products(first: ${size}) { nodes { ...StoreProduct } } }`;

const QUERY = `
  query WebsiteCatalog @inContext(country: IN) {
    featured: collection(handle: "${FEATURED_COLLECTION}") { products(first: 24) { nodes { handle } } }
    ${COLLECTIONS.map(([handle], i) => collectionField(`c${i}`, handle, 50)).join("\n")}
  }
  ${PRODUCT_FIELDS}
`;

/** Same discount rule as the store (veda-shop/src/lib/pricing.ts), so both sites show the same numbers. */
export const resolveDiscount = (price, compareAtPrice, percent) => {
  if (compareAtPrice != null && compareAtPrice > price) {
    return { price, compareAtPrice, percent: Math.round(((compareAtPrice - price) / compareAtPrice) * 100) };
  }
  if (percent != null && Number.isFinite(percent) && percent > 0 && percent < 100) {
    return { price: Math.round(price * (1 - percent / 100)), compareAtPrice: price, percent };
  }
  return { price, compareAtPrice: price, percent: 0 };
};

export const toProduct = (node, category) => {
  const variants = node.variants?.nodes ?? [];
  const variant = variants.find((v) => v.availableForSale) ?? variants[0];
  if (!variant) return null;

  const pricing = resolveDiscount(
    parseFloat(variant.price.amount),
    variant.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : null,
    node.discountPercentage ? parseFloat(node.discountPercentage.value) : null,
  );
  const reviewCount = parseInt(node.reviewCount?.value ?? "", 10) || 0;
  const rating = parseFloat(node.rating?.value ?? "") || 0;

  return {
    handle: node.handle,
    title: node.title,
    category,
    description: String(node.description || "").replace(/\s+/g, " ").trim(),
    image: node.images?.nodes?.[0]?.url || "",
    price: pricing.price,
    compareAtPrice: pricing.compareAtPrice,
    discountPercent: pricing.percent,
    rating: reviewCount > 0 ? Math.min(5, rating) : 0,
    reviewCount,
    available: Boolean(node.availableForSale) && variants.some((v) => v.availableForSale),
    hasOptions: variants.length > 1,
    bestseller: (node.tags ?? []).some((tag) => tag.toLowerCase() === "bestseller"),
    url: `${STORE_URL}/products/${encodeURIComponent(node.handle)}`,
  };
};

export const toCatalog = (data) => {
  const seen = new Set();
  const groups = COLLECTIONS.map(([, label], i) =>
    (data?.[`c${i}`]?.products?.nodes ?? [])
      .filter((node) => !seen.has(node.handle) && seen.add(node.handle))
      .map((node) => toProduct(node, label))
      .filter(Boolean),
  );
  return {
    groups,
    products: groups.flat(),
    featuredHandles: (data?.featured?.products?.nodes ?? []).map((n) => n.handle),
  };
};

/**
 * Home page picks: the `featured` collection if the store has one, otherwise bestsellers first, taken one
 * category at a time so the row is not all the same thing. Sold-out products are left out.
 */
export const pickFeatured = ({ groups, products, featuredHandles }, count = 6) => {
  const inStock = products.filter((p) => p.available);
  const chosen = featuredHandles.map((handle) => inStock.find((p) => p.handle === handle)).filter(Boolean);
  if (chosen.length > 0) return chosen.slice(0, count);

  const queues = groups.map((group) =>
    group.filter((p) => p.available).sort((a, b) => Number(b.bestseller) - Number(a.bestseller)),
  );
  const picked = [];
  while (picked.length < count && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      if (queue.length > 0 && picked.length < count) picked.push(queue.shift());
    }
  }
  return picked;
};

let pending = null;

/** One request per page visit, shared by the home page and search. A failed request can be retried. */
export const loadStoreCatalog = () => {
  if (!isStoreConnected()) return Promise.reject(new Error("The store is not connected."));
  if (!pending) {
    const { domain, token, version } = config();
    pending = fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
      body: JSON.stringify({ query: QUERY }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Store responded with ${res.status}`);
        const body = await res.json();
        if (!body.data) throw new Error(body.errors?.[0]?.message || "Empty response from the store");
        return toCatalog(body.data);
      })
      .catch((error) => {
        pending = null;
        throw error;
      });
  }
  return pending;
};

export const formatPrice = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;