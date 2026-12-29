import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const primaryKey = { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true };

export const PujaOffering = sequelize.define("VedaTirthPujaOffering", {
  id: { ...primaryKey },
  slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "draft" },
  destination: { type: DataTypes.STRING(32), allowNull: false },
  content: { type: DataTypes.JSONB, allowNull: false },
}, { tableName: "veda_tirth_puja_offerings", underscored: true });

export const PujaBooking = sequelize.define("VedaTirthPujaBooking", {
  id: { ...primaryKey },
  requestId: { type: DataTypes.UUID, allowNull: false, unique: true },
  offeringId: { type: DataTypes.UUID, allowNull: false },
  status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "requested" },
  request: { type: DataTypes.JSONB, allowNull: false },
  quote: { type: DataTypes.JSONB, allowNull: false },
}, { tableName: "veda_tirth_puja_bookings", underscored: true });
