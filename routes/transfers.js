const express = require('express');
const router = express.Router();
const { createTransfer, getTransfers } = require('../controllers/transferController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.post('/', authenticate, authorize('admin', 'logistics_officer'), createTransfer);
router.get('/', authenticate, authorize('admin', 'logistics_officer', 'base_commander'), getTransfers);

module.exports = router;