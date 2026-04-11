import express from 'express';
import {
  getMembers,
  getMemberDirectory,
  getMember,
  updateMember,
  toggleMemberStatus,
} from '../controllers/memberController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// All authenticated users can view the member directory
router.get('/directory', getMemberDirectory);

// Admin only routes
router.get('/', authorize('admin'), getMembers);
router.get('/:id', authorize('admin'), getMember);
router.put('/:id', authorize('admin'), updateMember);
router.patch('/:id/toggle-status', authorize('admin'), toggleMemberStatus);

export default router;
