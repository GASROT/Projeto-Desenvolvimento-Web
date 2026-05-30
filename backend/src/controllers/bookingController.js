import prisma from '../config/prisma.js';

/**
 * Check if the given resource has a conflicting booking in the requested time window.
 */
const hasConflict = async (resourceId, startTime, endTime, excludeId = null) => {
  const bookings = await prisma.booking.findMany({
    where: {
      resourceId,
      status: { in: ['pending', 'confirmed'] },
      OR: [
        { startTime: { lt: endTime }, endTime: { gt: startTime } }
      ],
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  return bookings.length > 0;
};

// @desc    Create a booking
// @route   POST /api/bookings
// @access  Private/Member
export const createBooking = async (req, res, next) => {
  try {
    const { resourceId, startTime, endTime, notes, services, memberId: bodyMemberId } = req.body;

    // Validar campos obrigatórios
    if (!resourceId || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'resourceId, startTime, and endTime are required.' });
    }

    let memberId = req.user?.id;
    if (req.user?.role === 'admin' && bodyMemberId) {
      memberId = bodyMemberId;
    } else if (!memberId && bodyMemberId) {
      memberId = bodyMemberId;
    }
    if (!memberId) {
      return res.status(400).json({ success: false, message: 'Selecione um usuário ou faça login.' });
    }

    const member = await prisma.user.findUnique({ where: { id: memberId } });
    if (!member || !member.isActive) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
    }

    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource || !resource.isActive) {
      return res.status(404).json({ success: false, message: 'Recurso não encontrado.' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (end <= start) {
      return res.status(400).json({ success: false, message: 'O horário de fim deve ser depois do início.' });
    }

    const conflict = await hasConflict(resourceId, start, end);
    if (conflict) {
      return res.status(409).json({ success: false, message: 'Resource already booked for that time slot.' });
    }

    // Calculate price
    const hours = (end - start) / 3600000;
    const basePrice = hours * resource.hourlyRate;
    const servicesTotal = (services || []).reduce((sum, s) => sum + s.price * (s.quantity || 1), 0);

    const booking = await prisma.booking.create({
      data: {
        memberId,
        resourceId,
        startTime: start,
        endTime: end,
        notes,
        totalPrice: basePrice + servicesTotal,
        services: {
          create: (services || []).map(s => ({
            name: s.name,
            price: s.price,
            quantity: s.quantity || 1
          }))
        }
      },
      include: {
        member: { select: { name: true, email: true } },
        resource: { select: { name: true, type: true } }
      }
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin sees all; members see their own)
// @route   GET /api/bookings
// @access  Private
export const getBookings = async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { memberId: req.user.id };
    if (req.query.status) where.status = req.query.status;
    if (req.query.resource) where.resourceId = req.query.resource;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        member: { select: { name: true, email: true } },
        resource: { select: { name: true, type: true, locationLabel: true } }
      },
      orderBy: { startTime: 'desc' }
    });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: {
        member: { select: { name: true, email: true } },
        resource: { select: { name: true, type: true, locationLabel: true, hourlyRate: true } }
      }
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Members can only access their own bookings
    if (req.user.role !== 'admin' && booking.memberId !== req.user.id) {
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
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (req.user.role !== 'admin' && booking.memberId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (['cancelled', 'completed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: `Booking is already ${booking.status}.` });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: 'cancelled' }
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (admin only)
// @route   PATCH /api/bookings/:id/status
// @access  Private/Admin
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};
