const { sequelize, Sequelize } = require('../config/db');

const Purchase = sequelize.define('Purchase', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  equipmentId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  baseId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  quantity: {
    type: Sequelize.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  supplier: {
    type: Sequelize.STRING(200),
    allowNull: true
  },
  unitCost: {
    type: Sequelize.DECIMAL(12, 2),
    allowNull: true
  },
  totalCost: {
    type: Sequelize.DECIMAL(15, 2),
    allowNull: true
  },
  purchaseDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
    defaultValue: Sequelize.NOW
  },
  notes: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  createdBy: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'purchases',
  timestamps: true
});

module.exports = Purchase;