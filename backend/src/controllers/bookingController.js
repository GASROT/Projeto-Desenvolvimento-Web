const Booking = require('../models/Booking');
const Resource = require('../models/Resource');

/**
 * Check if the given resource has a conflicting booking in the requested time window.
 */
const hasConflict = async (resourceId, startTime, endTime, excludeId = null) => {
  const query = {
    resource: resourceId,
    status: { $in: ['pending', 'confirmed'] },
    $or: [{ startTime: { $lt: endTime }, endTime: { $gt: startTime } }],
  };
  if (excludeId) query._id = { $ne: excludeId };
  return await Booking.exists(query);
};

// @desc    Create a booking
// @route   POST /api/bookings
// @access  Private/Member
exports.createBooking = async (req, res, next) => {
  try {
    const { resource: resourceId, startTime, endTime, notes, services } = req.body;

    const resource = await Resource.findById(resourceId);
    if (!resource || !resource.isActive) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    const conflict = await hasConflict(resourceId, new Date(startTime), new Date(endTime));
    if (conflict) {
      return res.status(409).json({ success: false, message: 'Resource already booked for that time slot.' });
    }

    // Calculate price
    const hours = (new Date(endTime) - new Date(startTime)) / 3600000;
    const basePrice = hours * resource.hourlyRate;
    const servicesTotal = (services || []).reduce((sum, s) => sum + s.price * (s.quantity || 1), 0);

    const booking = await Booking.create({
      member: req.user._id,
      resource: resourceId,
      startTime,
      endTime,
      notes,
      services,
      totalPrice: basePrice + servicesTotal,
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin sees all; members see their own)
// @route   GET /api/bookings
// @access  Private
exports.getBookings = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { member: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.resource) filter.resource = req.query.resource;

    const bookings = await Booking.find(filter)
      .populate('member', 'name email')
      .populate('resource', 'name type locationLabel')
      .sort({ startTime: -1 });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('member', 'name email')
      .populate('resource', 'name type locationLabel hourlyRate');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Members can only access their own bookings
    if (req.user.role !== 'admin' && booking.member._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a booking
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (req.user.role !== 'admin' && booking.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (['cancelled', 'completed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: `Booking is already ${booking.status}.` });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (admin only)
// @route   PATCH /api/bookings/:id/status
// @access  Private/Admin
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};
