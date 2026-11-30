"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("hero_banners", "image_focal_position", {
      type: Sequelize.STRING(30),
      allowNull: false,
      defaultValue: "center",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("hero_banners", "image_focal_position");
  },
};
