const express = require('express');
const router = express.Router();
const { getDashboard, getNetMovementDetails } = require('../controllers/dashboardController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.get('/', authenticate, getDashboard);
router.get('/net-movement', authenticate, getNetMovementDetails);

module.exports = router;