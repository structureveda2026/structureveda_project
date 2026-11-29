"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable("vedas");
    if (!columns.category) {
      await queryInterface.addColumn("vedas", "category", {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: "veda",
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable("vedas");
    if (columns.category) {
      await queryInterface.removeColumn("vedas", "category");
    }
  },
};
