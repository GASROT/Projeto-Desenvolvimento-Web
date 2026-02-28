const express = require('express');
const {
  getMemberships,
  getMembership,
  createMembership,
  updateMembership,
  deleteMembership,
  assignMembership,
} = require('../controllers/membershipController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public — anyone can view membership plans
router.get('/', getMemberships);
router.get('/:id', getMembership);

// Admin only
router.post('/', protect, authorize('admin'), createMembership);
router.put('/:id', protect, authorize('admin'), updateMembership);
router.delete('/:id', protect, authorize('admin'), deleteMembership);
router.patch('/assign', protect, authorize('admin'), assignMembership);

module.exports = router;
