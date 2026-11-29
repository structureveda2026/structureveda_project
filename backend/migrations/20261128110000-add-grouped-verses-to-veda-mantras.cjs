"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable("veda_mantras");
    if (!columns.verses) {
      await queryInterface.addColumn("veda_mantras", "verses", {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable("veda_mantras");
    if (columns.verses) await queryInterface.removeColumn("veda_mantras", "verses");
  },
};
