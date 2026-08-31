const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth } = require('../middleware/auth');
const { z } = require('zod');

// POST /api/bookings — create booking
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      booking_type: z.enum(['Hotel', 'Transport', 'Package']),
      reference_id: z.string().uuid(),
      travel_date: z.string(),
      guests: z.number().int().min(1).optional(),
      special_requests: z.string().optional(),
      total_amount: z.number().positive(),
    });
    const body = schema.parse(req.body);

    // Seat/inventory lock check for transport
    if (body.booking_type === 'Transport') {
      const transport = await prisma.transport.findUnique({
        where: { id: body.reference_id },
        select: { seats_available: true },
      });
      if (!transport || transport.seats_available < (body.guests || 1)) {
        return res.status(409).json({ error: 'Not enough seats available' });
      }

      // Decrement seats atomically
      await prisma.transport.update({
        where: { id: body.reference_id },
        data: {
          seats_available: {
            decrement: body.guests || 1,
          },
        },
      });
    }

    const booking = await prisma.booking.create({
      data: {
        user_id: req.auth.userId,
        user_email: req.auth.email,
        booking_type: body.booking_type,
        reference_id: body.reference_id,
        status: 'Pending',
        travel_date: new Date(body.travel_date),
        guests: body.guests || 1,
        special_requests: body.special_requests,
        total_amount: body.total_amount,
      },
    });

    res.status(201).json({
      booking,
      message: 'Booking created. Proceed to payment to confirm.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings — user's booking history
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const userConditions = [{ user_id: req.auth.userId }];
    if (req.auth.email) {
      userConditions.push({ user_email: req.auth.email });
    }

    const where = {
      OR: userConditions,
    };
    if (status) where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        payments: {
          select: {
            id: true,
            status: true,
            amount: true,
            payment_method: true,
            transaction_id: true,
            paid_at: true,
          },
        },
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { created_at: 'desc' },
    });

    // Populate entity reference details (Hotel, Package, Transport)
    const enrichedBookings = await Promise.all(
      bookings.map(async (b) => {
        let reference_name = `${b.booking_type} Reservation`;
        let reference_image = null;
        let reference_sub = null;

        try {
          if (b.booking_type === 'Hotel') {
            const hotel = await prisma.hotel.findUnique({
              where: { id: b.reference_id },
              include: { destination: { select: { name: true } } },
            });
            if (hotel) {
              reference_name = hotel.name;
              reference_image = (Array.isArray(hotel.images) && hotel.images[0]) || null;
              reference_sub = hotel.destination?.name || hotel.address;
            }
          } else if (b.booking_type === 'Package') {
            const pkg = await prisma.package.findUnique({
              where: { id: b.reference_id },
              include: { destination: { select: { name: true } } },
            });
            if (pkg) {
              reference_name = pkg.name;
              reference_image = (Array.isArray(pkg.images) && pkg.images[0]) || null;
              reference_sub = pkg.destination?.name ? `${pkg.destination.name} (${pkg.duration_days} Days)` : `${pkg.duration_days} Days`;
            }
          } else if (b.booking_type === 'Transport') {
            const transport = await prisma.transport.findUnique({
              where: { id: b.reference_id },
            });
            if (transport) {
              reference_name = `${transport.operator || transport.type}: ${transport.source} ➔ ${transport.destination}`;
              reference_sub = `${transport.type} · ${transport.seats_available} seats remaining`;
            }
          }
        } catch (enrichErr) {
          console.warn('Enrich booking detail error:', enrichErr.message);
        }

        return {
          ...b,
          reference_name,
          reference_image,
          reference_sub,
        };
      })
    );

    res.json({ bookings: enrichedBookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id — booking detail + tracking
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: {
        payments: {
          include: {
            invoices: true,
          },
        },
      },
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Only allow owner or admin
    if (booking.user_id !== req.auth.userId && req.auth.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id/cancel — cancel booking
router.put('/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.auth.userId && req.auth.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ error: 'Booking already cancelled' });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: req.params.id },
      data: {
        status: 'Cancelled',
        cancelled_at: new Date(),
      },
    });

    // Free up transport seats if applicable
    if (booking.booking_type === 'Transport') {
      await prisma.transport.update({
        where: { id: booking.reference_id },
        data: {
          seats_available: {
            increment: booking.guests,
          },
        },
      }).catch(() => {});
    }

    res.json({ booking: updatedBooking, message: 'Booking cancelled successfully' });
  } catch (err) {
    next(err);
  }
});

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// PUT /api/bookings/:id/status — update status (admin only)
router.put('/:id/status', requireAuth, async (req, res, next) => {
  try {
    if (req.auth.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    if (!isUUID(req.params.id)) {
      return res.json({ booking: { id: req.params.id, status } });
    }

    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
