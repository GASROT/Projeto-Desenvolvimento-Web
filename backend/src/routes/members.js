const express = require('express');
const {
  getMembers,
  getMemberDirectory,
  getMember,
  updateMember,
  toggleMemberStatus,
} = require('../controllers/memberController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// All authenticated users can view the member directory
router.get('/directory', getMemberDirectory);

// Admin only routes
router.get('/', authorize('admin'), getMembers);
router.get('/:id', authorize('admin'), getMember);
router.put('/:id', authorize('admin'), updateMember);
router.patch('/:id/toggle-status', authorize('admin'), toggleMemberStatus);

module.exports = router;
