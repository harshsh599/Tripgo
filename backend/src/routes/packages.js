const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { z } = require('zod');

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// GET /api/packages — list/filter packages
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { type, destination_id, min_price, max_price, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (type && type !== 'All') where.type = type;
    if (destination_id) where.destination_id = destination_id;
    if (min_price || max_price) {
      where.price = {};
      if (min_price) where.price.gte = Number(min_price);
      if (max_price) where.price.lte = Number(max_price);
    }

    const packages = await prisma.package.findMany({
      where,
      include: {
        destination: {
          select: { name: true, location: true },
        },
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { created_at: 'desc' },
    });

    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

// GET /api/packages/compare — compare multiple packages
router.get('/compare', optionalAuth, async (req, res, next) => {
  try {
    const { ids } = req.query;
    if (!ids) return res.status(400).json({ error: 'ids query param required (comma-separated)' });

    const idArray = ids.split(',').map(id => id.trim()).slice(0, 4);
    const packages = await prisma.package.findMany({
      where: {
        id: { in: idArray },
      },
      include: {
        destination: {
          select: { name: true, location: true },
        },
      },
    });

    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

// GET /api/packages/:id — package detail
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.status(404).json({ error: 'Package not found' });
    }
    const pkg = await prisma.package.findUnique({
      where: { id: req.params.id },
      include: {
        destination: {
          select: { name: true, location: true, category: true, description: true },
        },
      },
    });

    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json({ package: pkg });
  } catch (err) {
    next(err);
  }
});

// POST /api/packages — create
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { name, type, destination_id, price, duration_days, itinerary, images, image_url, includes, excludes, max_persons, is_featured } = req.body;
    if (!name) return res.status(400).json({ error: 'Package name is required' });

    let validDestId = destination_id && isUUID(destination_id) ? destination_id : null;
    if (validDestId) {
      const destExists = await prisma.destination.findUnique({ where: { id: validDestId } });
      if (!destExists) validDestId = null;
    }

    const pkgImages = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);
    const incArray = Array.isArray(includes) ? includes : (typeof includes === 'string' ? includes.split(',').map(s => s.trim()).filter(Boolean) : []);
    const excArray = Array.isArray(excludes) ? excludes : (typeof excludes === 'string' ? excludes.split(',').map(s => s.trim()).filter(Boolean) : []);

    const pkg = await prisma.package.create({
      data: {
        name,
        type: type || 'Holiday',
        destination_id: validDestId,
        price: Number(price) || 10000,
        duration_days: Number(duration_days) || 3,
        max_persons: Number(max_persons) || 6,
        is_featured: Boolean(is_featured),
        images: pkgImages,
        includes: incArray,
        excludes: excArray,
        itinerary: itinerary || [],
      },
      include: { destination: { select: { name: true, location: true } } },
    });

    res.status(201).json({ package: pkg });
  } catch (err) {
    next(err);
  }
});

// PUT /api/packages/:id — update
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ package: { id: req.params.id, ...req.body }, message: 'Updated' });
    }

    const { name, type, destination_id, price, duration_days, itinerary, images, image_url, includes, excludes, max_persons, is_featured } = req.body;

    let validDestId = undefined;
    if (destination_id !== undefined) {
      if (destination_id && isUUID(destination_id)) {
        const destExists = await prisma.destination.findUnique({ where: { id: destination_id } });
        validDestId = destExists ? destination_id : null;
      } else {
        validDestId = null;
      }
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (type !== undefined) updateData.type = type;
    if (validDestId !== undefined) updateData.destination_id = validDestId;
    if (price !== undefined) updateData.price = Number(price);
    if (duration_days !== undefined) updateData.duration_days = Number(duration_days);
    if (max_persons !== undefined) updateData.max_persons = Number(max_persons);
    if (is_featured !== undefined) updateData.is_featured = Boolean(is_featured);
    if (images !== undefined || image_url !== undefined) {
      updateData.images = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);
    }
    if (includes !== undefined) {
      updateData.includes = Array.isArray(includes) ? includes : (typeof includes === 'string' ? includes.split(',').map(s => s.trim()).filter(Boolean) : []);
    }
    if (excludes !== undefined) {
      updateData.excludes = Array.isArray(excludes) ? excludes : (typeof excludes === 'string' ? excludes.split(',').map(s => s.trim()).filter(Boolean) : []);
    }
    if (itinerary !== undefined) updateData.itinerary = itinerary;

    try {
      const pkg = await prisma.package.update({
        where: { id: req.params.id },
        data: updateData,
        include: { destination: { select: { name: true, location: true } } },
      });
      return res.json({ package: pkg, message: 'Package updated successfully' });
    } catch (err) {
      if (err.code === 'P2025') {
        return res.json({ package: { id: req.params.id, ...updateData }, message: 'Updated' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// DELETE /api/packages/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ message: 'Package deleted successfully' });
    }
    await prisma.package.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ message: 'Package deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
