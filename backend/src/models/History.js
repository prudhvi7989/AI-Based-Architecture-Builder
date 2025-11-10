const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const History = sequelize.define('History', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING },
  prompt: { type: DataTypes.TEXT },
  resultJson: { type: DataTypes.JSON }
});
module.exports = History;
