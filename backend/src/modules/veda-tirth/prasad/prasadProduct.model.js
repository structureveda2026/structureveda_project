import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const PrasadProduct = sequelize.define(
  "VedaTirthPrasadProduct",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING(200), allowNull: false },
    hindiName: { type: DataTypes.STRING(200), allowNull: true, field: "hindi_name" },
    slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    shortDescription: { type: DataTypes.TEXT, allowNull: true, field: "short_description" },
    fullDescription: { type: DataTypes.TEXT, allowNull: true, field: "full_description" },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    originalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: "original_price" },
    status: {
      type: DataTypes.ENUM("draft", "published", "archived"),
      allowNull: false,
      defaultValue: "draft",
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: "is_active" },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    category: { type: DataTypes.STRING(120), allowNull: true },
    destination: { type: DataTypes.STRING(120), allowNull: true },
    templeName: { type: DataTypes.STRING(200), allowNull: true, field: "temple_name" },
    hindiTempleName: { type: DataTypes.STRING(200), allowNull: true, field: "hindi_temple_name" },
    deity: { type: DataTypes.STRING(160), allowNull: true },
    mainImage: { type: DataTypes.JSONB, allowNull: true, field: "main_image" },
    galleryImages: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: "gallery_images" },
    packageWeight: { type: DataTypes.STRING(100), allowNull: true, field: "package_weight" },
    shelfLifeDays: { type: DataTypes.INTEGER, allowNull: true, field: "shelf_life_days" },
    inclusions: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    spiritualSignificance: { type: DataTypes.TEXT, allowNull: true, field: "spiritual_significance" },
    sourcingDetails: { type: DataTypes.TEXT, allowNull: true, field: "sourcing_details" },
    badge: { type: DataTypes.STRING(80), allowNull: true },
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "display_order" },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "is_featured" },
    seoTitle: { type: DataTypes.STRING(255), allowNull: true, field: "seo_title" },
    seoDescription: { type: DataTypes.TEXT, allowNull: true, field: "seo_description" },
    pageMetadata: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: "page_metadata" },
    archivedAt: { type: DataTypes.DATE, allowNull: true, field: "archived_at" },
  },
  {
    tableName: "veda_tirth_prasad_products",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
);

export default PrasadProduct;
