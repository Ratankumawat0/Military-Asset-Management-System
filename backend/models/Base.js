const { sequelize, Sequelize } = require('../config/db');

const Base = sequelize.define('Base', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING(100),
    allowNull: false,
    unique: true
  },
  location: {
    type: Sequelize.STRING(200),
    allowNull: false
  },
  code: {
    type: Sequelize.STRING(20),
    allowNull: false,
    unique: true
  },
  isActive: {
    type: Sequelize.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'bases',
  timestamps: true
});

module.exports = Base;