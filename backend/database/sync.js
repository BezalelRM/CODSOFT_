/**
 * Run this script once to create all MySQL tables:
 *   node database/sync.js
 */
require('dotenv').config();
const sequelize = require('./connection');

// Import all models so they register themselves
require('../models/User');
require('../models/Job');
require('../models/Application');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected');

    // alter: true updates columns without dropping data
    // force: true drops and re-creates (destructive — dev only)
    await sequelize.sync({ alter: true });
    console.log('✅ All tables synced successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Sync failed:', err.message);
    process.exit(1);
  }
})();
