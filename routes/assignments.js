const express = require('express');
const router = express.Router();
const { createAssignment, getAssignments, returnAssignment } = require('../controllers/assignmentController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.post('/', authenticate, authorize('admin', 'base_commander'), createAssignment);
router.get('/', authenticate, authorize('admin', 'base_commander'), getAssignments);
router.put('/:id/return', authenticate, authorize('admin', 'base_commander'), returnAssignment);

module.exports = router;