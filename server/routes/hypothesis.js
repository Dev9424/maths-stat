const express = require('express');
const router = express.Router();
const ss = require('simple-statistics');

// Perform t-test
router.post('/t-test', (req, res) => {
  try {
    const { sample1, sample2, type, alpha } = req.body;
    
    let result;
    
    switch (type) {
      case 'one-sample':
        const { populationMean } = req.body;
        result = ss.tTest(sample1, populationMean);
        break;
      case 'two-sample-independent':
        result = ss.tTestTwoSample(sample1, sample2);
        break;
      case 'two-sample-paired':
        result = ss.tTest(sample1.map((val, i) => val - sample2[i]));
        break;
      default:
        return res.status(400).json({ error: 'Unknown t-test type' });
    }
    
    // Calculate critical value
    const df = type === 'one-sample' ? sample1.length - 1 : 
               type === 'two-sample-independent' ? sample1.length + sample2.length - 2 : 
               sample1.length - 1;
    
    const criticalValue = ss.tDistribution(alpha / 2, df);
    
    // Determine if we reject null hypothesis
    const rejectNull = Math.abs(result) > criticalValue;
    
    res.json({
      testType: type,
      statistic: result,
      criticalValue,
      alpha,
      rejectNull,
      conclusion: rejectNull ? 'Reject null hypothesis' : 'Fail to reject null hypothesis'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Perform chi-square test
router.post('/chi-square', (req, res) => {
  try {
    const { observed, expected, alpha } = req.body;
    
    // Calculate chi-square statistic
    let chiSquare = 0;
    for (let i = 0; i < observed.length; i++) {
      chiSquare += Math.pow(observed[i] - expected[i], 2) / expected[i];
    }
    
    // Degrees of freedom
    const df = observed.length - 1;
    
    // Calculate p-value
    const pValue = 1 - ss.chiSquareCDF(chiSquare, df);
    
    // Determine if we reject null hypothesis
    const rejectNull = pValue < alpha;
    
    res.json({
      statistic: chiSquare,
      df,
      pValue,
      alpha,
      rejectNull,
      conclusion: rejectNull ? 'Reject null hypothesis' : 'Fail to reject null hypothesis'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Perform ANOVA
router.post('/anova', (req, res) => {
  try {
    const { samples, alpha } = req.body;
    
    // Perform one-way ANOVA
    const result = ss.anovaOneWay(samples);
    
    // Degrees of freedom
    const dfBetween = samples.length - 1;
    const dfWithin = samples.reduce((acc, sample) => acc + sample.length - 1, 0);
    const dfTotal = dfBetween + dfWithin;
    
    // Calculate p-value
    const pValue = 1 - ss.fDistribution(result.fValue, dfBetween, dfWithin);
    
    // Determine if we reject null hypothesis
    const rejectNull = pValue < alpha;
    
    res.json({
      fValue: result.fValue,
      dfBetween,
      dfWithin,
      dfTotal,
      pValue,
      alpha,
      rejectNull,
      conclusion: rejectNull ? 'Reject null hypothesis' : 'Fail to reject null hypothesis'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;