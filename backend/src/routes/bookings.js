const express = require('express');
const {
  getBookings,
  getBooking,
  createBooking,
  cancelBooking,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getBookings);
router.get('/:id', getBooking);
router.post('/', createBooking);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/status', authorize('admin'), updateBookingStatus);

module.exports = router;
