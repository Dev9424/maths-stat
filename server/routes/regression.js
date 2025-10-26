const express = require('express');
const router = express.Router();
const ss = require('simple-statistics');

// Perform linear regression
router.post('/linear', (req, res) => {
  try {
    const { x, y } = req.body;
    
    // Create data points
    const data = x.map((xi, i) => [xi, y[i]]);
    
    // Calculate linear regression
    const regression = ss.linearRegression(data);
    const rSquared = ss.rSquared(data, ss.linearRegressionLine(regression));
    
    // Generate regression line points
    const minX = Math.min(...x);
    const maxX = Math.max(...x);
    const regressionLine = [
      { x: minX, y: ss.linearRegressionLine(regression)(minX) },
      { x: maxX, y: ss.linearRegressionLine(regression)(maxX) }
    ];
    
    // Calculate residuals
    const residuals = data.map(([xi, yi]) => yi - ss.linearRegressionLine(regression)(xi));
    
    // Calculate standard error
    const mse = residuals.reduce((sum, residual) => sum + residual * residual, 0) / (data.length - 2);
    const standardError = Math.sqrt(mse);
    
    res.json({
      slope: regression.m,
      intercept: regression.b,
      rSquared,
      regressionLine,
      residuals,
      standardError,
      equation: `y = ${regression.m.toFixed(2)}x + ${regression.b.toFixed(2)}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Perform polynomial regression
router.post('/polynomial', (req, res) => {
  try {
    const { x, y, degree } = req.body;
    
    // Create data points
    const data = x.map((xi, i) => [xi, y[i]]);
    
    // Calculate polynomial regression
    const regression = ss.polynomialRegression(data, degree);
    
    // Generate regression curve points
    const minX = Math.min(...x);
    const maxX = Math.max(...x);
    const step = (maxX - minX) / 100;
    const regressionCurve = [];
    
    for (let xi = minX; xi <= maxX; xi += step) {
      regressionCurve.push({
        x: xi,
        y: ss.polynomialRegressionPredict(regression, xi)
      });
    }
    
    // Calculate residuals
    const residuals = data.map(([xi, yi]) => yi - ss.polynomialRegressionPredict(regression, xi));
    
    // Calculate R-squared
    const yMean = ss.mean(y);
    const totalSumSquares = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
    const residualSumSquares = residuals.reduce((sum, residual) => sum + residual * residual, 0);
    const rSquared = 1 - (residualSumSquares / totalSumSquares);
    
    res.json({
      coefficients: regression,
      rSquared,
      regressionCurve,
      residuals,
      equation: `y = ${regression.map((c, i) => `${c.toFixed(2)}x^${i}`).join(' + ')}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;