const Invoice = require('../models/Invoice');

// @desc    Get all invoices (admin sees all; members see their own)
// @route   GET /api/billing
// @access  Private
exports.getInvoices = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { member: req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const invoices = await Invoice.find(filter)
      .populate('member', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/billing/:id
// @access  Private
exports.getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('member', 'name email');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });

    if (req.user.role !== 'admin' && invoice.member._id.toString() !== req.user._id.toString()) {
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
exports.createInvoice = async (req, res, next) => {
  try {
    const { member, type, items, tax, dueDate, notes } = req.body;

    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const taxAmount = subtotal * ((tax || 0) / 100);
    const total = subtotal + taxAmount;

    // Set total on each item
    const enrichedItems = items.map((i) => ({ ...i, total: i.unitPrice * i.quantity }));

    const invoice = await Invoice.create({
      member,
      type,
      items: enrichedItems,
      subtotal,
      tax: taxAmount,
      total,
      dueDate,
      notes,
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark invoice as paid
// @route   PATCH /api/billing/:id/pay
// @access  Private/Admin
exports.markPaid = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paidAt: new Date(), paymentMethod: req.body.paymentMethod },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Update invoice status
// @route   PATCH /api/billing/:id/status
// @access  Private/Admin
exports.updateInvoiceStatus = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};
