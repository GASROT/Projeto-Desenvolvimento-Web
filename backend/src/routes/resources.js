import express from 'express';
import {
  getResources,
  getResource,
  createResource,
  updateResource,
  deleteResource,
} from '../controllers/resourceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public — anyone can view resources
router.get('/', getResources);
router.get('/:id', getResource);

// Admin only
router.post('/', protect, authorize('admin'), createResource);
router.put('/:id', protect, authorize('admin'), updateResource);
router.delete('/:id', protect, authorize('admin'), deleteResource);

export default router;
