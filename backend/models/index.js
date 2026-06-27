/**
 * Central place to import all models and define associations.
 * Import this once in server.js to wire everything up.
 */
const User = require('./User');
const Job = require('./Job');
const Application = require('./Application');

// ── Associations ────────────────────────────────────────────

// One employer (User) has many Jobs
User.hasMany(Job, { foreignKey: 'employerId', as: 'jobs' });
Job.belongsTo(User, { foreignKey: 'employerId', as: 'employer' });

// One Job has many Applications
Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

// One candidate (User) has many Applications
User.hasMany(Application, { foreignKey: 'candidateId', as: 'applications' });
Application.belongsTo(User, { foreignKey: 'candidateId', as: 'candidate' });

module.exports = { User, Job, Application };
