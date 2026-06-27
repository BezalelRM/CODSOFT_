const { DataTypes, Model } = require('sequelize');
const sequelize = require('../database/connection');

class Application extends Model {}

Application.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    jobId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'jobs', key: 'id' },
    },
    candidateId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    resume: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    coverLetter: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'reviewed', 'shortlisted', 'rejected', 'hired'),
      defaultValue: 'pending',
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
    appliedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'Application',
    tableName: 'applications',
    indexes: [
      // Prevent duplicate applications from same candidate for same job
      { unique: true, fields: ['jobId', 'candidateId'] },
      { fields: ['candidateId'] },
      { fields: ['jobId'] },
    ],
  }
);

module.exports = Application;
