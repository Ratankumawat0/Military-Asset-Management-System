const Base = require('../models/Base');
const Equipment = require('../models/Equipment');

const getBases = async (req, res) => {
  try {
    const bases = await Base.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
    res.json(bases);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bases.' });
  }
};

const getBaseEquipment = async (req, res) => {
  try {
    const { baseId } = req.params;
    const equipment = await Equipment.findAll({ 
      where: { baseId },
      include: [{ model: Base, as: 'base' }],
      order: [['name', 'ASC']]
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch equipment.' });
  }
};

const getAllEquipment = async (req, res) => {
  try {
    const where = {};
    if (req.user.role !== 'admin') {
      where.baseId = req.user.assignedBaseId;
    }
    const equipment = await Equipment.findAll({ 
      where,
      include: [{ model: Base, as: 'base' }],
      order: [['name', 'ASC']]
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch equipment.' });
  }
};

module.exports = { getBases, getBaseEquipment, getAllEquipment };