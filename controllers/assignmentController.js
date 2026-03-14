const Assignment = require('../models/Assignment');
const Equipment = require('../models/Equipment');
const Base = require('../models/Base');
const { Op } = require('sequelize');

const createAssignment = async (req, res) => {
  try {
    const { equipmentId, baseId, assignedTo, personnelRank, quantity, assignmentDate, notes } = req.body;

    if (!equipmentId || !baseId || !assignedTo || !quantity) {
      return res.status(400).json({ error: 'equipmentId, baseId, assignedTo and quantity are required.' });
    }

    // Base commander can only assign to their base
    if (req.user.role === 'base_commander' && req.user.assignedBaseId !== baseId) {
      return res.status(403).json({ error: 'You can only assign assets for your own base.' });
    }

    const equipment = await Equipment.findOne({ where: { id: equipmentId, baseId } });
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found at specified base.' });
    }

    if (equipment.currentStock < quantity) {
      return res.status(400).json({ 
        error: 'Insufficient stock for assignment.',
        available: equipment.currentStock,
        requested: quantity
      });
    }

    const assignment = await Assignment.create({
      equipmentId,
      baseId,
      assignedTo,
      personnelRank,
      quantity,
      assignmentDate: assignmentDate || new Date(),
      notes,
      createdBy: req.user.id
    });

    // Reduce available stock
    await equipment.decrement('currentStock', { by: quantity });

    const result = await Assignment.findByPk(assignment.id, {
      include: [
        { model: Equipment, as: 'equipment' },
        { model: Base, as: 'base' }
      ]
    });

    res.status(201).json({ message: 'Assignment created successfully.', assignment: result });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ error: 'Failed to create assignment.' });
  }
};

const getAssignments = async (req, res) => {
  try {
    const { baseId, equipmentType, status, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    const where = {};

    if (req.user.role !== 'admin') {
      where.baseId = req.user.assignedBaseId;
    } else if (baseId) {
      where.baseId = parseInt(baseId);
    }

    if (status) where.status = status;

    if (startDate && endDate) {
      where.assignmentDate = { [Op.between]: [startDate, endDate] };
    }

    const equipmentWhere = {};
    if (equipmentType) equipmentWhere.type = equipmentType;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Assignment.findAndCountAll({
      where,
      include: [
        { model: Equipment, as: 'equipment', where: equipmentWhere },
        { model: Base, as: 'base' }
      ],
      order: [['assignmentDate', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      assignments: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit))
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ error: 'Failed to fetch assignments.' });
  }
};

const returnAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id);

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found.' });
    }

    if (assignment.status !== 'active') {
      return res.status(400).json({ error: 'Assignment is not active.' });
    }

    assignment.status = 'returned';
    assignment.returnDate = new Date();
    await assignment.save();

    // Restore stock
    const equipment = await Equipment.findByPk(assignment.equipmentId);
    await equipment.increment('currentStock', { by: assignment.quantity });

    res.json({ message: 'Assignment returned successfully.', assignment });
  } catch (error) {
    console.error('Return assignment error:', error);
    res.status(500).json({ error: 'Failed to return assignment.' });
  }
};

module.exports = { createAssignment, getAssignments, returnAssignment };