import { Op } from "sequelize";
import sequelize from "../config/database.js";
import { RitualBooking, WishlistItem } from "../models/index.js";
import { SPECIAL_PUJA_REGISTRY } from "../data/specialPujaWishlistRegistry.js";
import { invalidateSitemapCache } from "../controllers/sitemap.controller.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isValidUUID = (str) => UUID_REGEX.test(String(str || ""));

/**
 * Extracts protected Special Puja -> DB Service dependencies directly from the canonical
 * Special Puja registry plus explicit Special Puja booking targets in frontend specialPujaData.
 */
export function getProtectedSpecialPujaReferences(itemType, slug) {
  const cleanType = String(itemType || "").trim().toLowerCase();
  const cleanSlug = String(slug || "").trim().toLowerCase();
  if (!cleanType || !cleanSlug) return [];

  const refs = new Set();

  // Dynamic extraction from SPECIAL_PUJA_REGISTRY bookUrl: /yagya-puja/<type>/<slug>/book
  for (const entry of SPECIAL_PUJA_REGISTRY) {
    const bookUrl = String(entry.bookUrl || "").trim().toLowerCase();
    const match = bookUrl.match(/^\/yagya-puja\/(puja|yagya|japa|path|homa)\/([^/]+)\/book$/);
    if (match && match[1] === cleanType && match[2] === cleanSlug) {
      refs.add(entry.name);
    }
  }

  // Birthday Puja mappings where bookUrl points to core Regular Puja / Homa services
  if (cleanType === "puja") {
    const extraPujaMap = {
      "kashi-ganga-pujan": "Pinda Daan & Tirth Shradh Special Puja ceremonies",
      "maha-mrityunjaya-puja": "Chiranjivi Markandeya Puja (Vedic Birthday Puja)",
      "navagraha-shanti-puja": "Janma Nakshatra Shanti & Navagraha Puja (Vedic Birthday Puja)",
      "rudrabhishek-puja": "Kashi Ekadasa Rudrabhishek (Vedic Birthday Puja)",
    };
    if (extraPujaMap[cleanSlug]) refs.add(extraPujaMap[cleanSlug]);
  } else if (cleanType === "homa" && cleanSlug === "ayushya-homa") {
    refs.add("Maha Ayushya Homa (Vedic Birthday Puja)");
  }

  return Array.from(refs);
}

/**
 * Checks slug conflicts across both active and trashed (paranoid: false) records.
 */
export async function checkSlugUniqueness(Model, formattedSlug, excludeId = null, entityLabel = "Item") {
  const where = { slug: formattedSlug };
  if (excludeId) {
    where.id = { [Op.ne]: excludeId };
  }
  const existing = await Model.findOne({ where, paranoid: false });
  if (!existing) return null;

  if (existing.deletedAt) {
    return `${entityLabel} slug '${formattedSlug}' is already used by a deleted record in Trash. Restore or permanently delete it first, or choose a different slug.`;
  }
  return `${entityLabel} with slug '${formattedSlug}' already exists.`;
}

/**
 * Counts soft-deleted records in Trash for the given Sequelize paranoid model.
 */
export async function countTrashedRecords(Model) {
  return await Model.count({
    paranoid: false,
    where: {
      deletedAt: { [Op.ne]: null },
    },
  });
}

/**
 * Soft-deletes a ritual service (sets deleted_at without changing isActive).
 */
export async function softDeleteServiceRecord({ Model, id, label }) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: `Invalid ${label} ID format. Must be a valid UUID.` },
    };
  }

  const service = await Model.findByPk(id);
  if (!service) {
    return {
      status: 404,
      body: { success: false, message: `${label} not found` },
    };
  }

  await sequelize.transaction(async (t) => {
    await service.destroy({ transaction: t });
  });

  await service.reload({ paranoid: false });
  invalidateSitemapCache();

  return {
    status: 200,
    body: {
      success: true,
      message: `${label} moved to Trash successfully`,
      data: {
        id: service.id,
        slug: service.slug,
        name: service.name,
        isActive: Boolean(service.isActive),
        deletedAt: service.deletedAt || service.deleted_at || new Date().toISOString(),
      },
    },
  };
}

/**
 * Restores a soft-deleted ritual service from Trash preserving previous isActive state.
 */
export async function restoreServiceRecord({ Model, CategoryModel, id, label }) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: `Invalid ${label} ID format. Must be a valid UUID.` },
    };
  }

  return await sequelize.transaction(async (t) => {
    const service = await Model.findByPk(id, { paranoid: false, transaction: t });
    if (!service) {
      return {
        status: 404,
        body: { success: false, message: `${label} not found` },
      };
    }

    if (!service.deletedAt) {
      return {
        status: 400,
        body: { success: false, message: `${label} '${service.name}' is not in Trash.` },
      };
    }

    if (service.categoryId && CategoryModel) {
      const parentCategory = await CategoryModel.findByPk(service.categoryId, { transaction: t });
      if (!parentCategory) {
        return {
          status: 409,
          body: {
            success: false,
            message: `Cannot restore '${service.name}' because its assigned category is currently in Trash or missing. Restore the category first.`,
          },
        };
      }
    }

    await service.restore({ transaction: t });
    invalidateSitemapCache();
    return { status: 200, service };
  });
}

/**
 * Permanently deletes a ritual service after verifying bookings, payments, Special Puja dependencies,
 * and cleaning up polymorphic WishlistItem references inside a transaction.
 */
export async function permanentDeleteServiceRecord({
  Model,
  bookingServiceType,
  wishlistItemType,
  id,
  label,
}) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: `Invalid ${label} ID format. Must be a valid UUID.` },
    };
  }

  return await sequelize.transaction(async (t) => {
    const service = await Model.findByPk(id, { paranoid: false, transaction: t });
    if (!service) {
      return {
        status: 404,
        body: { success: false, message: `${label} not found` },
      };
    }

    // 1. Check RitualBooking & payment dependencies
    const bookingServiceTypes = Array.from(
      new Set([String(bookingServiceType || "").toUpperCase(), String(bookingServiceType || "").toLowerCase()].filter(Boolean))
    );
    const bookingCount = await RitualBooking.count({
      where: {
        serviceType: { [Op.in]: bookingServiceTypes },
        serviceId: service.id,
      },
      transaction: t,
    });

    if (bookingCount > 0) {
      const paidOrActiveCount = await RitualBooking.count({
        where: {
          serviceType: { [Op.in]: bookingServiceTypes },
          serviceId: service.id,
          paymentStatus: { [Op.in]: ["PAID", "Paid", "PENDING", "Pending"] },
        },
        transaction: t,
      });

      return {
        status: 409,
        body: {
          success: false,
          message: `Cannot permanently delete '${service.name}' because ${bookingCount} ritual booking(s)${
            paidOrActiveCount > 0 ? ` (${paidOrActiveCount} with payment/checkout records)` : ""
          } reference this service. Keep it in Trash to preserve historical records.`,
          dependencies: {
            bookings: bookingCount,
            payments: paidOrActiveCount,
          },
        },
      };
    }

    // 2. Check Special Puja backendSlug dependencies
    const specialPujaRefs = getProtectedSpecialPujaReferences(wishlistItemType, service.slug);
    if (specialPujaRefs.length > 0) {
      return {
        status: 409,
        body: {
          success: false,
          message: `Cannot permanently delete '${service.name}' (/${service.slug}) because Special Puja checkout configuration depends on it (${specialPujaRefs.slice(0, 3).join(", ")}${
            specialPujaRefs.length > 3 ? `, +${specialPujaRefs.length - 3} more` : ""
          }).`,
          dependencies: {
            specialPuja: specialPujaRefs,
          },
        },
      };
    }

    // 3. Clean up polymorphic wishlist references safely (no DB FK exists on item_id)
    const removedWishlistCount = await WishlistItem.destroy({
      where: {
        itemType: wishlistItemType,
        itemId: { [Op.in]: [String(service.id), String(service.slug)] },
      },
      transaction: t,
    });

    // 4. Hard delete the service row (does NOT delete shared/historical Cloudinary assets without ref count)
    await service.destroy({ force: true, transaction: t });
    invalidateSitemapCache();

    return {
      status: 200,
      body: {
        success: true,
        message: `${label} '${service.name}' permanently deleted`,
        data: {
          id: service.id,
          slug: service.slug,
          name: service.name,
          removedWishlistCount,
        },
      },
    };
  });
}

/**
 * Soft-deletes a category only if zero services (active or trashed) still reference it.
 */
export async function softDeleteCategoryRecord({
  CategoryModel,
  ServiceModel,
  id,
  label,
}) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: "Invalid category ID format. Must be a valid UUID." },
    };
  }

  return await sequelize.transaction(async (t) => {
    const category = await CategoryModel.findByPk(id, { transaction: t });
    if (!category) {
      return {
        status: 404,
        body: { success: false, message: `${label} not found` },
      };
    }

    const totalChildren = await ServiceModel.count({
      where: { categoryId: id },
      paranoid: false,
      transaction: t,
    });

    if (totalChildren > 0) {
      const activeChildren = await ServiceModel.count({
        where: { categoryId: id },
        transaction: t,
      });
      const trashedChildren = totalChildren - activeChildren;
      return {
        status: 409,
        body: {
          success: false,
          message: `Cannot delete ${label} '${category.name}' because ${totalChildren} service(s)${
            trashedChildren > 0 ? ` (${activeChildren} listed, ${trashedChildren} in Trash)` : ""
          } still depend on this category. Reassign or remove those services first.`,
          dependencies: {
            services: totalChildren,
            activeServices: activeChildren,
            trashedServices: trashedChildren,
          },
        },
      };
    }

    await category.destroy({ transaction: t });
    await category.reload({ paranoid: false, transaction: t });
    invalidateSitemapCache();

    return {
      status: 200,
      body: {
        success: true,
        message: `${label} '${category.name}' moved to Trash successfully`,
        data: {
          id: category.id,
          slug: category.slug,
          name: category.name,
          isActive: Boolean(category.isActive),
          deletedAt: category.deletedAt || category.deleted_at || new Date().toISOString(),
        },
      },
    };
  });
}

/**
 * Restores a soft-deleted category from Trash preserving its original isActive state.
 */
export async function restoreCategoryRecord({ CategoryModel, id, label }) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: "Invalid category ID format. Must be a valid UUID." },
    };
  }

  return await sequelize.transaction(async (t) => {
    const category = await CategoryModel.findByPk(id, { paranoid: false, transaction: t });
    if (!category) {
      return {
        status: 404,
        body: { success: false, message: `${label} not found` },
      };
    }

    if (!category.deletedAt) {
      return {
        status: 400,
        body: { success: false, message: `${label} '${category.name}' is not in Trash.` },
      };
    }

    await category.restore({ transaction: t });
    invalidateSitemapCache();
    return { status: 200, category };
  });
}

/**
 * Permanently deletes a category from Trash after confirming zero child services reference it.
 */
export async function permanentDeleteCategoryRecord({
  CategoryModel,
  ServiceModel,
  id,
  label,
}) {
  if (!isValidUUID(id)) {
    return {
      status: 400,
      body: { success: false, message: "Invalid category ID format. Must be a valid UUID." },
    };
  }

  return await sequelize.transaction(async (t) => {
    const category = await CategoryModel.findByPk(id, { paranoid: false, transaction: t });
    if (!category) {
      return {
        status: 404,
        body: { success: false, message: `${label} not found` },
      };
    }

    const totalChildren = await ServiceModel.count({
      where: { categoryId: id },
      paranoid: false,
      transaction: t,
    });

    if (totalChildren > 0) {
      return {
        status: 409,
        body: {
          success: false,
          message: `Cannot permanently delete ${label} '${category.name}' because ${totalChildren} service(s) still reference it.`,
          dependencies: { services: totalChildren },
        },
      };
    }

    await category.destroy({ force: true, transaction: t });
    invalidateSitemapCache();

    return {
      status: 200,
      body: {
        success: true,
        message: `${label} '${category.name}' permanently deleted`,
        data: {
          id: category.id,
          slug: category.slug,
          name: category.name,
        },
      },
    };
  });
}
