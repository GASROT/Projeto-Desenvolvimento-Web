import express from 'express';
import {
  getBookings,
  getBooking,
  createBooking,
  cancelBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getBookings);
router.get('/:id', getBooking);
router.post('/', createBooking);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/status', authorize('admin'), updateBookingStatus);

export default router;
