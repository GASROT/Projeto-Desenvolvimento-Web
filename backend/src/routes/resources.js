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

router.post('/', createResource);
router.delete('/:id', deleteResource);

// Admin only
router.put('/:id', protect, authorize('admin'), updateResource);

export default router;
