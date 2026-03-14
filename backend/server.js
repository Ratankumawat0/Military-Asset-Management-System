const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./config/db');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Logging Middleware
const apiLogger = require('./middleware/logger');
app.use(apiLogger);

// ===== Setup Model Associations =====
const User = require('./models/User');
const Base = require('./models/Base');
const Equipment = require('./models/Equipment');
const Purchase = require('./models/Purchase');
const Transfer = require('./models/Transfer');
const Assignment = require('./models/Assignment');
const Expenditure = require('./models/Expenditure');
const AuditLog = require('./models/AuditLog');

// User <-> Base
User.belongsTo(Base, { foreignKey: 'assignedBaseId', as: 'assignedBase' });
Base.hasMany(User, { foreignKey: 'assignedBaseId', as: 'personnel' });

// Equipment <-> Base
Equipment.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Base.hasMany(Equipment, { foreignKey: 'baseId', as: 'equipment' });

// Purchase associations
Purchase.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Purchase.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Purchase.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Transfer associations
Transfer.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Transfer.belongsTo(Base, { foreignKey: 'fromBaseId', as: 'fromBase' });
Transfer.belongsTo(Base, { foreignKey: 'toBaseId', as: 'toBase' });
Transfer.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Assignment associations
Assignment.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Assignment.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Assignment.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Expenditure associations
Expenditure.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Expenditure.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Expenditure.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// ===== Routes =====
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const purchaseRoutes = require('./routes/purchases');
const transferRoutes = require('./routes/transfers');
const assignmentRoutes = require('./routes/assignments');
const expenditureRoutes = require('./routes/expenditures');
const baseRoutes = require('./routes/bases');

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/expenditures', expenditureRoutes);
app.use('/api/bases', baseRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Military Asset Management System Running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');
    
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
};

startServer();