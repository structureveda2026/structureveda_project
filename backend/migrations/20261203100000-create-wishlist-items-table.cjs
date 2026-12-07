"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("wishlist_items", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      item_type: {
        type: Sequelize.STRING(40),
        allowNull: false,
      },
      item_id: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex(
      "wishlist_items",
      ["user_id", "item_type", "item_id"],
      {
        unique: true,
        name: "wishlist_items_user_type_item_unique",
      },
    );

    await queryInterface.addIndex("wishlist_items", ["user_id", "created_at"], {
      name: "wishlist_items_user_created_idx",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("wishlist_items");
  },
};
