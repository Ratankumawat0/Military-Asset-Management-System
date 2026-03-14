const { sequelize, Sequelize } = require('../config/db');

const Equipment = sequelize.define('Equipment', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING(100),
    allowNull: false
  },
  type: {
    type: Sequelize.ENUM('weapon', 'vehicle', 'ammunition', 'equipment', 'other'),
    allowNull: false
  },
  description: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  unit: {
    type: Sequelize.STRING(20),
    allowNull: false,
    defaultValue: 'units'
  },
  baseId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  currentStock: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  openingBalance: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'equipment',
  timestamps: true
});

module.exports = Equipment;