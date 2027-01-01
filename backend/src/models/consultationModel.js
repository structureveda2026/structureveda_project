import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Consultation = sequelize.define(
  "Consultation",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    fullName: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    // No longer asked on the form; kept so older requests still show it.
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },

    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    // null = the person does not know their birth time
    timeOfBirth: {
      type: DataTypes.TIME,
      allowNull: true,
    },

    placeOfBirth: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },

    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "Pending",
    },

    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "consultations",
    timestamps: true,
  },
);

export default Consultation;