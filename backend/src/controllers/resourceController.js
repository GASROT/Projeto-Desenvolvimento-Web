import prisma from '../config/prisma.js';

// @desc    Get all resources (with optional filters)
// @route   GET /api/resources
// @access  Private
export const getResources = async (req, res, next) => {
  try {
    const where = { isActive: true };
    if (req.query.type) where.type = req.query.type;
    if (req.query.status) where.status = req.query.status;

    const resources = await prisma.resource.findMany({
      where,
      orderBy: [{ type: 'asc' }, { name: 'asc' }]
    });
    res.json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
export const getResource = async (req, res, next) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: req.params.id } });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Create resource
// @route   POST /api/resources
// @access  Private/Admin
export const createResource = async (req, res, next) => {
  try {
    const { name, type, description, capacity, floor, locationLabel, hourlyRate, dailyRate, amenities } = req.body;

    // Validar campos obrigatórios
    if (!name || !type) {
      return res.status(400).json({ success: false, message: 'Name and type are required.' });
    }

    const resource = await prisma.resource.create({
      data: {
        name,
        type,
        description: description || null,
        capacity: capacity || 1,
        floor: floor || null,
        locationLabel: locationLabel || null,
        hourlyRate: hourlyRate || 0,
        dailyRate: dailyRate || 0,
        amenities: amenities || [],
        status: 'available',
        isActive: true
      }
    });
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private/Admin
export const updateResource = async (req, res, next) => {
  try {
    const resource = await prisma.resource.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete (deactivate) resource
// @route   DELETE /api/resources/:id
// @access  Private/Admin
export const deleteResource = async (req, res, next) => {
  try {
    const resource = await prisma.resource.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });
    res.json({ success: true, message: 'Resource deactivated.' });
  } catch (error) {
    next(error);
  }
};
