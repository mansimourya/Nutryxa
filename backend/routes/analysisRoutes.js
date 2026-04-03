const express = require('express');
const router = express.Router();
const { fullAnalysis } = require('../services/analysisService');

/**
 * POST /api/analyze-food
 * Analyze food ingredients from extracted text
 */
router.post('/analyze-food', async (req, res) => {
  try {
    const { extractedText, productName } = req.body;

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ error: 'extractedText is required and cannot be empty' });
    }

    const analysis = fullAnalysis(extractedText.trim(), productName || 'Unknown Product');

    if (analysis.ingredients.length === 0) {
      return res.status(422).json({
        error: 'No ingredients could be parsed from the provided text. Please check the text and try again.',
        tip: 'Make sure the text contains ingredient names separated by commas.'
      });
    }

    res.json({
      success: true,
      ...analysis,
      analyzedAt: new Date()
    });
  } catch (error) {
    console.error('Analysis Route Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
