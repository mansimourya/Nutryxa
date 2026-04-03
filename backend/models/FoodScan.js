const mongoose = require('mongoose');

const ingredientAnalysisSchema = new mongoose.Schema({
  name: { type: String, required: true },
  risk: { type: String, enum: ['High', 'Moderate', 'Safe', 'Unknown'], default: 'Unknown' },
  reason: { type: String, default: 'No data available' }
}, { _id: false });

const foodScanSchema = new mongoose.Schema({
  productName: {
    type: String,
    default: 'Unknown Product',
    trim: true
  },
  extractedText: {
    type: String,
    required: true
  },
  ingredients: {
    type: [String],
    default: []
  },
  healthScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  ingredientAnalysis: {
    type: [ingredientAnalysisSchema],
    default: []
  },
  recommendation: {
    type: String,
    default: ''
  },
  imagePath: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
foodScanSchema.index({ createdAt: -1 });

module.exports = mongoose.model('FoodScan', foodScanSchema);
