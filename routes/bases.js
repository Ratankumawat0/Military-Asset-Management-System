const express = require('express');
const router = express.Router();
const { getBases, getBaseEquipment, getAllEquipment } = require('../controllers/baseController');
const authenticate = require('../middleware/auth');

router.get('/', authenticate, getBases);
router.get('/equipment', authenticate, getAllEquipment);
router.get('/:baseId/equipment', authenticate, getBaseEquipment);

module.exports = router;