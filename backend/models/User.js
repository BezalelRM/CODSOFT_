const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../database/connection');

class User extends Model {
  // Instance method to compare passwords
  async matchPassword(enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true, len: [1, 100] },
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('candidate', 'employer'),
      defaultValue: 'candidate',
    },
    // Candidate fields
    phone: { type: DataTypes.STRING(30), allowNull: true },
    location: { type: DataTypes.STRING(200), allowNull: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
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
    experience: { type: DataTypes.STRING(500), allowNull: true },
    education: { type: DataTypes.STRING(500), allowNull: true },
    resume: { type: DataTypes.STRING(500), allowNull: true },
    linkedIn: { type: DataTypes.STRING(500), allowNull: true },
    website: { type: DataTypes.STRING(500), allowNull: true },
    // Employer fields
    companyName: { type: DataTypes.STRING(200), allowNull: true },
    companyDescription: { type: DataTypes.TEXT, allowNull: true },
    companyWebsite: { type: DataTypes.STRING(500), allowNull: true },
    companyLogo: { type: DataTypes.STRING(500), allowNull: true },
    industry: { type: DataTypes.STRING(100), allowNull: true },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    hooks: {
      beforeSave: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(12);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
    },
  }
);

module.exports = User;
