"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("veda_tirth_destinations", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(200), allowNull: false },
      hindi_name: { type: Sequelize.STRING(200), allowNull: true },
      tagline: { type: Sequelize.STRING(300), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      mantra: { type: Sequelize.STRING(200), allowNull: true },
      main_deity: { type: Sequelize.STRING(200), allowNull: true },
      temple_name: { type: Sequelize.STRING(220), allowNull: true },
      location: { type: Sequelize.STRING(220), allowNull: true },
      state: { type: Sequelize.STRING(160), allowNull: true },
      river: { type: Sequelize.STRING(220), allowNull: true },
      jyotirlinga_info: { type: Sequelize.STRING(240), allowNull: true },
      archaka_trust: { type: Sequelize.TEXT, allowNull: true },
      hero_image: { type: Sequelize.JSONB, allowNull: true },
      gallery_images: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      color_theme: { type: Sequelize.STRING(180), allowNull: true },
      icon_name: { type: Sequelize.STRING(80), allowNull: true },
      temples_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      pilgrim_count_yearly: { type: Sequelize.STRING(80), allowNull: true },
      darshan_timings: { type: Sequelize.STRING(200), allowNull: true },
      aarti_schedule: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      how_to_reach: { type: Sequelize.JSONB, allowNull: false, defaultValue: {} },
      prasad_highlights: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      puja_href: { type: Sequelize.STRING(255), allowNull: true },
      chadhava_href: { type: Sequelize.STRING(255), allowNull: true },
      status: {
        type: Sequelize.ENUM("draft", "published", "archived"),
        allowNull: false,
        defaultValue: "draft",
      },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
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

    await queryInterface.addIndex("veda_tirth_destinations", ["status", "is_active"], {
      name: "veda_tirth_destinations_public_status_idx",
    });
    await queryInterface.addIndex("veda_tirth_destinations", ["display_order", "created_at"], {
      name: "veda_tirth_destinations_order_idx",
    });
    await queryInterface.addConstraint("veda_tirth_destinations", {
      fields: ["temples_count"],
      type: "check",
      where: { temples_count: { [Sequelize.Op.gte]: 0 } },
      name: "veda_tirth_destinations_temples_count_nonnegative",
    });
    await queryInterface.addConstraint("veda_tirth_destinations", {
      fields: ["display_order"],
      type: "check",
      where: { display_order: { [Sequelize.Op.gte]: 0 } },
      name: "veda_tirth_destinations_display_order_nonnegative",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("veda_tirth_destinations");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_veda_tirth_destinations_status";',
    );
  },
};
