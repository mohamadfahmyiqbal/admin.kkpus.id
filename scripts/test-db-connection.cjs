const { default: db } = require('../api.kkpus.id/models/index.js');

async function testConnection() {
  try {
    await db.sequelize.authenticate();
    console.log('✅ DB connection successful');
    process.exit(0);
  } catch (err) {
    console.error('❌ DB connection failed:', err);
    process.exit(1);
  }
}

testConnection();