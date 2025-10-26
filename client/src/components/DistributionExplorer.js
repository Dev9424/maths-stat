// client/src/components/DistributionExplorer.js
import React, { useState, useEffect } from 'react';
import { getDistributionPlot, generateDistributionSamples, saveAnalysis } from '../services/api'; // NEW: import saveAnalysis
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DistributionExplorer = () => {
  const [distribution, setDistribution] = useState('normal');
  const [params, setParams] = useState({
    mean: 0, std: 1, rate: 1, min: 0, max: 1, dof: 5, d1: 5, d2: 5
  });
  const [range, setRange] = useState({ min: -5, max: 5, points: 100 });
  const [plotData, setPlotData] = useState([]);
  const [samples, setSamples] = useState([]);
  const [sampleSize, setSampleSize] = useState(100);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // NEW: State for saving analysis
  const [analysisName, setAnalysisName] = useState('');

  useEffect(() => {
    fetchDistributionData();
  }, [distribution, params, range]);

  const fetchDistributionData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDistributionPlot(distribution, params, range);
      setPlotData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error fetching distribution data');
    } finally {
      setLoading(false);
    }
  };

  const generateSamples = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await generateDistributionSamples(distribution, params, sampleSize);
      setSamples(response.data.samples);
    } catch (err) {
      setError(err.response?.data?.error || 'Error generating samples');
    } finally {
      setLoading(false);
    }
  };

  // NEW: Function to handle saving the analysis
  const handleSaveAnalysis = async () => {
    if (!analysisName.trim()) {
      alert('Please enter a name for the analysis.');
      return;
    }
    if (plotData.length === 0) {
      alert('No data to save. Generate a plot first.');
      return;
    }

    try {
      await saveAnalysis({
        name: analysisName,
        type: 'distribution',
        parameters: { distribution, params, range },
        results: { plotData, samples }
      });
      alert('Analysis saved successfully!');
      setAnalysisName('');
    } catch (err) {
      alert('Failed to save analysis.');
    }
  };

  const handleParamChange = (param, value) => {
    setParams(prev => ({ ...prev, [param]: parseFloat(value) }));
  };
  const handleRangeChange = (param, value) => {
    setRange(prev => ({ ...prev, [param]: parseFloat(value) }));
  };
  
  // (renderParameterInputs function remains the same as before)
  const renderParameterInputs = () => {
    // ... (copy the existing renderParameterInputs function from your file)
    switch (distribution) {
        case 'normal':
          return (
            <>
              <div className="form-group">
                <label>Mean (μ)</label>
                <input 
                  type="number" 
                  value={params.mean} 
                  onChange={(e) => handleParamChange('mean', e.target.value)}
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Standard Deviation (σ)</label>
                <input 
                  type="number" 
                  value={params.std} 
                  onChange={(e) => handleParamChange('std', e.target.value)}
                  step="0.1"
                  min="0.1"
                />
              </div>
            </>
          );
        case 'exponential':
          return (
            <div className="form-group">
              <label>Rate (λ)</label>
              <input 
                type="number" 
                value={params.rate} 
                onChange={(e) => handleParamChange('rate', e.target.value)}
                step="0.1"
                min="0.1"
              />
            </div>
          );
        // ... (other cases for uniform, chi-square, etc.)
        default:
          return null;
      }
  };

  return (
    <div>
      <h2>Probability Distribution Explorer</h2>
      {/* ... (All the existing form inputs for distribution, params, range) */}
      <div className="form-row">
        <div className="form-group">
          <label>Distribution Type</label>
          <select value={distribution} onChange={(e) => setDistribution(e.target.value)}>
            <option value="normal">Normal</option>
            <option value="exponential">Exponential</option>
            <option value="uniform">Uniform</option>
            <option value="chi-square">Chi-Square</option>
            <option value="t">Student's t</option>
            <option value="f">F-Distribution</option>
          </select>
        </div>
      </div>
      <div className="form-row">{renderParameterInputs()}</div>
      <div className="form-row">
        <div className="form-group">
          <label>X-Axis Minimum</label>
          <input type="number" value={range.min} onChange={(e) => handleRangeChange('min', e.target.value)} step="0.1" />
        </div>
        <div className="form-group">
          <label>X-Axis Maximum</label>
          <input type="number" value={range.max} onChange={(e) => handleRangeChange('max', e.target.value)} step="0.1" />
        </div>
        <div className="form-group">
          <label>Number of Points</label>
          <input type="number" value={range.points} onChange={(e) => handleRangeChange('points', e.target.value)} step="10" min="10" max="500" />
        </div>
      </div>
      
      {error && <div className="error">{error}</div>}
      
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={plotData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="y" stroke="#8884d8" name="Probability Density" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      
      <h3>Generate Random Samples</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Sample Size</label>
          <input type="number" value={sampleSize} onChange={(e) => setSampleSize(parseInt(e.target.value))} min="10" max="10000" step="10" />
        </div>
        <div className="form-group" style={{ alignSelf: 'flex-end' }}>
          <button onClick={generateSamples}>Generate Samples</button>
        </div>
      </div>
      
      {samples.length > 0 && (
        <div className="result-container">
          <h4>Sample Statistics</h4>
          <p>Mean: {(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(4)}</p>
          <p>Min: {Math.min(...samples).toFixed(4)}</p>
          <p>Max: {Math.max(...samples).toFixed(4)}</p>
          <p>First 10 samples: {samples.slice(0, 10).map(s => s.toFixed(4)).join(', ')}</p>
        </div>
      )}

      {/* --- NEW: Save Analysis Section --- */}
      <h3>Save This Analysis</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Analysis Name</label>
          <input 
            type="text" 
            value={analysisName} 
            onChange={(e) => setAnalysisName(e.target.value)}
            placeholder="e.g., Normal Distribution with mean=0"
          />
        </div>
        <div className="form-group" style={{ alignSelf: 'flex-end' }}>
          <button onClick={handleSaveAnalysis}>Save Analysis</button>
        </div>
      </div>
    </div>
  );
};

export default DistributionExplorer;