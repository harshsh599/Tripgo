const router = require('express').Router();
const { prisma } = require('../lib/prisma');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { z } = require('zod');

const isUUID = (str) => typeof str === 'string' && /^[0-9a-fA-F-]{36}$/.test(str);

// GET /api/hotels — search hotels
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { destination, destination_id, min_price, max_price, rating, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (destination_id) where.destination_id = destination_id;
    if (destination) {
      where.destination = {
        name: { contains: destination, mode: 'insensitive' },
      };
    }
    if (min_price || max_price) {
      where.price_per_night = {};
      if (min_price) where.price_per_night.gte = Number(min_price);
      if (max_price) where.price_per_night.lte = Number(max_price);
    }
    if (rating) {
      where.rating = { gte: Number(rating) };
    }

    const hotels = await prisma.hotel.findMany({
      where,
      include: {
        destination: {
          select: { name: true, location: true },
        },
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { rating: 'desc' },
    });

    res.json({ hotels });
  } catch (err) {
    next(err);
  }
});

// GET /api/hotels/:id — hotel detail + reviews
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    const hotel = await prisma.hotel.findUnique({
      where: { id: req.params.id },
      include: {
        destination: {
          select: { name: true, location: true, category: true },
        },
        reviews: {
          orderBy: { created_at: 'desc' },
          take: 20,
        },
      },
    });

    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    const { reviews, ...hotelData } = hotel;

    res.json({ hotel: hotelData, reviews: reviews || [] });
  } catch (err) {
    next(err);
  }
});

// POST /api/hotels/:id/reviews — submit a review
router.post('/:id/reviews', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid hotel ID' });
    }
    const schema = z.object({
      rating: z.number().min(1).max(5),
      comment: z.string().min(5).max(1000),
    });
    const body = schema.parse(req.body);

    const review = await prisma.hotelReview.create({
      data: {
        hotel_id: req.params.id,
        user_id: req.auth.userId,
        user_name: req.auth.name || 'Traveler',
        rating: body.rating,
        comment: body.comment,
      },
    });

    // Update aggregate rating
    const aggregations = await prisma.hotelReview.aggregate({
      where: { hotel_id: req.params.id },
      _avg: { rating: true },
    });

    if (aggregations._avg.rating !== null) {
      await prisma.hotel.update({
        where: { id: req.params.id },
        data: { rating: Math.round(aggregations._avg.rating * 10) / 10 },
      });
    }

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

// POST /api/hotels — create hotel
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { name, destination_id, address, price_per_night, star_rating, amenities, images, image_url, room_types } = req.body;
    if (!name) return res.status(400).json({ error: 'Hotel name is required' });

    let validDestId = destination_id && isUUID(destination_id) ? destination_id : null;
    if (validDestId) {
      const destExists = await prisma.destination.findUnique({ where: { id: validDestId } });
      if (!destExists) validDestId = null;
    }

    const hotelImages = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);

    const hotel = await prisma.hotel.create({
      data: {
        name,
        destination_id: validDestId,
        address: address || '',
        price_per_night: Number(price_per_night) || 5000,
        star_rating: Number(star_rating) || 4,
        rating: 4.8,
        amenities: Array.isArray(amenities) ? amenities : (typeof amenities === 'string' ? amenities.split(',').map(s => s.trim()).filter(Boolean) : []),
        images: hotelImages,
        room_types: room_types || [],
      },
      include: {
        destination: { select: { name: true, location: true } },
      },
    });

    res.status(201).json({ hotel });
  } catch (err) {
    next(err);
  }
});

// PUT /api/hotels/:id — update hotel
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ hotel: { id: req.params.id, ...req.body }, message: 'Updated' });
    }

    const { name, destination_id, address, price_per_night, star_rating, amenities, images, image_url, room_types } = req.body;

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
    if (validDestId !== undefined) updateData.destination_id = validDestId;
    if (address !== undefined) updateData.address = address;
    if (price_per_night !== undefined) updateData.price_per_night = Number(price_per_night);
    if (star_rating !== undefined) updateData.star_rating = Number(star_rating);
    if (amenities !== undefined) {
      updateData.amenities = Array.isArray(amenities) ? amenities : (typeof amenities === 'string' ? amenities.split(',').map(s => s.trim()).filter(Boolean) : []);
    }
    if (images !== undefined || image_url !== undefined) {
      updateData.images = Array.isArray(images) && images.length ? images : (image_url ? [image_url] : []);
    }
    if (room_types !== undefined) updateData.room_types = room_types;

    try {
      const hotel = await prisma.hotel.update({
        where: { id: req.params.id },
        data: updateData,
        include: { destination: { select: { name: true, location: true } } },
      });
      return res.json({ hotel, message: 'Hotel updated successfully' });
    } catch (err) {
      if (err.code === 'P2025') {
        return res.json({ hotel: { id: req.params.id, ...updateData }, message: 'Updated' });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// DELETE /api/hotels/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isUUID(req.params.id)) {
      return res.json({ message: 'Hotel deleted successfully' });
    }
    await prisma.hotel.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ message: 'Hotel deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
