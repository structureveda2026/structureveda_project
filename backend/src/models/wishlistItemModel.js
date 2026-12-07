import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const WISHLIST_ITEM_TYPES = [
  "puja",
  "yagya",
  "japa",
  "path",
  "homa",
  "special_puja",
];

const WishlistItem = sequelize.define(
  "WishlistItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "user_id",
      references: {
        model: "users",
        key: "id",
      },
    },
    itemType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      field: "item_type",
      validate: {
        isIn: [WISHLIST_ITEM_TYPES],
      },
    },
    itemId: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "item_id",
      validate: {
        notEmpty: true,
      },
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "wishlist_items",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ["user_id", "item_type", "item_id"],
        name: "wishlist_items_user_type_item_unique",
      },
      {
        fields: ["user_id", "created_at"],
        name: "wishlist_items_user_created_idx",
      },
    ],
  },
);

export default WishlistItem;
