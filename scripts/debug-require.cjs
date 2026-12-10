const db = require('../api.kkpus.id/models/index.js');
console.log('db object:', db);
console.log('db.sequelize:', db.sequelize);
if (db && db.sequelize) {
  console.log('db.sequelize.authenticate:', typeof db.sequelize.authenticate);
} else {
  console.log('db or db.sequelize is undefined');
}