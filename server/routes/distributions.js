const express = require('express');
const router = express.Router();
const jStat = require('jstat');

// Get distribution data points for plotting
router.post('/plot', (req, res) => {
  try {
    const { distribution, params, range } = req.body;
    
    let data = [];
    const { min, max, points } = range;
    const step = (max - min) / points;
    
    for (let x = min; x <= max; x += step) {
      let y;
      
      switch (distribution) {
        case 'normal':
          y = jStat.normal.pdf(x, params.mean, params.std);
          break;
        case 'exponential':
          y = jStat.exponential.pdf(x, params.rate);
          break;
        case 'uniform':
          y = jStat.uniform.pdf(x, params.min, params.max);
          break;
        case 'chi-square':
          y = jStat.chisquare.pdf(x, params.dof);
          break;
        case 't':
          y = jStat.studentt.pdf(x, params.dof);
          break;
        case 'f':
          y = jStat.centralF.pdf(x, params.d1, params.d2);
          break;
        default:
          return res.status(400).json({ error: 'Unknown distribution' });
      }
      
      data.push({ x, y });
    }
    
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate random samples from a distribution
router.post('/sample', (req, res) => {
  try {
    const { distribution, params, size } = req.body;
    let samples = [];
    
    for (let i = 0; i < size; i++) {
      let sample;
      
      switch (distribution) {
        case 'normal':
          sample = jStat.normal.sample(params.mean, params.std);
          break;
        case 'exponential':
          sample = jStat.exponential.sample(params.rate);
          break;
        case 'uniform':
          sample = jStat.uniform.sample(params.min, params.max);
          break;
        case 'chi-square':
          sample = jStat.chisquare.sample(params.dof);
          break;
        case 't':
          sample = jStat.studentt.sample(params.dof);
          break;
        case 'f':
          sample = jStat.centralF.sample(params.d1, params.d2);
          break;
        default:
          return res.status(400).json({ error: 'Unknown distribution' });
      }
      
      samples.push(sample);
    }
    
    res.json({ samples });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;