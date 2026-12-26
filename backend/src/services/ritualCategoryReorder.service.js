import sequelize from "../config/database.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isValidCategoryUUID = (str) =>
  UUID_REGEX.test(String(str || ""));

/**
 * Computes the next sequential displayOrder value (MAX(displayOrder) + 1)
 * across non-trashed categories so newly created items append cleanly.
 */
export async function getNextCategoryDisplayOrder(CategoryModel) {
  const currentMax = await CategoryModel.max("displayOrder");
  return (Number.isFinite(Number(currentMax)) ? Number(currentMax) : 0) + 1;
}

/**
 * Performs a transactional, row-locked bulk reorder across all non-trashed
 * categories of a ritual category model, assigning sequential 1..N displayOrder.
 */
export async function reorderCategoryRecords({
  CategoryModel,
  orderedIds,
  serializer,
  label = "Category",
}) {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return {
      status: 400,
      body: {
        success: false,
        message: "orderedIds must be a non-empty array of category UUIDs.",
      },
    };
  }

  const normalizedIds = orderedIds.map((id) => String(id || "").trim());
  for (const id of normalizedIds) {
    if (!isValidCategoryUUID(id)) {
      return {
        status: 400,
        body: {
          success: false,
          message: `Invalid category ID format '${id}'. All IDs must be valid UUIDs.`,
        },
      };
    }
  }

  const uniqueIds = new Set(normalizedIds);
  if (uniqueIds.size !== normalizedIds.length) {
    return {
      status: 400,
      body: {
        success: false,
        message: "Duplicate category IDs are not allowed in orderedIds.",
      },
    };
  }

  return await sequelize.transaction(async (t) => {
    const existingCategories = await CategoryModel.findAll({
      attributes: ["id"],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const existingIdSet = new Set(existingCategories.map((c) => String(c.id)));

    for (const id of normalizedIds) {
      if (!existingIdSet.has(id)) {
        return {
          status: 404,
          body: {
            success: false,
            message: `${label} '${id}' was not found or is in Trash.`,
          },
        };
      }
    }

    if (normalizedIds.length !== existingCategories.length) {
      return {
        status: 400,
        body: {
          success: false,
          message: `Incomplete category sequence: received ${normalizedIds.length} category ID(s), but ${existingCategories.length} non-trashed categories exist. Refresh and try again.`,
        },
      };
    }

    for (let index = 0; index < normalizedIds.length; index += 1) {
      await CategoryModel.update(
        { displayOrder: index + 1 },
        {
          where: { id: normalizedIds[index] },
          transaction: t,
        }
      );
    }

    const reordered = await CategoryModel.findAll({
      order: [
        ["displayOrder", "ASC"],
        ["name", "ASC"],
      ],
      transaction: t,
    });

    const serialized = reordered.map(serializer);

    return {
      status: 200,
      body: {
        success: true,
        message: `${label} order updated successfully`,
        count: serialized.length,
        data: serialized,
      },
    };
  });
}
