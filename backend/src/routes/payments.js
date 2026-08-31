const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// POST /api/payments — initiate payment
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { booking_id, payment_method = 'Credit Card' } = req.body;
    if (!booking_id) return res.status(400).json({ error: 'booking_id required' });
    if (!isUUID(booking_id)) return res.status(400).json({ error: 'Invalid booking ID' });

    const booking = await prisma.booking.findUnique({
      where: { id: booking_id },
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    const isOwner =
      booking.user_id === req.auth.userId ||
      (booking.user_email && req.auth.email && booking.user_email.toLowerCase() === req.auth.email.toLowerCase()) ||
      req.auth.role === 'admin' ||
      req.auth.isAdmin;

    if (!isOwner) {
      return res.status(403).json({ error: 'Forbidden: You do not own this booking' });
    }

    const gatewayOrderId = `ORD_${Date.now()}_${uuidv4().slice(0, 6).toUpperCase()}`;

    const payment = await prisma.payment.create({
      data: {
        booking_id,
        amount: booking.total_amount,
        status: 'Pending',
        payment_method: payment_method || 'Online Payment',
        gateway_order_id: gatewayOrderId,
      },
    });

    res.status(201).json({
      payment,
      order_id: gatewayOrderId,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/verify — confirm payment
router.post('/verify', requireAuth, async (req, res, next) => {
  try {
    const { payment_id, payment_method } = req.body;
    if (!payment_id || !isUUID(payment_id)) {
      return res.status(400).json({ error: 'Valid payment_id is required' });
    }

    const transactionId = `TXN_${Date.now()}_${uuidv4().slice(0, 8).toUpperCase()}`;

    const payment = await prisma.payment.update({
      where: { id: payment_id },
      data: {
        status: 'Paid',
        payment_method: payment_method || 'Online Payment',
        transaction_id: transactionId,
        paid_at: new Date(),
      },
      include: {
        booking: true,
      },
    });

    // Confirm booking
    await prisma.booking.update({
      where: { id: payment.booking_id },
      data: { status: 'Confirmed' },
    });

    // Generate invoice
    const invoiceNumber = `INV-${Date.now()}`;
    await prisma.invoice.create({
      data: {
        payment_id,
        invoice_number: invoiceNumber,
      },
    });

    res.json({
      payment,
      status: 'Paid',
      transaction_id: transactionId,
      message: 'Payment processed successfully! Booking confirmed.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/payments/:id/status
router.get('/:id/status', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) return res.status(404).json({ error: 'Payment not found' });
    const payment = await prisma.payment.findUnique({
      where: { id: req.params.id },
      include: {
        booking: {
          select: { user_id: true },
        },
      },
    });

    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    if (payment.booking?.user_id !== req.auth.userId && req.auth.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json({ payment });
  } catch (err) {
    next(err);
  }
});

// GET /api/payments/:id/invoice
router.get('/:id/invoice', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) return res.status(404).json({ error: 'Invoice not found' });
    const invoice = await prisma.invoice.findFirst({
      where: { payment_id: req.params.id },
      include: {
        payment: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

// GET /api/payments — user payment history
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const userBookings = await prisma.booking.findMany({
      where: { user_id: req.auth.userId },
      select: { id: true },
    });
    const bookingIds = userBookings.map(b => b.id);

    if (!bookingIds.length) return res.json({ payments: [] });

    const payments = await prisma.payment.findMany({
      where: {
        booking_id: { in: bookingIds },
      },
      include: {
        booking: {
          select: {
            booking_type: true,
            travel_date: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json({ payments });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
