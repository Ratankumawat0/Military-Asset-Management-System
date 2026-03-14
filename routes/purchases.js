const express = require('express');
const router = express.Router();
const { createPurchase, getPurchases } = require('../controllers/purchaseController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.post('/', authenticate, authorize('admin', 'logistics_officer'), createPurchase);
router.get('/', authenticate, authorize('admin', 'logistics_officer', 'base_commander'), getPurchases);

module.exports = router;