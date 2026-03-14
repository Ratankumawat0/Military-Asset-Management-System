const { sequelize, Sequelize } = require('../config/db');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  action: {
    type: Sequelize.STRING(50),
    allowNull: false
  },
  resource: {
    type: Sequelize.STRING(50),
    allowNull: false
  },
  resourceId: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  method: {
    type: Sequelize.STRING(10),
    allowNull: false
  },
  endpoint: {
    type: Sequelize.STRING(255),
    allowNull: false
  },
  requestBody: {
    type: Sequelize.JSONB,
    allowNull: true
  },
  responseStatus: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  ipAddress: {
    type: Sequelize.STRING(50),
    allowNull: true
  },
  details: {
    type: Sequelize.TEXT,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false
});

module.exports = AuditLog;