const plain = (product) => (typeof product?.toJSON === "function" ? product.toJSON() : product);

const imageUrl = (image) => (image && typeof image.url === "string" ? image.url : null);

const publicFields = (product) => {
  const record = plain(product);
  const mainImage = record.mainImage || null;
  const galleryImages = Array.isArray(record.galleryImages) ? record.galleryImages : [];
  const images = [
    imageUrl(mainImage),
    ...galleryImages.map(imageUrl),
  ].filter(Boolean);

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    hindiName: record.hindiName || "",
    destination: record.destination || "",
    category: record.category || "",
    templeName: record.templeName || "",
    hindiTempleName: record.hindiTempleName || "",
    deity: record.deity || "",
    shortDescription: record.shortDescription || "",
    shortDesc: record.shortDescription || "",
    price: Number(record.price),
    originalPrice: record.originalPrice === null || typeof record.originalPrice === "undefined"
      ? null
      : Number(record.originalPrice),
    compareAtPrice: record.originalPrice === null || typeof record.originalPrice === "undefined"
      ? null
      : Number(record.originalPrice),
    stock: Number(record.stock || 0),
    inStock: Number(record.stock || 0) > 0,
    mainImage,
    image: imageUrl(mainImage),
    imageAltText: mainImage?.altText || "",
    galleryImages,
    images,
    packageWeight: record.packageWeight || "",
    shelfLifeDays: record.shelfLifeDays ?? null,
    badge: record.badge || null,
    isFeatured: Boolean(record.isFeatured),
    displayOrder: Number(record.displayOrder || 0),
    seo: {
      title: record.seoTitle || null,
      description: record.seoDescription || null,
      metadata: record.pageMetadata || {},
    },
  };
};

export const serializePublicPrasadListing = (product) => publicFields(product);

export const serializePublicPrasadDetail = (product) => {
  const record = plain(product);
  return {
    ...publicFields(record),
    fullDescription: record.fullDescription || "",
    longDesc: record.fullDescription || "",
    inclusions: Array.isArray(record.inclusions) ? record.inclusions : [],
    spiritualSignificance: record.spiritualSignificance || "",
    sourcingDetails: record.sourcingDetails || "",
    status: record.status,
    isActive: Boolean(record.isActive),
  };
};

export const serializeAdminPrasadProduct = (product) => {
  const record = plain(product);
  return {
    ...serializePublicPrasadDetail(record),
    seoTitle: record.seoTitle || null,
    seoDescription: record.seoDescription || null,
    pageMetadata: record.pageMetadata || {},
    createdAt: record.createdAt || record.created_at,
    updatedAt: record.updatedAt || record.updated_at,
    archivedAt: record.archivedAt || record.archived_at || null,
  };
};
