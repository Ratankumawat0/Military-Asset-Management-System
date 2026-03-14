const { sequelize, Sequelize } = require('../config/db');

const Transfer = sequelize.define('Transfer', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  equipmentId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  fromBaseId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  toBaseId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  quantity: {
    type: Sequelize.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  status: {
    type: Sequelize.ENUM('pending', 'in_transit', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  transferDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
    defaultValue: Sequelize.NOW
  },
  completedDate: {
    type: Sequelize.DATE,
    allowNull: true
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
  tableName: 'transfers',
  timestamps: true
});

module.exports = Transfer;