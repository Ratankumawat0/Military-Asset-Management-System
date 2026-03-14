const Purchase = require('../models/Purchase');
const Equipment = require('../models/Equipment');
const Base = require('../models/Base');
const { Op } = require('sequelize');

const createPurchase = async (req, res) => {
  try {
    const { equipmentId, baseId, quantity, supplier, unitCost, purchaseDate, notes } = req.body;

    if (!equipmentId || !baseId || !quantity) {
      return res.status(400).json({ error: 'equipmentId, baseId and quantity are required.' });
    }

    // Verify equipment exists at the base
    const equipment = await Equipment.findOne({ where: { id: equipmentId, baseId } });
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found at specified base.' });
    }

    const totalCost = unitCost ? unitCost * quantity : null;

    const purchase = await Purchase.create({
      equipmentId,
      baseId,
      quantity,
      supplier,
      unitCost,
      totalCost,
      purchaseDate: purchaseDate || new Date(),
      notes,
      createdBy: req.user.id
    });

    // Update current stock
    await equipment.increment('currentStock', { by: quantity });

    const result = await Purchase.findByPk(purchase.id, {
      include: [
        { model: Equipment, as: 'equipment' },
        { model: Base, as: 'base' }
      ]
    });

    res.status(201).json({ message: 'Purchase recorded successfully.', purchase: result });
  } catch (error) {
    console.error('Create purchase error:', error);
    res.status(500).json({ error: 'Failed to create purchase.' });
  }
};

const getPurchases = async (req, res) => {
  try {
    const { baseId, equipmentType, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    const where = {};
    
    // Base filter
    if (req.user.role !== 'admin') {
      where.baseId = req.user.assignedBaseId;
    } else if (baseId) {
      where.baseId = parseInt(baseId);
    }

    // Date filter
    if (startDate && endDate) {
      where.purchaseDate = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      where.purchaseDate = { [Op.gte]: startDate };
    } else if (endDate) {
      where.purchaseDate = { [Op.lte]: endDate };
    }

    const equipmentWhere = {};
    if (equipmentType) equipmentWhere.type = equipmentType;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Purchase.findAndCountAll({
      where,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentWhere },
        { model: Base, as: 'base' }
      ],
      order: [['purchaseDate', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      purchases: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit))
    });
  } catch (error) {
    console.error('Get purchases error:', error);
    res.status(500).json({ error: 'Failed to fetch purchases.' });
  }
};

module.exports = { createPurchase, getPurchases };