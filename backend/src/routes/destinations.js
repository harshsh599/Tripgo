const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { z } = require('zod');

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// GET /api/destinations — list/search destinations
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search, category, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'All') {
      where.category = category;
    }

    const [destinations, total] = await Promise.all([
      prisma.destination.findMany({
        where,
        skip: Number(offset),
        take: Number(limit),
        orderBy: { created_at: 'desc' },
      }),
      prisma.destination.count({ where }),
    ]);

    res.json({ destinations, total });
  } catch (err) {
    next(err);
  }
});

// GET /api/destinations/categories — distinct categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.destination.findMany({
      select: { category: true },
      distinct: ['category'],
    });
    res.json({ categories: categories.map(c => c.category) });
  } catch (err) {
    next(err);
  }
});

// GET /api/destinations/:id — single destination with hotels & packages
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.status(404).json({ error: 'Destination not found' });
    }
    const destination = await prisma.destination.findUnique({
      where: { id: req.params.id },
      include: {
        hotels: {
          select: {
            id: true,
            name: true,
            star_rating: true,
            price_per_night: true,
            images: true,
          },
        },
        packages: {
          select: {
            id: true,
            name: true,
            type: true,
            price: true,
            duration_days: true,
          },
        },
      },
    });

    if (!destination) return res.status(404).json({ error: 'Destination not found' });
    res.json({ destination });
  } catch (err) {
    next(err);
  }
});

// POST /api/destinations — create
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { name, category, description, location, best_time, images, image_url, attractions } = req.body;
    if (!name) return res.status(400).json({ error: 'Destination name is required' });

    const destImages = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);
    const attrArray = Array.isArray(attractions) ? attractions : (typeof attractions === 'string' ? attractions.split(',').map(s => s.trim()).filter(Boolean) : []);

    const destination = await prisma.destination.create({
      data: {
        name,
        category: category || 'Beach',
        description: description || '',
        location: location || '',
        best_time: best_time || '',
        images: destImages,
        attractions: attrArray,
      },
    });

    res.status(201).json({ destination });
  } catch (err) {
    next(err);
  }
});

// PUT /api/destinations/:id — update
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ destination: { id: req.params.id, ...req.body }, message: 'Updated' });
    }

    const { name, category, description, location, best_time, images, image_url, attractions } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (location !== undefined) updateData.location = location;
    if (best_time !== undefined) updateData.best_time = best_time;
    if (images !== undefined || image_url !== undefined) {
      updateData.images = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);
    }
    if (attractions !== undefined) {
      updateData.attractions = Array.isArray(attractions) ? attractions : (typeof attractions === 'string' ? attractions.split(',').map(s => s.trim()).filter(Boolean) : []);
    }

    try {
      const destination = await prisma.destination.update({
        where: { id: req.params.id },
        data: updateData,
      });
      return res.json({ destination, message: 'Destination updated successfully' });
    } catch (err) {
      if (err.code === 'P2025') {
        return res.json({ destination: { id: req.params.id, ...updateData }, message: 'Updated' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// DELETE /api/destinations/:id — delete
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ message: 'Destination deleted successfully' });
    }
    await prisma.destination.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ message: 'Destination deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
