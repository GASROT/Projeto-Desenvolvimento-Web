import express from 'express';
import {
  getMemberships,
  getMembership,
  createMembership,
  updateMembership,
  deleteMembership,
  assignMembership,
} from '../controllers/membershipController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public — anyone can view membership plans
router.get('/', getMemberships);
router.get('/:id', getMembership);

// Admin only
router.post('/', protect, authorize('admin'), createMembership);
router.put('/:id', protect, authorize('admin'), updateMembership);
router.delete('/:id', protect, authorize('admin'), deleteMembership);
router.patch('/assign', protect, authorize('admin'), assignMembership);

export default router;
