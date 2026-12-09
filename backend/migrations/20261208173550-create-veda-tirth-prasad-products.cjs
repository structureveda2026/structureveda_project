"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("veda_tirth_prasad_products", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: { type: Sequelize.STRING(200), allowNull: false },
      hindi_name: { type: Sequelize.STRING(200), allowNull: true },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      short_description: { type: Sequelize.TEXT, allowNull: true },
      full_description: { type: Sequelize.TEXT, allowNull: true },
      price: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      original_price: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      status: {
        type: Sequelize.ENUM("draft", "published", "archived"),
        allowNull: false,
        defaultValue: "draft",
      },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      category: { type: Sequelize.STRING(120), allowNull: true },
      destination: { type: Sequelize.STRING(120), allowNull: true },
      temple_name: { type: Sequelize.STRING(200), allowNull: true },
      hindi_temple_name: { type: Sequelize.STRING(200), allowNull: true },
      deity: { type: Sequelize.STRING(160), allowNull: true },
      main_image: { type: Sequelize.JSONB, allowNull: true },
      gallery_images: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      package_weight: { type: Sequelize.STRING(100), allowNull: true },
      shelf_life_days: { type: Sequelize.INTEGER, allowNull: true },
      inclusions: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      spiritual_significance: { type: Sequelize.TEXT, allowNull: true },
      sourcing_details: { type: Sequelize.TEXT, allowNull: true },
      badge: { type: Sequelize.STRING(80), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      seo_title: { type: Sequelize.STRING(255), allowNull: true },
      seo_description: { type: Sequelize.TEXT, allowNull: true },
      page_metadata: { type: Sequelize.JSONB, allowNull: false, defaultValue: {} },
      archived_at: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex("veda_tirth_prasad_products", ["status", "is_active"], {
      name: "veda_tirth_prasad_products_public_status_idx",
    });
    await queryInterface.addIndex("veda_tirth_prasad_products", ["display_order", "created_at"], {
      name: "veda_tirth_prasad_products_order_idx",
    });
    await queryInterface.addIndex("veda_tirth_prasad_products", ["destination"], {
      name: "veda_tirth_prasad_products_destination_idx",
    });
    await queryInterface.addIndex("veda_tirth_prasad_products", ["category"], {
      name: "veda_tirth_prasad_products_category_idx",
    });
    await queryInterface.addConstraint("veda_tirth_prasad_products", {
      fields: ["price"],
      type: "check",
      where: { price: { [Sequelize.Op.gte]: 0 } },
      name: "veda_tirth_prasad_products_price_nonnegative",
    });
    await queryInterface.addConstraint("veda_tirth_prasad_products", {
      fields: ["stock"],
      type: "check",
      where: { stock: { [Sequelize.Op.gte]: 0 } },
      name: "veda_tirth_prasad_products_stock_nonnegative",
    });
    await queryInterface.addConstraint("veda_tirth_prasad_products", {
      fields: ["display_order"],
      type: "check",
      where: { display_order: { [Sequelize.Op.gte]: 0 } },
      name: "veda_tirth_prasad_products_display_order_nonnegative",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("veda_tirth_prasad_products");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_veda_tirth_prasad_products_status";',
    );
  },
};
