"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("hero_banners", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      section_key: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      desktop_image: {
        type: Sequelize.STRING(1000),
        allowNull: true,
      },
      mobile_image: {
        type: Sequelize.STRING(1000),
        allowNull: true,
      },
      show_text_content: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      heading: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      subheading: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      overlay_theme: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: "light",
      },
      overlay_intensity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 85,
      },
      show_primary_cta: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      primary_cta_text: {
        type: Sequelize.STRING(120),
        allowNull: true,
      },
      primary_cta_link: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      show_secondary_cta: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      secondary_cta_text: {
        type: Sequelize.STRING(120),
        allowNull: true,
      },
      secondary_cta_link: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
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

    await queryInterface.addIndex("hero_banners", ["section_key"], {
      unique: true,
      name: "hero_banners_section_key_unique",
    });

    await queryInterface.addIndex("hero_banners", ["is_active"], {
      name: "hero_banners_is_active_idx",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("hero_banners");
  },
};
