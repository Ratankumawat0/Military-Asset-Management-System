const Transfer = require('../models/Transfer');
const Equipment = require('../models/Equipment');
const Base = require('../models/Base');
const User = require('../models/User');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');

const createTransfer = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const { equipmentId, fromBaseId, toBaseId, quantity, transferDate, notes } = req.body;

    if (!equipmentId || !fromBaseId || !toBaseId || !quantity) {
      return res.status(400).json({ error: 'equipmentId, fromBaseId, toBaseId and quantity are required.' });
    }

    if (fromBaseId === toBaseId) {
      return res.status(400).json({ error: 'Source and destination base cannot be the same.' });
    }

    // Check source equipment
    const sourceEquipment = await Equipment.findOne({ 
      where: { id: equipmentId, baseId: fromBaseId },
      transaction: t 
    });

    if (!sourceEquipment) {
      await t.rollback();
      return res.status(404).json({ error: 'Equipment not found at source base.' });
    }

    if (sourceEquipment.currentStock < quantity) {
      await t.rollback();
      return res.status(400).json({ 
        error: 'Insufficient stock.',
        available: sourceEquipment.currentStock,
        requested: quantity
      });
    }

    // Find or create destination equipment
    let destEquipment = await Equipment.findOne({
      where: { name: sourceEquipment.name, type: sourceEquipment.type, baseId: toBaseId },
      transaction: t
    });

    if (!destEquipment) {
      destEquipment = await Equipment.create({
        name: sourceEquipment.name,
        type: sourceEquipment.type,
        description: sourceEquipment.description,
        unit: sourceEquipment.unit,
        baseId: toBaseId,
        currentStock: 0,
        openingBalance: 0
      }, { transaction: t });
    }

    // Create transfer record
    const transfer = await Transfer.create({
      equipmentId,
      fromBaseId,
      toBaseId,
      quantity,
      status: 'completed',
      transferDate: transferDate || new Date(),
      completedDate: new Date(),
      notes,
      createdBy: req.user.id
    }, { transaction: t });

    // Update stocks
    await sourceEquipment.decrement('currentStock', { by: quantity, transaction: t });
    await destEquipment.increment('currentStock', { by: quantity, transaction: t });

    await t.commit();

    const result = await Transfer.findByPk(transfer.id, {
      include: [
        { model: Equipment, as: 'equipment' },
        { model: Base, as: 'fromBase' },
        { model: Base, as: 'toBase' }
      ]
    });

    res.status(201).json({ message: 'Transfer completed successfully.', transfer: result });
  } catch (error) {
    await t.rollback();
    console.error('Create transfer error:', error);
    res.status(500).json({ error: 'Failed to create transfer.' });
  }
};

const getTransfers = async (req, res) => {
  try {
    const { baseId, equipmentType, startDate, endDate, status, page = 1, limit = 20 } = req.query;
    
    const where = {};

    // Base filter for non-admin users
    if (req.user.role !== 'admin') {
      where[Op.or] = [
        { fromBaseId: req.user.assignedBaseId },
        { toBaseId: req.user.assignedBaseId }
      ];
    } else if (baseId) {
      where[Op.or] = [
        { fromBaseId: parseInt(baseId) },
        { toBaseId: parseInt(baseId) }
      ];
    }

    if (status) where.status = status;

    if (startDate && endDate) {
      where.transferDate = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      where.transferDate = { [Op.gte]: startDate };
    } else if (endDate) {
      where.transferDate = { [Op.lte]: endDate };
    }

    const equipmentWhere = {};
    if (equipmentType) equipmentWhere.type = equipmentType;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Transfer.findAndCountAll({
      where,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentWhere },
        { model: Base, as: 'fromBase' },
        { model: Base, as: 'toBase' },
        { model: User, as: 'creator', attributes: ['fullName', 'username'] }
      ],
      order: [['transferDate', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      transfers: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit))
    });
  } catch (error) {
    console.error('Get transfers error:', error);
    res.status(500).json({ error: 'Failed to fetch transfers.' });
  }
};

module.exports = { createTransfer, getTransfers };