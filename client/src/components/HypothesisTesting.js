import React, { useState } from 'react';
import { runTTest, runChiSquareTest, runAnovaTest } from '../services/api';

const HypothesisTesting = () => {
  const [testType, setTestType] = useState('t-test');
  const [tTestType, setTTestType] = useState('one-sample');
  const [sample1, setSample1] = useState('');
  const [sample2, setSample2] = useState('');
  const [populationMean, setPopulationMean] = useState(0);
  const [alpha, setAlpha] = useState(0.05);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const runTest = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      let response;
      
      if (testType === 't-test') {
        const sample1Data = sample1.split(',').map(s => parseFloat(s.trim()));
        let sample2Data = null;
        
        if (tTestType !== 'one-sample') {
          sample2Data = sample2.split(',').map(s => parseFloat(s.trim()));
        }
        
        response = await runTTest(sample1Data, sample2Data, tTestType, populationMean, alpha);
      } else if (testType === 'chi-square') {
        const observed = sample1.split(',').map(s => parseFloat(s.trim()));
        const expected = sample2.split(',').map(s => parseFloat(s.trim()));
        
        response = await runChiSquareTest(observed, expected, alpha);
      } else if (testType === 'anova') {
        const samples = sample1.split(';').map(sample => 
          sample.split(',').map(s => parseFloat(s.trim()))
        );
        
        response = await runAnovaTest(samples, alpha);
      }
      
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error running hypothesis test');
    } finally {
      setLoading(false);
    }
  };

  const renderTestInputs = () => {
    if (testType === 't-test') {
      return (
        <>
          <div className="form-group">
            <label>T-Test Type</label>
            <select 
              value={tTestType} 
              onChange={(e) => setTTestType(e.target.value)}
            >
              <option value="one-sample">One Sample</option>
              <option value="two-sample-independent">Two Sample (Independent)</option>
              <option value="two-sample-paired">Two Sample (Paired)</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Sample 1 (comma-separated values)</label>
            <textarea 
              value={sample1} 
              onChange={(e) => setSample1(e.target.value)}
              rows="4"
              placeholder="1.2, 2.3, 3.4, 4.5, 5.6"
            />
          </div>
          
          {tTestType !== 'one-sample' && (
            <div className="form-group">
              <label>Sample 2 (comma-separated values)</label>
              <textarea 
                value={sample2} 
                onChange={(e) => setSample2(e.target.value)}
                rows="4"
                placeholder="1.5, 2.7, 3.2, 4.8, 5.3"
              />
            </div>
          )}
          
          {tTestType === 'one-sample' && (
            <div className="form-group">
              <label>Population Mean (μ₀)</label>
              <input 
                type="number" 
                value={populationMean} 
                onChange={(e) => setPopulationMean(parseFloat(e.target.value))}
                step="0.1"
              />
            </div>
          )}
        </>
      );
    } else if (testType === 'chi-square') {
      return (
        <>
          <div className="form-group">
            <label>Observed Frequencies (comma-separated values)</label>
            <textarea 
              value={sample1} 
              onChange={(e) => setSample1(e.target.value)}
              rows="4"
              placeholder="10, 15, 20, 25, 30"
            />
          </div>
          
          <div className="form-group">
            <label>Expected Frequencies (comma-separated values)</label>
            <textarea 
              value={sample2} 
              onChange={(e) => setSample2(e.target.value)}
              rows="4"
              placeholder="12, 18, 18, 22, 30"
            />
          </div>
        </>
      );
    } else if (testType === 'anova') {
      return (
        <div className="form-group">
          <label>Sample Groups (semicolon-separated, comma-separated values within groups)</label>
          <textarea 
            value={sample1} 
            onChange={(e) => setSample1(e.target.value)}
            rows="6"
            placeholder="1.2, 2.3, 3.4, 4.5; 2.1, 3.2, 4.3, 5.4; 3.0, 4.1, 5.2, 6.3"
          />
        </div>
      );
    }
    
    return null;
  };

  return (
    <div>
      <h2>Hypothesis Testing</h2>
      
      <div className="form-group">
        <label>Test Type</label>
        <select 
          value={testType} 
          onChange={(e) => setTestType(e.target.value)}
        >
          <option value="t-test">T-Test</option>
          <option value="chi-square">Chi-Square Test</option>
          <option value="anova">ANOVA</option>
        </select>
      </div>
      
      {renderTestInputs()}
      
      <div className="form-group">
        <label>Significance Level (α)</label>
        <input 
          type="number" 
          value={alpha} 
          onChange={(e) => setAlpha(parseFloat(e.target.value))}
          step="0.01"
          min="0.01"
          max="0.1"
        />
      </div>
      
      <button onClick={runTest} disabled={loading}>
        {loading ? 'Running Test...' : 'Run Test'}
      </button>
      
      {error && <div className="error">{error}</div>}
      
      {result && (
        <div className="result-container">
          <h3>Test Results</h3>
          
          {testType === 't-test' && (
            <>
              <p><strong>Test Type:</strong> {result.testType}</p>
              <p><strong>Test Statistic:</strong> {result.statistic.toFixed(4)}</p>
              <p><strong>Critical Value:</strong> ±{result.criticalValue.toFixed(4)}</p>
              <p><strong>Significance Level:</strong> {result.alpha}</p>
              <p><strong>Conclusion:</strong> {result.conclusion}</p>
            </>
          )}
          
          {testType === 'chi-square' && (
            <>
              <p><strong>Chi-Square Statistic:</strong> {result.statistic.toFixed(4)}</p>
              <p><strong>Degrees of Freedom:</strong> {result.df}</p>
              <p><strong>p-value:</strong> {result.pValue.toFixed(4)}</p>
              <p><strong>Significance Level:</strong> {result.alpha}</p>
              <p><strong>Conclusion:</strong> {result.conclusion}</p>
            </>
          )}
          
          {testType === 'anova' && (
            <>
              <p><strong>F-Value:</strong> {result.fValue.toFixed(4)}</p>
              <p><strong>Degrees of Freedom (Between):</strong> {result.dfBetween}</p>
              <p><strong>Degrees of Freedom (Within):</strong> {result.dfWithin}</p>
              <p><strong>Degrees of Freedom (Total):</strong> {result.dfTotal}</p>
              <p><strong>p-value:</strong> {result.pValue.toFixed(4)}</p>
              <p><strong>Significance Level:</strong> {result.alpha}</p>
              <p><strong>Conclusion:</strong> {result.conclusion}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default HypothesisTesting;