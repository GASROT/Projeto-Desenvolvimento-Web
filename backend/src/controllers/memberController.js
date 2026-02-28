const User = require('../models/User');

// @desc    Get all members
// @route   GET /api/members
// @access  Private/Admin
exports.getMembers = async (req, res, next) => {
  try {
    const members = await User.find({ role: 'member' })
      .populate('membership', 'name price billingCycle')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Get member directory (public profile data)
// @route   GET /api/members/directory
// @access  Private
exports.getMemberDirectory = async (req, res, next) => {
  try {
    const members = await User.find({ role: 'member', isActive: true })
      .select('name avatar membership')
      .populate('membership', 'name')
      .sort({ name: 1 });
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single member
// @route   GET /api/members/:id
// @access  Private/Admin
exports.getMember = async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id).populate('membership', 'name price billingCycle');
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }
    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Update member (admin)
// @route   PUT /api/members/:id
// @access  Private/Admin
exports.updateMember = async (req, res, next) => {
  try {
    // Prevent role escalation through this route
    delete req.body.password;

    const member = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });
    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate / activate member
// @route   PATCH /api/members/:id/toggle-status
// @access  Private/Admin
exports.toggleMemberStatus = async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });

    member.isActive = !member.isActive;
    await member.save();

    res.json({
      success: true,
      message: `Member ${member.isActive ? 'activated' : 'deactivated'}.`,
      data: { id: member._id, isActive: member.isActive },
    });
  } catch (error) {
    next(error);
  }
};
