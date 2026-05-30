import express from 'express';
import {
  getInvoices,
  getInvoice,
  createInvoice,
  markPaid,
  updateInvoiceStatus,
} from '../controllers/billingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// router.use(protect);

router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.post('/', createInvoice);
router.patch('/:id/pay', markPaid);
router.patch('/:id/status', updateInvoiceStatus);

export default router;
