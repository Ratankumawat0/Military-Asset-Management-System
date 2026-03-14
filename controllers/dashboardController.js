const { sequelize, Sequelize } = require('../config/db');
const Equipment = require('../models/Equipment');
const Purchase = require('../models/Purchase');
const Transfer = require('../models/Transfer');
const Assignment = require('../models/Assignment');
const Expenditure = require('../models/Expenditure');
const Base = require('../models/Base');
const { Op } = Sequelize;

const getDashboard = async (req, res) => {
  try {
    const { baseId, equipmentType, startDate, endDate } = req.query;
    
    // Determine base filter
    let baseFilter = {};
    if (req.user.role !== 'admin') {
      baseFilter.baseId = req.user.assignedBaseId;
    } else if (baseId) {
      baseFilter.baseId = parseInt(baseId);
    }

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      dateFilter = { [Op.gte]: startDate };
    } else if (endDate) {
      dateFilter = { [Op.lte]: endDate };
    }

    // Equipment type filter
    let equipmentFilter = {};
    if (equipmentType) {
      equipmentFilter.type = equipmentType;
    }

    // Get equipment with base filter
    const equipmentWhere = { ...baseFilter };
    const equipmentIds = await Equipment.findAll({
      where: { ...equipmentWhere, ...equipmentFilter },
      attributes: ['id']
    }).then(eq => eq.map(e => e.id));

    // Opening Balance
    const openingBalance = await Equipment.sum('openingBalance', {
      where: { id: { [Op.in]: equipmentIds } }
    }) || 0;

    // Purchases
    const purchaseWhere = { equipmentId: { [Op.in]: equipmentIds } };
    if (Object.keys(dateFilter).length) purchaseWhere.purchaseDate = dateFilter;
    
    const totalPurchases = await Purchase.sum('quantity', { where: purchaseWhere }) || 0;

    // Transfers In
    const transferInWhere = { status: 'completed' };
    if (baseFilter.baseId) transferInWhere.toBaseId = baseFilter.baseId;
    if (Object.keys(dateFilter).length) transferInWhere.transferDate = dateFilter;
    
    const totalTransferIn = await Transfer.sum('quantity', { where: transferInWhere }) || 0;

    // Transfers Out
    const transferOutWhere = { status: 'completed' };
    if (baseFilter.baseId) transferOutWhere.fromBaseId = baseFilter.baseId;
    if (Object.keys(dateFilter).length) transferOutWhere.transferDate = dateFilter;
    
    const totalTransferOut = await Transfer.sum('quantity', { where: transferOutWhere }) || 0;

    // Assigned
    const assignmentWhere = { equipmentId: { [Op.in]: equipmentIds }, status: 'active' };
    if (Object.keys(dateFilter).length) assignmentWhere.assignmentDate = dateFilter;
    
    const totalAssigned = await Assignment.sum('quantity', { where: assignmentWhere }) || 0;

    // Expended
    const expenditureWhere = { equipmentId: { [Op.in]: equipmentIds } };
    if (Object.keys(dateFilter).length) expenditureWhere.expenditureDate = dateFilter;
    
    const totalExpended = await Expenditure.sum('quantity', { where: expenditureWhere }) || 0;

    // Net Movement
    const netMovement = totalPurchases + totalTransferIn - totalTransferOut;

    // Closing Balance
    const closingBalance = openingBalance + netMovement - totalExpended;

    // Current Stock
    const currentStock = await Equipment.sum('currentStock', {
      where: { id: { [Op.in]: equipmentIds } }
    }) || 0;

    res.json({
      openingBalance,
      closingBalance,
      currentStock,
      netMovement,
      purchases: totalPurchases,
      transferIn: totalTransferIn,
      transferOut: totalTransferOut,
      assigned: totalAssigned,
      expended: totalExpended
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data.' });
  }
};

const getNetMovementDetails = async (req, res) => {
  try {
    const { baseId, equipmentType, startDate, endDate } = req.query;

    let baseFilter = {};
    if (req.user.role !== 'admin') {
      baseFilter = req.user.assignedBaseId;
    } else if (baseId) {
      baseFilter = parseInt(baseId);
    }

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = { [Op.between]: [startDate, endDate] };
    }

    // Purchases detail
    const purchaseWhere = {};
    if (baseFilter) purchaseWhere.baseId = baseFilter;
    if (Object.keys(dateFilter).length) purchaseWhere.purchaseDate = dateFilter;

    const purchases = await Purchase.findAll({
      where: purchaseWhere,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentType ? { type: equipmentType } : {} },
        { model: Base, as: 'base' }
      ],
      order: [['purchaseDate', 'DESC']],
      limit: 20
    });

    // Transfers In
    const transferInWhere = { status: 'completed' };
    if (baseFilter) transferInWhere.toBaseId = baseFilter;
    if (Object.keys(dateFilter).length) transferInWhere.transferDate = dateFilter;

    const transfersIn = await Transfer.findAll({
      where: transferInWhere,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentType ? { type: equipmentType } : {} },
        { model: Base, as: 'fromBase' },
        { model: Base, as: 'toBase' }
      ],
      order: [['transferDate', 'DESC']],
      limit: 20
    });

    // Transfers Out
    const transferOutWhere = { status: 'completed' };
    if (baseFilter) transferOutWhere.fromBaseId = baseFilter;
    if (Object.keys(dateFilter).length) transferOutWhere.transferDate = dateFilter;

    const transfersOut = await Transfer.findAll({
      where: transferOutWhere,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentType ? { type: equipmentType } : {} },
        { model: Base, as: 'fromBase' },
        { model: Base, as: 'toBase' }
      ],
      order: [['transferDate', 'DESC']],
      limit: 20
    });

    res.json({ purchases, transfersIn, transfersOut });
  } catch (error) {
    console.error('Net movement detail error:', error);
    res.status(500).json({ error: 'Failed to fetch net movement details.' });
  }
};

module.exports = { getDashboard, getNetMovementDetails };