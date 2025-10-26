// server/routes/analyses.js
const express = require('express');
const router = express.Router();
const Analysis = require('../models/Analysis');

// @desc   Create a new saved analysis
// @route  POST /api/analyses
router.post('/', async (req, res) => {
  try {
    const { name, type, parameters, results } = req.body;
    const newAnalysis = new Analysis({
      name,
      type,
      parameters,
      results,
    });

    const savedAnalysis = await newAnalysis.save();
    res.status(201).json(savedAnalysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc   Get all saved analyses
// @route  GET /api/analyses
router.get('/', async (req, res) => {
  try {
    // In a real app, you would filter by the logged-in user
    // const analyses = await Analysis.find({ user: req.user.id });
    const analyses = await Analysis.find().sort({ createdAt: -1 });
    res.status(200).json(analyses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc   Get a single analysis by ID
// @route  GET /api/analyses/:id
router.get('/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    res.status(200).json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc   Delete an analysis
// @route  DELETE /api/analyses/:id
router.delete('/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findByIdAndDelete(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    res.status(200).json({ message: 'Analysis deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;