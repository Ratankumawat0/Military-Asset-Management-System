const express = require('express');
const router = express.Router();
const { createExpenditure, getExpenditures } = require('../controllers/expenditureController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.post('/', authenticate, authorize('admin', 'base_commander'), createExpenditure);
router.get('/', authenticate, authorize('admin', 'base_commander'), getExpenditures);

module.exports = router;