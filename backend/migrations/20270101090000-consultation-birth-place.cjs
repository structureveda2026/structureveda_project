"use strict";

// Adds place of birth, and lets age and birth time be empty. Existing rows are not changed.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn("consultations", "placeOfBirth", { type: Sequelize.STRING(200), allowNull: true }, { transaction });
      await queryInterface.changeColumn("consultations", "age", { type: Sequelize.INTEGER, allowNull: true }, { transaction });
      await queryInterface.changeColumn("consultations", "timeOfBirth", { type: Sequelize.TIME, allowNull: true }, { transaction });
    });
  },

  // age and timeOfBirth stay optional: rows saved without them would block NOT NULL.
  async down(queryInterface) {
    await queryInterface.removeColumn("consultations", "placeOfBirth");
  },
};