import prisma from '../config/prisma.js';

// @desc    Get all invoices (admin sees all; members see their own)
// @route   GET /api/billing
// @access  Private
export const getInvoices = async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { memberId: req.user.id };
    if (req.query.status) where.status = req.query.status;

    const invoices = await prisma.invoice.findMany({
      where,
      include: { member: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/billing/:id
// @access  Private
export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: { member: { select: { name: true, email: true } } }
    });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });

    if (req.user.role !== 'admin' && invoice.memberId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Create invoice manually
// @route   POST /api/billing
// @access  Private/Admin
export const createInvoice = async (req, res, next) => {
  try {
    const { member, type, items, tax, dueDate, notes } = req.body;

    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const taxAmount = subtotal * ((tax || 0) / 100);
    const total = subtotal + taxAmount;

    // Set total on each item
    const enrichedItems = items.map((i) => ({ ...i, total: i.unitPrice * i.quantity }));

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${Date.now()}`, // Generate unique invoice number
        memberId: member,
        type,
        subtotal,
        tax: taxAmount,
        total,
        dueDate: dueDate ? new Date(dueDate) : null,
        notes,
        items: {
          create: enrichedItems
        }
      }
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark invoice as paid
// @route   PATCH /api/billing/:id/pay
// @access  Private/Admin
export const markPaid = async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.update({
      where: { id: req.params.id },
      data: {
        status: 'paid',
        paidAt: new Date(),
        paymentMethod: req.body.paymentMethod
      }
    });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Update invoice status
// @route   PATCH /api/billing/:id/status
// @access  Private/Admin
export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.update({
      where: { id: req.params.id },
      data: { status: req.body.status }
    });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};
