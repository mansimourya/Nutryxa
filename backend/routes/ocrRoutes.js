const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { extractTextFromImage } = require('../services/ocrService');
const path = require('path');

/**
 * POST /api/extract-text
 * Upload an image and extract text using Tesseract OCR
 */
router.post('/extract-text', upload.single('image'), async (req, res) => {
  try {
    if (!req.file && !req.body.imagePath) {
      return res.status(400).json({ error: 'No image provided. Upload a file or provide imagePath.' });
    }

    const imagePath = req.file ? req.file.path : req.body.imagePath;
    const filename = req.file ? req.file.filename : path.basename(req.body.imagePath);

    const { text, confidence } = await extractTextFromImage(imagePath);

    if (!text || text.trim().length === 0) {
      return res.status(422).json({
        error: 'Could not extract text from image. Please ensure the ingredient list is clearly visible and try again.'
      });
    }

    res.json({
      success: true,
      extractedText: text,
      confidence,
      filename,
      imagePath: req.file ? `/uploads/${filename}` : req.body.imagePath,
      characterCount: text.length
    });
  } catch (error) {
    console.error('OCR Route Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
