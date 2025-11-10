const sequelize = require('../config/db');
const User = require('./User');
const History = require('./History');

User.hasMany(History, { foreignKey: 'userId' });
History.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, History };
