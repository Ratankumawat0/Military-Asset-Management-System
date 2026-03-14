const { sequelize, Sequelize } = require('../config/db');

const Expenditure = sequelize.define('Expenditure', {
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
  reason: {
    type: Sequelize.STRING(200),
    allowNull: false
  },
  expenditureDate: {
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
  tableName: 'expenditures',
  timestamps: true
});

module.exports = Expenditure;