const { sequelize } = require('../config/db');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Base = require('../models/Base');
const Equipment = require('../models/Equipment');
const Purchase = require('../models/Purchase');
const Transfer = require('../models/Transfer');
const Assignment = require('../models/Assignment');
const Expenditure = require('../models/Expenditure');
const AuditLog = require('../models/AuditLog');

// Set up associations before seeding
User.belongsTo(Base, { foreignKey: 'assignedBaseId', as: 'assignedBase' });
Purchase.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Purchase.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Transfer.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Transfer.belongsTo(Base, { foreignKey: 'fromBaseId', as: 'fromBase' });
Transfer.belongsTo(Base, { foreignKey: 'toBaseId', as: 'toBase' });
Transfer.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Assignment.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Assignment.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Expenditure.belongsTo(Equipment, { foreignKey: 'equipmentId', as: 'equipment' });
Expenditure.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });
Equipment.belongsTo(Base, { foreignKey: 'baseId', as: 'base' });

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');

    await sequelize.sync({ force: true });
    console.log('Tables created');

    // Create Bases
    const bases = await Base.bulkCreate([
      { name: 'Alpha Base', location: 'Northern Sector, Zone A', code: 'BASE-ALPHA' },
      { name: 'Bravo Base', location: 'Southern Sector, Zone B', code: 'BASE-BRAVO' },
      { name: 'Charlie Base', location: 'Eastern Sector, Zone C', code: 'BASE-CHARLIE' },
      { name: 'Delta Base', location: 'Western Sector, Zone D', code: 'BASE-DELTA' }
    ]);
    console.log('✅ Bases created');

    // Create Users
    const users = await User.bulkCreate([
      {
        username: 'admin',
        email: 'admin@military.gov',
        password: await bcrypt.hash('admin123', 12),
        fullName: 'Gen. Admin Commander',
        role: 'admin',
        assignedBaseId: null
      },
      {
        username: 'cmdr_alpha',
        email: 'cmdr.alpha@military.gov',
        password: await bcrypt.hash('commander123', 12),
        fullName: 'Col. Alpha Commander',
        role: 'base_commander',
        assignedBaseId: bases[0].id
      },
      {
        username: 'cmdr_bravo',
        email: 'cmdr.bravo@military.gov',
        password: await bcrypt.hash('commander123', 12),
        fullName: 'Col. Bravo Commander',
        role: 'base_commander',
        assignedBaseId: bases[1].id
      },
      {
        username: 'logistics1',
        email: 'logistics1@military.gov',
        password: await bcrypt.hash('logistics123', 12),
        fullName: 'Lt. Logistics Officer',
        role: 'logistics_officer',
        assignedBaseId: bases[0].id
      },
      {
        username: 'logistics2',
        email: 'logistics2@military.gov',
        password: await bcrypt.hash('logistics123', 12),
        fullName: 'Lt. Supply Officer',
        role: 'logistics_officer',
        assignedBaseId: bases[1].id
      }
    ]);
    console.log('✅ Users created');

    // Create Equipment
    const equipment = await Equipment.bulkCreate([
      // Alpha Base
      { name: 'M4 Carbine', type: 'weapon', description: 'Standard issue assault rifle', unit: 'units', baseId: bases[0].id, currentStock: 500, openingBalance: 500 },
      { name: 'Humvee', type: 'vehicle', description: 'High Mobility Multipurpose Wheeled Vehicle', unit: 'units', baseId: bases[0].id, currentStock: 25, openingBalance: 25 },
      { name: '5.56mm NATO', type: 'ammunition', description: '5.56mm NATO rounds', unit: 'rounds', baseId: bases[0].id, currentStock: 50000, openingBalance: 50000 },
      { name: 'Night Vision Goggles', type: 'equipment', description: 'AN/PVS-14 NVG', unit: 'units', baseId: bases[0].id, currentStock: 100, openingBalance: 100 },
      // Bravo Base
      { name: 'M4 Carbine', type: 'weapon', description: 'Standard issue assault rifle', unit: 'units', baseId: bases[1].id, currentStock: 350, openingBalance: 350 },
      { name: 'MRAP', type: 'vehicle', description: 'Mine-Resistant Ambush Protected vehicle', unit: 'units', baseId: bases[1].id, currentStock: 15, openingBalance: 15 },
      { name: '5.56mm NATO', type: 'ammunition', description: '5.56mm NATO rounds', unit: 'rounds', baseId: bases[1].id, currentStock: 35000, openingBalance: 35000 },
      { name: 'Body Armor', type: 'equipment', description: 'Interceptor Body Armor', unit: 'units', baseId: bases[1].id, currentStock: 200, openingBalance: 200 },
      // Charlie Base
      { name: 'M16 Rifle', type: 'weapon', description: 'M16A4 service rifle', unit: 'units', baseId: bases[2].id, currentStock: 400, openingBalance: 400 },
      { name: 'Bradley IFV', type: 'vehicle', description: 'Bradley Infantry Fighting Vehicle', unit: 'units', baseId: bases[2].id, currentStock: 10, openingBalance: 10 },
      { name: '7.62mm NATO', type: 'ammunition', description: '7.62mm NATO rounds', unit: 'rounds', baseId: bases[2].id, currentStock: 40000, openingBalance: 40000 },
      // Delta Base
      { name: 'M249 SAW', type: 'weapon', description: 'Squad Automatic Weapon', unit: 'units', baseId: bases[3].id, currentStock: 75, openingBalance: 75 },
      { name: 'Stryker', type: 'vehicle', description: 'Stryker Armored Vehicle', unit: 'units', baseId: bases[3].id, currentStock: 12, openingBalance: 12 },
      { name: '5.56mm NATO', type: 'ammunition', description: '5.56mm NATO rounds', unit: 'rounds', baseId: bases[3].id, currentStock: 30000, openingBalance: 30000 }
    ]);
    console.log('✅ Equipment created');

    // Create sample Purchases
    await Purchase.bulkCreate([
      { equipmentId: equipment[0].id, baseId: bases[0].id, quantity: 50, supplier: 'Defense Corp', unitCost: 1200, totalCost: 60000, purchaseDate: '2024-01-15', createdBy: users[0].id },
      { equipmentId: equipment[2].id, baseId: bases[0].id, quantity: 10000, supplier: 'Ammo Supply Inc', unitCost: 0.5, totalCost: 5000, purchaseDate: '2024-01-20', createdBy: users[3].id },
      { equipmentId: equipment[4].id, baseId: bases[1].id, quantity: 30, supplier: 'Defense Corp', unitCost: 1200, totalCost: 36000, purchaseDate: '2024-02-01', createdBy: users[4].id },
      { equipmentId: equipment[1].id, baseId: bases[0].id, quantity: 5, supplier: 'Vehicle Dynamics', unitCost: 150000, totalCost: 750000, purchaseDate: '2024-02-10', createdBy: users[0].id },
    ]);
    // Update stocks for purchases
    await equipment[0].increment('currentStock', { by: 50 });
    await equipment[2].increment('currentStock', { by: 10000 });
    await equipment[4].increment('currentStock', { by: 30 });
    await equipment[1].increment('currentStock', { by: 5 });
    console.log('✅ Purchases created');

    // Create sample Transfers
    await Transfer.bulkCreate([
      { equipmentId: equipment[0].id, fromBaseId: bases[0].id, toBaseId: bases[1].id, quantity: 20, status: 'completed', transferDate: '2024-02-15', completedDate: new Date('2024-02-16'), createdBy: users[0].id },
      { equipmentId: equipment[2].id, fromBaseId: bases[0].id, toBaseId: bases[2].id, quantity: 5000, status: 'completed', transferDate: '2024-02-20', completedDate: new Date('2024-02-21'), createdBy: users[3].id },
    ]);
    await equipment[0].decrement('currentStock', { by: 20 });
    await equipment[2].decrement('currentStock', { by: 5000 });
    console.log('✅ Transfers created');

    // Create sample Assignments
    await Assignment.bulkCreate([
      { equipmentId: equipment[0].id, baseId: bases[0].id, assignedTo: 'Sgt. John Smith', personnelRank: 'Sergeant', quantity: 1, assignmentDate: '2024-02-25', status: 'active', createdBy: users[1].id },
      { equipmentId: equipment[3].id, baseId: bases[0].id, assignedTo: 'Cpl. Jane Doe', personnelRank: 'Corporal', quantity: 2, assignmentDate: '2024-03-01', status: 'active', createdBy: users[1].id },
      { equipmentId: equipment[4].id, baseId: bases[1].id, assignedTo: 'Pvt. Mike Johnson', personnelRank: 'Private', quantity: 1, assignmentDate: '2024-03-05', status: 'active', createdBy: users[2].id },
    ]);
    await equipment[0].decrement('currentStock', { by: 1 });
    await equipment[3].decrement('currentStock', { by: 2 });
    await equipment[4].decrement('currentStock', { by: 1 });
    console.log('✅ Assignments created');

    // Create sample Expenditures
    await Expenditure.bulkCreate([
      { equipmentId: equipment[2].id, baseId: bases[0].id, quantity: 2000, reason: 'Training Exercise Alpha-7', expenditureDate: '2024-03-10', createdBy: users[1].id },
      { equipmentId: equipment[6].id, baseId: bases[1].id, quantity: 1500, reason: 'Range Practice', expenditureDate: '2024-03-12', createdBy: users[2].id },
    ]);
    await equipment[2].decrement('currentStock', { by: 2000 });
    await equipment[6].decrement('currentStock', { by: 1500 });
    console.log('✅ Expenditures created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin:              admin / admin123');
    console.log('Base Commander A:   cmdr_alpha / commander123');
    console.log('Base Commander B:   cmdr_bravo / commander123');
    console.log('Logistics Officer:  logistics1 / logistics123');
    console.log('Logistics Officer:  logistics2 / logistics123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();