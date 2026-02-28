const Membership = require('../models/Membership');
const User = require('../models/User');

// @desc    Get all membership tiers
// @route   GET /api/memberships
// @access  Public
exports.getMemberships = async (req, res, next) => {
  try {
    const memberships = await Membership.find({ isActive: true }).sort({ price: 1 });
    res.json({ success: true, count: memberships.length, data: memberships });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single membership tier
// @route   GET /api/memberships/:id
// @access  Public
exports.getMembership = async (req, res, next) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });
    res.json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Create membership tier
// @route   POST /api/memberships
// @access  Private/Admin
exports.createMembership = async (req, res, next) => {
  try {
    const membership = await Membership.create(req.body);
    res.status(201).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Update membership tier
// @route   PUT /api/memberships/:id
// @access  Private/Admin
exports.updateMembership = async (req, res, next) => {
  try {
    const membership = await Membership.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });
    res.json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete (deactivate) membership tier
// @route   DELETE /api/memberships/:id
// @access  Private/Admin
exports.deleteMembership = async (req, res, next) => {
  try {
    const membership = await Membership.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });
    res.json({ success: true, message: 'Membership deactivated.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a membership to a member
// @route   PATCH /api/memberships/assign
// @access  Private/Admin
exports.assignMembership = async (req, res, next) => {
  try {
    const { userId, membershipId, startDate } = req.body;
    const membership = await Membership.findById(membershipId);
    if (!membership) return res.status(404).json({ success: false, message: 'Membership not found.' });

    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    if (membership.billingCycle === 'yearly') end.setFullYear(end.getFullYear() + 1);
    else end.setMonth(end.getMonth() + 1);

    const user = await User.findByIdAndUpdate(
      userId,
      { membership: membershipId, membershipStartDate: start, membershipEndDate: end },
      { new: true }
    ).populate('membership', 'name price billingCycle');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
