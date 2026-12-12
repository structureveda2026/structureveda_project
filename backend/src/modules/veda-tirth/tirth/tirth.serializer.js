const plain = (record) => (typeof record?.toJSON === "function" ? record.toJSON() : record);

const imageUrl = (image) => (image && typeof image.url === "string" ? image.url : null);

const publicFields = (tirth) => {
  const record = plain(tirth);
  const heroImage = record.heroImage || null;
  const galleryImages = Array.isArray(record.galleryImages) ? record.galleryImages : [];

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    hindiName: record.hindiName || "",
    tagline: record.tagline || "",
    description: record.description || "",
    mantra: record.mantra || "",
    mainDeity: record.mainDeity || "",
    templeName: record.templeName || "",
    location: record.location || "",
    state: record.state || "",
    river: record.river || "",
    jyotirlingaInfo: record.jyotirlingaInfo || "",
    archakaTrust: record.archakaTrust || "",
    heroImage: imageUrl(heroImage) || "",
    heroImageMeta: heroImage,
    image: imageUrl(heroImage) || "",
    galleryImages,
    colorTheme: record.colorTheme || "from-amber-700 via-orange-600 to-amber-900",
    iconName: record.iconName || "Flame",
    templesCount: Number(record.templesCount || 0),
    pilgrimCountYearly: record.pilgrimCountYearly || "",
    darshanTimings: record.darshanTimings || "",
    aartiSchedule: Array.isArray(record.aartiSchedule) ? record.aartiSchedule : [],
    howToReach: record.howToReach || {},
    prasadHighlights: Array.isArray(record.prasadHighlights) ? record.prasadHighlights : [],
    pujaHref: record.pujaHref || "/all-pujas",
    chadhavaHref: record.chadhavaHref || "/chadhava",
    isFeatured: Boolean(record.isFeatured),
    displayOrder: Number(record.displayOrder || 0),
    seo: {
      title: record.seoTitle || null,
      description: record.seoDescription || null,
      metadata: record.pageMetadata || {},
    },
  };
};

export const serializePublicTirthListing = (tirth) => publicFields(tirth);

export const serializePublicTirthDetail = (tirth) => {
  const record = plain(tirth);
  return {
    ...publicFields(record),
    status: record.status,
    isActive: Boolean(record.isActive),
  };
};

export const serializeAdminTirth = (tirth) => {
  const record = plain(tirth);
  return {
    ...serializePublicTirthDetail(record),
    heroImage: record.heroImage || null,
    seoTitle: record.seoTitle || null,
    seoDescription: record.seoDescription || null,
    pageMetadata: record.pageMetadata || {},
    createdAt: record.createdAt || record.created_at,
    updatedAt: record.updatedAt || record.updated_at,
    archivedAt: record.archivedAt || record.archived_at || null,
  };
};
