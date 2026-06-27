const { DataTypes, Model } = require('sequelize');
const sequelize = require('../database/connection');

class Job extends Model {}

Job.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: { notEmpty: true },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    requirements: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    responsibilities: { type: DataTypes.TEXT, allowNull: true },
    company: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    companyLogo: { type: DataTypes.STRING(500), allowNull: true },
    companyDescription: { type: DataTypes.TEXT, allowNull: true },
    location: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    jobType: {
      type: DataTypes.ENUM('Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Freelance'),
      defaultValue: 'Full-time',
    },
    category: {
      type: DataTypes.ENUM(
        'Technology', 'Marketing', 'Sales', 'Finance', 'Healthcare',
        'Education', 'Design', 'Engineering', 'Human Resources', 'Other'
      ),
      defaultValue: 'Other',
    },
    salaryMin: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    salaryMax: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    salaryCurrency: { type: DataTypes.STRING(10), defaultValue: 'USD' },
    salaryPeriod: {
      type: DataTypes.ENUM('hourly', 'monthly', 'yearly'),
      defaultValue: 'yearly',
    },
    skills: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('skills');
        if (!raw) return [];
        try { return JSON.parse(raw); } catch { return []; }
      },
      set(val) {
        this.setDataValue('skills', JSON.stringify(Array.isArray(val) ? val : []));
      },
    },
    experienceLevel: {
      type: DataTypes.ENUM('Entry', 'Mid', 'Senior', 'Lead', 'Executive'),
      defaultValue: 'Mid',
    },
    applicationDeadline: { type: DataTypes.DATEONLY, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
    applicationCount: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
    views: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
    // Foreign key to User (employer)
    employerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
  },
  {
    sequelize,
    modelName: 'Job',
    tableName: 'jobs',
    indexes: [
      { fields: ['title'] },
      { fields: ['location'] },
      { fields: ['isActive'] },
      { fields: ['isFeatured'] },
      { fields: ['employerId'] },
    ],
  }
);

module.exports = Job;
