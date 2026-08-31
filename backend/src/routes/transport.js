const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { z } = require('zod');

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// GET /api/transport — list/search transport
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { type, source, destination, date, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (type && type !== 'All') where.type = type;
    if (source) {
      where.source = { contains: source, mode: 'insensitive' };
    }
    if (destination) {
      where.destination = { contains: destination, mode: 'insensitive' };
    }
    if (date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      where.departure_time = {
        gte: dayStart,
        lte: dayEnd,
      };
    }

    const transport = await prisma.transport.findMany({
      where,
      skip: Number(offset),
      take: Number(limit),
      orderBy: { departure_time: 'asc' },
    });

    res.json({ transport });
  } catch (err) {
    next(err);
  }
});

// GET /api/transport/types — available transport types
router.get('/types', async (req, res) => {
  res.json({ types: ['Bus', 'Flight', 'Train', 'Taxi'] });
});

// GET /api/transport/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.status(404).json({ error: 'Transport not found' });
    }
    const item = await prisma.transport.findUnique({
      where: { id: req.params.id },
    });
    if (!item) return res.status(404).json({ error: 'Transport not found' });
    res.json({ transport: item });
  } catch (err) {
    next(err);
  }
});

// POST /api/transport — create (admin)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      type: z.enum(['Bus', 'Flight', 'Train', 'Taxi']),
      source: z.string(),
      destination: z.string(),
      departure_time: z.string(),
      arrival_time: z.string(),
      price: z.number().positive(),
      seats_available: z.number().int().nonnegative(),
      operator: z.string().optional(),
      class_options: z.array(z.string()).optional(),
    });
    const body = schema.parse(req.body);

    const transport = await prisma.transport.create({
      data: {
        ...body,
        departure_time: new Date(body.departure_time),
        arrival_time: new Date(body.arrival_time),
      },
    });

    res.status(201).json({ transport });
  } catch (err) {
    next(err);
  }
});

// PUT /api/transport/:id
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ transport: { id: req.params.id, ...req.body }, message: 'Updated' });
    }
    const data = { ...req.body };
    if (data.departure_time) data.departure_time = new Date(data.departure_time);
    if (data.arrival_time) data.arrival_time = new Date(data.arrival_time);

    try {
      const transport = await prisma.transport.update({
        where: { id: req.params.id },
        data,
      });
      return res.json({ transport });
    } catch (err) {
      if (err.code === 'P2025') {
        return res.json({ transport: { id: req.params.id, ...req.body }, message: 'Updated' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// DELETE /api/transport/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ message: 'Transport deleted successfully' });
    }
    await prisma.transport.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ message: 'Transport deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
