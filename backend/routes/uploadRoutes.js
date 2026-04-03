const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const path = require('path');

/**
 * POST /api/upload-image
 * Upload a food packaging image
 */
router.post('/upload-image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const fullPath = req.file.path;

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      filename: req.file.filename,
      imageUrl,
      fullPath,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
