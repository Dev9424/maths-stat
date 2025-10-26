import React, { useState } from 'react';
import { runLinearRegression, runPolynomialRegression } from '../services/api';
import { ScatterChart, Scatter, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';

const RegressionAnalysis = () => {
  const [regressionType, setRegressionType] = useState('linear');
  const [degree, setDegree] = useState(2);
  const [xData, setXData] = useState('');
  const [yData, setYData] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const runRegression = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      const x = xData.split(',').map(s => parseFloat(s.trim()));
      const y = yData.split(',').map(s => parseFloat(s.trim()));
      
      if (x.length !== y.length) {
        throw new Error('X and Y data must have the same number of points');
      }
      
      let response;
      
      if (regressionType === 'linear') {
        response = await runLinearRegression(x, y);
      } else if (regressionType === 'polynomial') {
        response = await runPolynomialRegression(x, y, degree);
      }
      
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error running regression analysis');
    } finally {
      setLoading(false);
    }
  };

  const generateChart = () => {
    if (!result) return null;
    
    // Create data points for the chart
    const x = xData.split(',').map(s => parseFloat(s.trim()));
    const y = yData.split(',').map(s => parseFloat(s.trim()));
    const dataPoints = x.map((xi, i) => ({ x: xi, y: y[i] }));
    
    if (regressionType === 'linear') {
      return (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={dataPoints}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Scatter name="Data Points" dataKey="y" fill="#8884d8" />
              <Line 
                type="monotone" 
                dataKey={() => null} 
                stroke="#ff7300" 
                name="Regression Line"
                data={result.regressionLine}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      );
    } else if (regressionType === 'polynomial') {
      return (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={dataPoints}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Scatter name="Data Points" dataKey="y" fill="#8884d8" />
              <Line 
                type="monotone" 
                dataKey={() => null} 
                stroke="#ff7300" 
                name="Regression Curve"
                data={result.regressionCurve}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div>
      <h2>Regression Analysis</h2>
      
      <div className="form-group">
        <label>Regression Type</label>
        <select 
          value={regressionType} 
          onChange={(e) => setRegressionType(e.target.value)}
        >
          <option value="linear">Linear</option>
          <option value="polynomial">Polynomial</option>
        </select>
      </div>
      
      {regressionType === 'polynomial' && (
        <div className="form-group">
          <label>Polynomial Degree</label>
          <input 
            type="number" 
            value={degree} 
            onChange={(e) => setDegree(parseInt(e.target.value))}
            min="2"
            max="10"
          />
        </div>
      )}
      
      <div className="form-group">
        <label>X Values (comma-separated)</label>
        <textarea 
          value={xData} 
          onChange={(e) => setXData(e.target.value)}
          rows="4"
          placeholder="1, 2, 3, 4, 5, 6, 7, 8, 9, 10"
        />
      </div>
      
      <div className="form-group">
        <label>Y Values (comma-separated)</label>
        <textarea 
          value={yData} 
          onChange={(e) => setYData(e.target.value)}
          rows="4"
          placeholder="2.1, 3.9, 6.2, 7.8, 10.3, 11.9, 14.2, 15.8, 18.1, 20.2"
        />
      </div>
      
      <button onClick={runRegression} disabled={loading}>
        {loading ? 'Analyzing...' : 'Run Regression'}
      </button>
      
      {error && <div className="error">{error}</div>}
      
      {result && (
        <>
          {generateChart()}
          
          <div className="result-container">
            <h3>Regression Results</h3>
            
            {regressionType === 'linear' && (
              <>
                <p><strong>Equation:</strong> {result.equation}</p>
                <p><strong>Slope:</strong> {result.slope.toFixed(4)}</p>
                <p><strong>Intercept:</strong> {result.intercept.toFixed(4)}</p>
                <p><strong>R-squared:</strong> {result.rSquared.toFixed(4)}</p>
                <p><strong>Standard Error:</strong> {result.standardError.toFixed(4)}</p>
              </>
            )}
            
            {regressionType === 'polynomial' && (
              <>
                <p><strong>Equation:</strong> {result.equation}</p>
                <p><strong>Coefficients:</strong> {result.coefficients.map(c => c.toFixed(4)).join(', ')}</p>
                <p><strong>R-squared:</strong> {result.rSquared.toFixed(4)}</p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default RegressionAnalysis;