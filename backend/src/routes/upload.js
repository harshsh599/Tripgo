const router = require('express').Router();
const multer = require('multer');
const { imagekit } = require('../lib/imagekit');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WebP, etc.) are allowed.'));
    }
  },
});

// GET /api/upload/imagekit/auth — get client upload auth token
router.get('/imagekit/auth', (req, res) => {
  try {
    const result = imagekit.getAuthenticationParameters();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate ImageKit auth params', details: err.message });
  }
});

// POST /api/upload/imagekit — direct image upload for admin
router.post('/imagekit', requireAuth, requireAdmin, upload.single('file'), async (req, res, next) => {
  try {
    const { folder = 'gotrip', fileName } = req.body;
    let fileBuffer = req.file ? req.file.buffer : null;
    let originalName = req.file ? req.file.originalname : (fileName || 'image.jpg');

    // Also support base64 string upload
    let fileToUpload = fileBuffer;
    if (!fileToUpload && req.body.image) {
      fileToUpload = req.body.image;
    }

    if (!fileToUpload) {
      return res.status(400).json({ error: 'No image file or base64 image data provided' });
    }

    // Check if valid ImageKit keys are provided
    const hasValidKey = process.env.IMAGEKIT_PRIVATE_KEY && !process.env.IMAGEKIT_PRIVATE_KEY.includes('default');

    if (!hasValidKey) {
      // Graceful fallback for local development: return a travel-themed demo CDN URL
      const mockId = `ik_${Date.now()}`;
      const mockUrl = `https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80`;
      return res.json({
        fileId: mockId,
        name: originalName,
        url: mockUrl,
        thumbnailUrl: mockUrl,
        size: req.file ? req.file.size : 102400,
        isMock: true,
        message: 'Uploaded in demo mode (Configure IMAGEKIT_PRIVATE_KEY in backend/.env for production CDN)',
      });
    }

    // Upload to ImageKit
    const uploadResponse = await imagekit.upload({
      file: fileToUpload,
      fileName: `${Date.now()}_${originalName.replace(/\s+/g, '_')}`,
      folder: `/${folder}`,
      useUniqueFileName: true,
    });

    res.status(201).json({
      fileId: uploadResponse.fileId,
      name: uploadResponse.name,
      url: uploadResponse.url,
      thumbnailUrl: uploadResponse.thumbnailUrl || uploadResponse.url,
      size: uploadResponse.size,
      height: uploadResponse.height,
      width: uploadResponse.width,
    });
  } catch (err) {
    console.error('ImageKit upload error:', err);
    res.status(500).json({ error: 'Image upload failed', details: err.message });
  }
});

module.exports = router;
