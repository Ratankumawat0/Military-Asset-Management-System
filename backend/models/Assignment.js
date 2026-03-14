const { sequelize, Sequelize } = require('../config/db');

const Assignment = sequelize.define('Assignment', {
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
  assignedTo: {
    type: Sequelize.STRING(100),
    allowNull: false
  },
  personnelRank: {
    type: Sequelize.STRING(50),
    allowNull: true
  },
  quantity: {
    type: Sequelize.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  assignmentDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
    defaultValue: Sequelize.NOW
  },
  returnDate: {
    type: Sequelize.DATEONLY,
    allowNull: true
  },
  status: {
    type: Sequelize.ENUM('active', 'returned', 'lost', 'damaged'),
    defaultValue: 'active'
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
  tableName: 'assignments',
  timestamps: true
});

module.exports = Assignment;