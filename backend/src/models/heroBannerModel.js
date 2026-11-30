import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const HERO_BANNER_SECTION_KEYS = [
  "puja",
  "yagya",
  "japa",
  "path",
  "homa",
  "kashi",
  "special-puja",
];

export const HERO_BANNER_OVERLAY_THEMES = ["light", "dark", "none"];

export const HERO_BANNER_FOCAL_POSITIONS = [
  "center",
  "top",
  "bottom",
  "left",
  "right",
];

const HeroBanner = sequelize.define(
  "HeroBanner",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sectionKey: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: "section_key",
      validate: {
        notEmpty: true,
        isIn: [HERO_BANNER_SECTION_KEYS],
      },
    },
    desktopImage: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      field: "desktop_image",
    },
    mobileImage: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      field: "mobile_image",
    },
    showTextContent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "show_text_content",
    },
    heading: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    subheading: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    overlayTheme: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "light",
      field: "overlay_theme",
      validate: {
        isIn: [HERO_BANNER_OVERLAY_THEMES],
      },
    },
    overlayIntensity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 85,
      field: "overlay_intensity",
      validate: {
        min: 0,
        max: 100,
      },
    },
    imageFocalPosition: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: "center",
      field: "image_focal_position",
      validate: {
        isIn: [HERO_BANNER_FOCAL_POSITIONS],
      },
    },
    showPrimaryCTA: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "show_primary_cta",
    },
    primaryCTAText: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "primary_cta_text",
    },
    primaryCTALink: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "primary_cta_link",
    },
    showSecondaryCTA: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "show_secondary_cta",
    },
    secondaryCTAText: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: "secondary_cta_text",
    },
    secondaryCTALink: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: "secondary_cta_link",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    tableName: "hero_banners",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default HeroBanner;
