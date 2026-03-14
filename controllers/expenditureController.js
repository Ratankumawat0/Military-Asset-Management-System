const Expenditure = require('../models/Expenditure');
const Equipment = require('../models/Equipment');
const Base = require('../models/Base');
const { Op } = require('sequelize');

const createExpenditure = async (req, res) => {
  try {
    const { equipmentId, baseId, quantity, reason, expenditureDate, notes } = req.body;

    if (!equipmentId || !baseId || !quantity || !reason) {
      return res.status(400).json({ error: 'equipmentId, baseId, quantity and reason are required.' });
    }

    if (req.user.role === 'base_commander' && req.user.assignedBaseId !== baseId) {
      return res.status(403).json({ error: 'You can only log expenditures for your own base.' });
    }

    const equipment = await Equipment.findOne({ where: { id: equipmentId, baseId } });
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found at specified base.' });
    }

    if (equipment.currentStock < quantity) {
      return res.status(400).json({ 
        error: 'Insufficient stock.',
        available: equipment.currentStock,
        requested: quantity
      });
    }

    const expenditure = await Expenditure.create({
      equipmentId,
      baseId,
      quantity,
      reason,
      expenditureDate: expenditureDate || new Date(),
      notes,
      createdBy: req.user.id
    });

    await equipment.decrement('currentStock', { by: quantity });

    const result = await Expenditure.findByPk(expenditure.id, {
      include: [
        { model: Equipment, as: 'equipment' },
        { model: Base, as: 'base' }
      ]
    });

    res.status(201).json({ message: 'Expenditure recorded successfully.', expenditure: result });
  } catch (error) {
    console.error('Create expenditure error:', error);
    res.status(500).json({ error: 'Failed to create expenditure.' });
  }
};

const getExpenditures = async (req, res) => {
  try {
    const { baseId, equipmentType, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    const where = {};

    if (req.user.role !== 'admin') {
      where.baseId = req.user.assignedBaseId;
    } else if (baseId) {
      where.baseId = parseInt(baseId);
    }

    if (startDate && endDate) {
      where.expenditureDate = { [Op.between]: [startDate, endDate] };
    }

    const equipmentWhere = {};
    if (equipmentType) equipmentWhere.type = equipmentType;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Expenditure.findAndCountAll({
      where,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentWhere },
        { model: Base, as: 'base' }
      ],
      order: [['expenditureDate', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      expenditures: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit))
    });
  } catch (error) {
    console.error('Get expenditures error:', error);
    res.status(500).json({ error: 'Failed to fetch expenditures.' });
  }
};

module.exports = { createExpenditure, getExpenditures };