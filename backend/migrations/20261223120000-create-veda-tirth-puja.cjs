const { randomUUID } = require("node:crypto");
const { offerings } = require("../src/modules/veda-tirth/puja/puja.catalogue.json");

const catalogue = "veda_tirth_puja_offerings";
const bookings = "veda_tirth_puja_bookings";

module.exports = {
  async up(query, types) {
    await query.sequelize.transaction(async (transaction) => {
      const timestamps = {
        created_at: { type: types.DATE, allowNull: false, defaultValue: types.fn("NOW") },
        updated_at: { type: types.DATE, allowNull: false, defaultValue: types.fn("NOW") },
      };
      await query.createTable(catalogue, {
        id: { type: types.UUID, primaryKey: true, allowNull: false },
        slug: { type: types.STRING(120), unique: true, allowNull: false },
        destination: { type: types.STRING(32), allowNull: false },
        status: { type: types.STRING(16), allowNull: false, defaultValue: "draft" },
        content: { type: types.JSONB, allowNull: false },
        ...timestamps,
      }, { transaction });
      await query.createTable(bookings, {
        id: { type: types.UUID, primaryKey: true, allowNull: false },
        request_id: { type: types.UUID, unique: true, allowNull: false },
        offering_id: {
          type: types.UUID, allowNull: false, references: { model: catalogue, key: "id" },
          onDelete: "RESTRICT",
        },
        status: { type: types.STRING(16), allowNull: false, defaultValue: "requested" },
        request: { type: types.JSONB, allowNull: false },
        quote: { type: types.JSONB, allowNull: false },
        ...timestamps,
      }, { transaction });
      await query.addConstraint(catalogue, {
        fields: ["status"], type: "check", where: { status: ["draft", "published", "archived"] },
        name: "veda_tirth_puja_offerings_valid_status", transaction,
      });
      await query.addConstraint(bookings, {
        fields: ["status"], type: "check", where: { status: ["requested", "confirmed", "completed", "cancelled"] },
        name: "veda_tirth_puja_bookings_valid_status", transaction,
      });
      await query.addIndex(catalogue, ["status", "destination", "slug"], { transaction });
      await query.addIndex(bookings, ["status", "created_at"], { transaction });
      await query.bulkInsert(catalogue, offerings.map((content) => ({
        id: randomUUID(), slug: content.slug, destination: content.destination,
        status: "published", content: JSON.stringify(content),
      })), { transaction });
    });
  },
  async down(query) {
    await query.sequelize.transaction(async (transaction) => {
      await query.dropTable(bookings, { transaction });
      await query.dropTable(catalogue, { transaction });
    });
  },
};
