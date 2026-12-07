import {
  WishlistItem,
  PujaService,
  PujaCategory,
  YagyaService,
  YagyaCategory,
  JapaService,
  JapaCategory,
  PathService,
  PathCategory,
  HomaService,
  HomaCategory,
} from "../models/index.js";
import { findSpecialPujaRegistryEntry } from "../data/specialPujaWishlistRegistry.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MODEL_CONFIG = {
  puja: {
    Model: PujaService,
    CategoryModel: PujaCategory,
    defaultCategoryLabel: "Regular Puja",
    detailBase: "/yagya-puja/puja",
  },
  yagya: {
    Model: YagyaService,
    CategoryModel: YagyaCategory,
    defaultCategoryLabel: "Vedic Yagya",
    detailBase: "/yagya-puja/yagya",
  },
  japa: {
    Model: JapaService,
    CategoryModel: JapaCategory,
    defaultCategoryLabel: "Japa Anushthana",
    detailBase: "/yagya-puja/japa",
  },
  path: {
    Model: PathService,
    CategoryModel: PathCategory,
    defaultCategoryLabel: "Shastric Path",
    detailBase: "/yagya-puja/path",
  },
  homa: {
    Model: HomaService,
    CategoryModel: HomaCategory,
    defaultCategoryLabel: "Vedic Homa & Havan",
    detailBase: "/yagya-puja/homa",
  },
};

const formatIndianCurrency = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return null;
  return `\u20B9${num.toLocaleString("en-IN")}`;
};

export const normalizeWishlistItemType = (rawType) => {
  if (!rawType) return null;
  const cleaned = String(rawType).trim().toLowerCase().replace(/-/g, "_");
  if (cleaned === "puja" || cleaned === "regular_puja") return "puja";
  if (cleaned === "yagya") return "yagya";
  if (cleaned === "japa") return "japa";
  if (cleaned === "path") return "path";
  if (cleaned === "homa") return "homa";
  if (cleaned === "special_puja" || cleaned === "specialpuja") {
    return "special_puja";
  }
  return cleaned;
};

const serializeDbServiceForWishlist = (row, service, itemType) => {
  const cfg = MODEL_CONFIG[itemType];
  const priceNum = Number(service.startingPrice);

  return {
    id: row.id,
    itemType,
    itemId: row.itemId,
    slug: service.slug,
    name: service.name,
    shortDescription:
      service.shortDescription || service.description || service.tagline || "",
    category: service.categoryDetails?.name || cfg.defaultCategoryLabel,
    image: service.bannerImage || null,
    startingPrice: Number.isFinite(priceNum) ? priceNum : null,
    formattedPrice: formatIndianCurrency(priceNum),
    detailUrl: `${cfg.detailBase}/${service.slug}`,
    bookUrl: `${cfg.detailBase}/${service.slug}/book`,
    createdAt: row.created_at,
  };
};

const serializeSpecialPujaForWishlist = (row, entry) => ({
  id: row.id,
  itemType: "special_puja",
  itemId: row.itemId,
  slug: entry.slug,
  name: entry.name,
  shortDescription: entry.shortDescription,
  category: entry.category,
  subType: entry.subType,
  image: null,
  startingPrice: entry.startingPrice,
  formattedPrice: entry.formattedPrice,
  detailUrl: entry.detailUrl,
  bookUrl: entry.bookUrl,
  createdAt: row.created_at,
});

const findActiveServiceRecord = async (itemType, rawItemId) => {
  if (itemType === "special_puja") {
    const entry = findSpecialPujaRegistryEntry(rawItemId);
    if (!entry) return null;
    return {
      canonicalItemId: entry.id,
      kind: "special_puja",
      record: entry,
    };
  }

  const cfg = MODEL_CONFIG[itemType];
  if (!cfg) return null;

  const trimmed = String(rawItemId).trim();
  const where = UUID_REGEX.test(trimmed)
    ? { id: trimmed, isActive: true }
    : { slug: trimmed, isActive: true };

  const service = await cfg.Model.findOne({
    where,
    include: [
      {
        model: cfg.CategoryModel,
        as: "categoryDetails",
        attributes: ["id", "name", "slug"],
        required: false,
      },
    ],
  });

  if (!service) return null;

  return {
    canonicalItemId: String(service.id),
    kind: "db",
    record: service,
  };
};

/**
 * GET /api/wishlist
 * Returns the authenticated user's saved wishlist items enriched with service details.
 */
export const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const rows = await WishlistItem.findAll({
      where: { userId },
      order: [["created_at", "DESC"]],
    });

    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // Batch fetch DB service metadata per itemType to avoid N+1 queries
    const idsByType = { puja: [], yagya: [], japa: [], path: [], homa: [] };
    for (const row of rows) {
      if (idsByType[row.itemType] && UUID_REGEX.test(row.itemId)) {
        idsByType[row.itemType].push(row.itemId);
      }
    }

    const servicesMapByType = {};
    await Promise.all(
      Object.entries(MODEL_CONFIG).map(async ([type, cfg]) => {
        const ids = idsByType[type];
        if (!ids || ids.length === 0) {
          servicesMapByType[type] = new Map();
          return;
        }
        const list = await cfg.Model.findAll({
          where: { id: ids, isActive: true },
          include: [
            {
              model: cfg.CategoryModel,
              as: "categoryDetails",
              attributes: ["id", "name", "slug"],
              required: false,
            },
          ],
        });
        servicesMapByType[type] = new Map(
          list.map((s) => [String(s.id), s]),
        );
      }),
    );

    const hydratedItems = [];
    for (const row of rows) {
      if (row.itemType === "special_puja") {
        const entry = findSpecialPujaRegistryEntry(row.itemId);
        if (entry) {
          hydratedItems.push(serializeSpecialPujaForWishlist(row, entry));
        }
        continue;
      }

      const svc = servicesMapByType[row.itemType]?.get(String(row.itemId));
      if (svc) {
        hydratedItems.push(serializeDbServiceForWishlist(row, svc, row.itemType));
      }
    }

    return res.status(200).json({
      success: true,
      count: hydratedItems.length,
      data: hydratedItems,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your wishlist right now.",
    });
  }
};

/**
 * POST /api/wishlist
 * Adds a validated ritual service to the authenticated user's wishlist.
 */
export const addWishlistItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const rawType = req.body.itemType ?? req.body.item_type;
    const rawId = req.body.itemId ?? req.body.item_id;

    const itemType = normalizeWishlistItemType(rawType);

    if (!itemType || rawId === undefined || rawId === null || String(rawId).trim() === "") {
      return res.status(400).json({
        success: false,
        message: "item_type and item_id are required.",
      });
    }

    if (itemType === "upcoming" || itemType === "upcoming_puja") {
      return res.status(400).json({
        success: false,
        message: "Upcoming Community Puja is not supported in Wishlist.",
      });
    }

    if (!MODEL_CONFIG[itemType] && itemType !== "special_puja") {
      return res.status(400).json({
        success: false,
        message:
          "Invalid item_type. Supported types: puja, yagya, japa, path, homa, special_puja.",
      });
    }

    const resolved = await findActiveServiceRecord(itemType, rawId);
    if (!resolved) {
      return res.status(404).json({
        success: false,
        message: "The requested service does not exist or is inactive.",
      });
    }

    const [wishlistRow, created] = await WishlistItem.findOrCreate({
      where: {
        userId,
        itemType,
        itemId: resolved.canonicalItemId,
      },
      defaults: {
        userId,
        itemType,
        itemId: resolved.canonicalItemId,
      },
    });

    const data =
      resolved.kind === "special_puja"
        ? serializeSpecialPujaForWishlist(wishlistRow, resolved.record)
        : serializeDbServiceForWishlist(wishlistRow, resolved.record, itemType);

    return res.status(created ? 201 : 200).json({
      success: true,
      alreadyExists: !created,
      message: created
        ? "Added to your wishlist."
        : "This service is already saved in your wishlist.",
      data,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(200).json({
        success: true,
        alreadyExists: true,
        message: "This service is already saved in your wishlist.",
      });
    }
    console.error("Add wishlist item error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save item to your wishlist.",
    });
  }
};

/**
 * DELETE /api/wishlist/:id
 * Removes a wishlist item belonging to the authenticated user.
 */
export const removeWishlistItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!id || !UUID_REGEX.test(String(id).trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid wishlist item id.",
      });
    }

    const deletedCount = await WishlistItem.destroy({
      where: {
        id: String(id).trim(),
        userId,
      },
    });

    if (deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Removed from your wishlist.",
      data: { id: String(id).trim() },
    });
  } catch (error) {
    console.error("Remove wishlist item error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove item from your wishlist.",
    });
  }
};
