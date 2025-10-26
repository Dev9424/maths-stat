const express = require('express');
const router = express.Router();
const jStat = require('jstat');

// Generate random dataset
router.post('/generate', (req, res) => {
  try {
    const { distribution, params, size, seed } = req.body;
    
    // Set seed if provided
    if (seed) {
      Math.seedrandom = require('seedrandom');
      const rng = Math.seedrandom(seed);
      Math.random = rng;
    }
    
    let data = [];
    
    for (let i = 0; i < size; i++) {
      let value;
      
      switch (distribution) {
        case 'normal':
          value = jStat.normal.sample(params.mean, params.std);
          break;
        case 'exponential':
          value = jStat.exponential.sample(params.rate);
          break;
        case 'uniform':
          value = jStat.uniform.sample(params.min, params.max);
          break;
        case 'chi-square':
          value = jStat.chisquare.sample(params.dof);
          break;
        case 't':
          value = jStat.studentt.sample(params.dof);
          break;
        case 'f':
          value = jStat.centralF.sample(params.d1, params.d2);
          break;
        case 'binomial':
          value = jStat.binomial.sample(params.n, params.p);
          break;
        case 'poisson':
          value = jStat.poisson.sample(params.lambda);
          break;
        default:
          return res.status(400).json({ error: 'Unknown distribution' });
      }
      
      data.push(value);
    }
    
    // Calculate basic statistics
    const stats = {
      mean: jStat.mean(data),
      median: jStat.median(data),
      mode: jStat.mode(data),
      variance: jStat.variance(data),
      stdev: jStat.stdev(data),
      min: jStat.min(data),
      max: jStat.max(data),
      range: jStat.max(data) - jStat.min(data),
      skewness: jStat.skewness(data),
      kurtosis: jStat.kurtosis(data)
    };
    
    res.json({
      data,
      stats,
      distribution,
      params,
      size
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate correlated data for regression
router.post('/correlated', (req, res) => {
  try {
    const { size, correlation, xDistribution, xParams, noiseStd } = req.body;
    
    let x = [];
    let y = [];
    
    // Generate x values
    for (let i = 0; i < size; i++) {
      let xValue;
      
      switch (xDistribution) {
        case 'normal':
          xValue = jStat.normal.sample(xParams.mean, xParams.std);
          break;
        case 'uniform':
          xValue = jStat.uniform.sample(xParams.min, xParams.max);
          break;
        default:
          xValue = Math.random() * 10;
      }
      
      x.push(xValue);
    }
    
    // Standardize x
    const xMean = jStat.mean(x);
    const xStd = jStat.stdev(x);
    const xStandardized = x.map(xi => (xi - xMean) / xStd);
    
    // Generate y values with specified correlation
    for (let i = 0; i < size; i++) {
      const noise = jStat.normal.sample(0, noiseStd);
      const yValue = correlation * xStandardized[i] + Math.sqrt(1 - correlation * correlation) * noise;
      y.push(yValue);
    }
    
    // Calculate actual correlation
    const actualCorrelation = jStat.corrcoeff(x, y);
    
    res.json({
      x,
      y,
      correlation: actualCorrelation,
      size
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;