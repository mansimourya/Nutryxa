const express = require('express');
const router = express.Router();
const FoodScan = require('../models/FoodScan');

/**
 * GET /api/scan-history
 * Retrieve all previous scans
 */
router.get('/scan-history', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [scans, total] = await Promise.all([
      FoodScan.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('productName healthScore ingredients createdAt imagePath recommendation'),
      FoodScan.countDocuments()
    ]);

    res.json({
      success: true,
      scans,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/save-scan
 * Store scan results to database
 */
router.post('/save-scan', async (req, res) => {
  try {
    const {
      productName,
      extractedText,
      ingredients,
      healthScore,
      ingredientAnalysis,
      recommendation,
      imagePath
    } = req.body;

    if (!extractedText) {
      return res.status(400).json({ error: 'extractedText is required' });
    }

    const scan = new FoodScan({
      productName: productName || 'Unknown Product',
      extractedText,
      ingredients: ingredients || [],
      healthScore: healthScore ?? 100,
      ingredientAnalysis: ingredientAnalysis || [],
      recommendation: recommendation || '',
      imagePath: imagePath || ''
    });

    await scan.save();

    res.status(201).json({
      success: true,
      message: 'Scan saved successfully',
      scan
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/scan-history/:id
 * Get a specific scan by ID
 */
router.get('/scan-history/:id', async (req, res) => {
  try {
    const scan = await FoodScan.findById(req.params.id);
    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }
    res.json({ success: true, scan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/scan-history/:id
 * Delete a scan by ID
 */
router.delete('/scan-history/:id', async (req, res) => {
  try {
    const scan = await FoodScan.findByIdAndDelete(req.params.id);
    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }
    res.json({ success: true, message: 'Scan deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
