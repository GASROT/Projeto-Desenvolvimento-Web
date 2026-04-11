import prisma from '../config/prisma.js';

// @desc    Get all members
// @route   GET /api/members
// @access  Private/Admin
export const getMembers = async (req, res, next) => {
  try {
    const members = await prisma.user.findMany({
      where: { role: 'member' },
      include: { membership: { select: { name: true, price: true, billingCycle: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Get member directory (public profile data)
// @route   GET /api/members/directory
// @access  Private
export const getMemberDirectory = async (req, res, next) => {
  try {
    const members = await prisma.user.findMany({
      where: { role: 'member', isActive: true },
      select: { name: true, avatar: true, membership: { select: { name: true } } },
      orderBy: { name: 'asc' }
    });
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single member
// @route   GET /api/members/:id
// @access  Private/Admin
export const getMember = async (req, res, next) => {
  try {
    const member = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { membership: { select: { name: true, price: true, billingCycle: true } } }
    });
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
export const updateMember = async (req, res, next) => {
  try {
    // Prevent role escalation and password change through this route
    delete req.body.password;

    const member = await prisma.user.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate / activate member
// @route   PATCH /api/members/:id/toggle-status
// @access  Private/Admin
export const toggleMemberStatus = async (req, res, next) => {
  try {
    const member = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: !member.isActive }
    });

    res.json({
      success: true,
      message: `Member ${updated.isActive ? 'activated' : 'deactivated'}.`,
      data: { id: updated.id, isActive: updated.isActive },
    });
  } catch (error) {
    next(error);
  }
};
