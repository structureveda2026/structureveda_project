import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const TirthDestination = sequelize.define(
  "VedaTirthDestination",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    hindiName: { type: DataTypes.STRING(200), allowNull: true, field: "hindi_name" },
    tagline: { type: DataTypes.STRING(300), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    mantra: { type: DataTypes.STRING(200), allowNull: true },
    mainDeity: { type: DataTypes.STRING(200), allowNull: true, field: "main_deity" },
    templeName: { type: DataTypes.STRING(220), allowNull: true, field: "temple_name" },
    location: { type: DataTypes.STRING(220), allowNull: true },
    state: { type: DataTypes.STRING(160), allowNull: true },
    river: { type: DataTypes.STRING(220), allowNull: true },
    jyotirlingaInfo: { type: DataTypes.STRING(240), allowNull: true, field: "jyotirlinga_info" },
    archakaTrust: { type: DataTypes.TEXT, allowNull: true, field: "archaka_trust" },
    heroImage: { type: DataTypes.JSONB, allowNull: true, field: "hero_image" },
    galleryImages: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: "gallery_images" },
    colorTheme: { type: DataTypes.STRING(180), allowNull: true, field: "color_theme" },
    iconName: { type: DataTypes.STRING(80), allowNull: true, field: "icon_name" },
    templesCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "temples_count" },
    pilgrimCountYearly: { type: DataTypes.STRING(80), allowNull: true, field: "pilgrim_count_yearly" },
    darshanTimings: { type: DataTypes.STRING(200), allowNull: true, field: "darshan_timings" },
    aartiSchedule: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: "aarti_schedule" },
    howToReach: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: "how_to_reach" },
    prasadHighlights: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: "prasad_highlights" },
    pujaHref: { type: DataTypes.STRING(255), allowNull: true, field: "puja_href" },
    chadhavaHref: { type: DataTypes.STRING(255), allowNull: true, field: "chadhava_href" },
    status: {
      type: DataTypes.ENUM("draft", "published", "archived"),
      allowNull: false,
      defaultValue: "draft",
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: "is_active" },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "is_featured" },
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "display_order" },
    seoTitle: { type: DataTypes.STRING(255), allowNull: true, field: "seo_title" },
    seoDescription: { type: DataTypes.TEXT, allowNull: true, field: "seo_description" },
    pageMetadata: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: "page_metadata" },
    archivedAt: { type: DataTypes.DATE, allowNull: true, field: "archived_at" },
  },
  {
    tableName: "veda_tirth_destinations",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
);

export default TirthDestination;
