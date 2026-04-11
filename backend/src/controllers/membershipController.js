import prisma from '../config/prisma.js';

// @desc    Get all membership tiers
// @route   GET /api/memberships
// @access  Public
export const getMemberships = async (req, res, next) => {
  try {
    const memberships = await prisma.membership.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' }
    });
    res.json({ success: true, count: memberships.length, data: memberships });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single membership tier
// @route   GET /api/memberships/:id
// @access  Public
export const getMembership = async (req, res, next) => {
  try {
    const membership = await prisma.membership.findUnique({ where: { id: req.params.id } });
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });
    res.json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Create membership tier
// @route   POST /api/memberships
// @access  Private/Admin
export const createMembership = async (req, res, next) => {
  try {
    const { name, description, price, billingCycle, resourceType, bookingHoursPerMonth, meetingRoomCredits, amenities } = req.body;

    // Validar campos obrigatórios
    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Name and price are required.' });
    }

    const membership = await prisma.membership.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        billingCycle: billingCycle || 'monthly',
        resourceType: resourceType || 'hot_desk',
        bookingHoursPerMonth: bookingHoursPerMonth || 0,
        meetingRoomCredits: meetingRoomCredits || 0,
        amenities: amenities || [],
        isActive: true
      }
    });
    res.status(201).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Update membership tier
// @route   PUT /api/memberships/:id
// @access  Private/Admin
export const updateMembership = async (req, res, next) => {
  try {
    const membership = await prisma.membership.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete (deactivate) membership tier
// @route   DELETE /api/memberships/:id
// @access  Private/Admin
export const deleteMembership = async (req, res, next) => {
  try {
    const membership = await prisma.membership.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });
    res.json({ success: true, message: 'Membership deactivated.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a membership to a member
// @route   PATCH /api/memberships/assign
// @access  Private/Admin
export const assignMembership = async (req, res, next) => {
  try {
    const { userId, membershipId, startDate } = req.body;
    const membership = await prisma.membership.findUnique({ where: { id: membershipId } });
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });

    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    if (membership.billingCycle === 'yearly') end.setFullYear(end.getFullYear() + 1);
    else end.setMonth(end.getMonth() + 1);

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        membershipId,
        membershipStartDate: start,
        membershipEndDate: end
      },
      include: { membership: { select: { name: true, price: true, billingCycle: true } } }
    });

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
