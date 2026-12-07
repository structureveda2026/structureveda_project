"use strict";

const RITUAL_TABLES = [
  "puja_services",
  "puja_categories",
  "yagya_services",
  "yagya_categories",
  "japa_services",
  "japa_categories",
  "path_services",
  "path_categories",
  "homa_services",
  "homa_categories",
];

module.exports = {
  async up(queryInterface, Sequelize) {
    for (const tableName of RITUAL_TABLES) {
      const tableDesc = await queryInterface.describeTable(tableName);
      if (!tableDesc.deleted_at) {
        await queryInterface.addColumn(tableName, "deleted_at", {
          type: Sequelize.DATE,
          allowNull: true,
          defaultValue: null,
        });
      }

      const indexName = `${tableName}_deleted_at_idx`;
      const existingIndexes = await queryInterface.showIndex(tableName);
      if (!existingIndexes.some((idx) => idx.name === indexName)) {
        await queryInterface.addIndex(tableName, ["deleted_at"], {
          name: indexName,
        });
      }
    }
  },

  async down(queryInterface) {
    for (const tableName of RITUAL_TABLES) {
      const indexName = `${tableName}_deleted_at_idx`;
      const existingIndexes = await queryInterface.showIndex(tableName);
      if (existingIndexes.some((idx) => idx.name === indexName)) {
        await queryInterface.removeIndex(tableName, indexName);
      }

      const tableDesc = await queryInterface.describeTable(tableName);
      if (tableDesc.deleted_at) {
        await queryInterface.removeColumn(tableName, "deleted_at");
      }
    }
  },
};
