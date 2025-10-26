import React, { useState } from 'react';
import { generateDistributionData, generateCorrelatedData } from '../services/api';

const DataGenerator = () => {
  const [dataType, setDataType] = useState('distribution');
  const [distribution, setDistribution] = useState('normal');
  const [params, setParams] = useState({
    mean: 0,
    std: 1,
    rate: 1,
    min: 0,
    max: 1,
    dof: 5,
    d1: 5,
    d2: 5,
    n: 10,
    p: 0.5,
    lambda: 5,
    correlation: 0.5,
    xDistribution: 'normal',
    xParams: { mean: 0, std: 1, min: 0, max: 1 },
    noiseStd: 0.5
  });
  const [size, setSize] = useState(100);
  const [seed, setSeed] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const generateData = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      let response;
      
      if (dataType === 'distribution') {
        response = await generateDistributionData(distribution, params, size, seed || undefined);
      } else if (dataType === 'correlated') {
        response = await generateCorrelatedData(
          size, 
          params.correlation, 
          params.xDistribution, 
          params.xParams, 
          params.noiseStd
        );
      }
      
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error generating data');
    } finally {
      setLoading(false);
    }
  };

  const handleParamChange = (param, value) => {
    setParams(prev => ({
      ...prev,
      [param]: parseFloat(value)
    }));
  };

  const handleXParamChange = (param, value) => {
    setParams(prev => ({
      ...prev,
      xParams: {
        ...prev.xParams,
        [param]: parseFloat(value)
      }
    }));
  };

  const renderParameterInputs = () => {
    if (dataType === 'distribution') {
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
        case 'uniform':
          return (
            <>
              <div className="form-group">
                <label>Minimum</label>
                <input 
                  type="number" 
                  value={params.min} 
                  onChange={(e) => handleParamChange('min', e.target.value)}
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Maximum</label>
                <input 
                  type="number" 
                  value={params.max} 
                  onChange={(e) => handleParamChange('max', e.target.value)}
                  step="0.1"
                />
              </div>
            </>
          );
        case 'chi-square':
        case 't':
          return (
            <div className="form-group">
              <label>Degrees of Freedom</label>
              <input 
                type="number" 
                value={params.dof} 
                onChange={(e) => handleParamChange('dof', e.target.value)}
                step="1"
                min="1"
              />
            </div>
          );
        case 'f':
          return (
            <>
              <div className="form-group">
                <label>Degrees of Freedom (d₁)</label>
                <input 
                  type="number" 
                  value={params.d1} 
                  onChange={(e) => handleParamChange('d1', e.target.value)}
                  step="1"
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Degrees of Freedom (d₂)</label>
                <input 
                  type="number" 
                  value={params.d2} 
                  onChange={(e) => handleParamChange('d2', e.target.value)}
                  step="1"
                  min="1"
                />
              </div>
            </>
          );
        case 'binomial':
          return (
            <>
              <div className="form-group">
                <label>Number of Trials (n)</label>
                <input 
                  type="number" 
                  value={params.n} 
                  onChange={(e) => handleParamChange('n', e.target.value)}
                  step="1"
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Probability of Success (p)</label>
                <input 
                  type="number" 
                  value={params.p} 
                  onChange={(e) => handleParamChange('p', e.target.value)}
                  step="0.01"
                  min="0"
                  max="1"
                />
              </div>
            </>
          );
        case 'poisson':
          return (
            <div className="form-group">
              <label>Rate (λ)</label>
              <input 
                type="number" 
                value={params.lambda} 
                onChange={(e) => handleParamChange('lambda', e.target.value)}
                step="0.1"
                min="0.1"
              />
            </div>
          );
        default:
          return null;
      }
    } else if (dataType === 'correlated') {
      return (
        <>
          <div className="form-group">
            <label>Correlation Coefficient</label>
            <input 
              type="number" 
              value={params.correlation} 
              onChange={(e) => handleParamChange('correlation', e.target.value)}
              step="0.1"
              min="-1"
              max="1"
            />
          </div>
          
          <div className="form-group">
            <label>X Distribution</label>
            <select 
              value={params.xDistribution} 
              onChange={(e) => handleParamChange('xDistribution', e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="uniform">Uniform</option>
            </select>
          </div>
          
          {params.xDistribution === 'normal' && (
            <>
              <div className="form-group">
                <label>X Mean</label>
                <input 
                  type="number" 
                  value={params.xParams.mean} 
                  onChange={(e) => handleXParamChange('mean', e.target.value)}
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>X Standard Deviation</label>
                <input 
                  type="number" 
                  value={params.xParams.std} 
                  onChange={(e) => handleXParamChange('std', e.target.value)}
                  step="0.1"
                  min="0.1"
                />
              </div>
            </>
          )}
          
          {params.xDistribution === 'uniform' && (
            <>
              <div className="form-group">
                <label>X Minimum</label>
                <input 
                  type="number" 
                  value={params.xParams.min} 
                  onChange={(e) => handleXParamChange('min', e.target.value)}
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>X Maximum</label>
                <input 
                  type="number" 
                  value={params.xParams.max} 
                  onChange={(e) => handleXParamChange('max', e.target.value)}
                  step="0.1"
                />
              </div>
            </>
          )}
          
          <div className="form-group">
            <label>Noise Standard Deviation</label>
            <input 
              type="number" 
              value={params.noiseStd} 
              onChange={(e) => handleParamChange('noiseStd', e.target.value)}
              step="0.1"
              min="0.1"
            />
          </div>
        </>
      );
    }
    
    return null;
  };

  const downloadData = () => {
    if (!result) return;
    
    let content;
    let filename;
    
    if (dataType === 'distribution') {
      content = result.data.join('\n');
      filename = `${result.distribution}_data.csv`;
    } else if (dataType === 'correlated') {
      let csvContent = 'x,y\n';
      for (let i = 0; i < result.x.length; i++) {
        csvContent += `${result.x[i]},${result.y[i]}\n`;
      }
      content = csvContent;
      filename = 'correlated_data.csv';
    }
    
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div>
      <h2>Data Generator</h2>
      
      <div className="form-group">
        <label>Data Type</label>
        <select 
          value={dataType} 
          onChange={(e) => setDataType(e.target.value)}
        >
          <option value="distribution">Distribution Sample</option>
          <option value="correlated">Correlated Data</option>
        </select>
      </div>
      
      {dataType === 'distribution' && (
        <div className="form-group">
          <label>Distribution Type</label>
          <select 
            value={distribution} 
            onChange={(e) => setDistribution(e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="exponential">Exponential</option>
            <option value="uniform">Uniform</option>
            <option value="chi-square">Chi-Square</option>
            <option value="t">Student's t</option>
            <option value="f">F-Distribution</option>
            <option value="binomial">Binomial</option>
            <option value="poisson">Poisson</option>
          </select>
        </div>
      )}
      
      <div className="form-row">
        {renderParameterInputs()}
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Sample Size</label>
          <input 
            type="number" 
            value={size} 
            onChange={(e) => setSize(parseInt(e.target.value))}
            min="10"
            max="10000"
            step="10"
          />
        </div>
        
        <div className="form-group">
          <label>Random Seed (optional)</label>
          <input 
            type="text" 
            value={seed} 
            onChange={(e) => setSeed(e.target.value)}
            placeholder="Leave empty for random"
          />
        </div>
      </div>
      
      <button onClick={generateData} disabled={loading}>
        {loading ? 'Generating...' : 'Generate Data'}
      </button>
      
      {error && <div className="error">{error}</div>}
      
      {result && (
        <div className="result-container">
          <h3>Generated Data</h3>
          
          {dataType === 'distribution' && (
            <>
              <p><strong>Distribution:</strong> {result.distribution}</p>
              <p><strong>Sample Size:</strong> {result.size}</p>
              
              <h4>Statistics</h4>
              <p><strong>Mean:</strong> {result.stats.mean.toFixed(4)}</p>
              <p><strong>Median:</strong> {result.stats.median.toFixed(4)}</p>
              <p><strong>Standard Deviation:</strong> {result.stats.stdev.toFixed(4)}</p>
              <p><strong>Min:</strong> {result.stats.min.toFixed(4)}</p>
              <p><strong>Max:</strong> {result.stats.max.toFixed(4)}</p>
              <p><strong>Skewness:</strong> {result.stats.skewness.toFixed(4)}</p>
              <p><strong>Kurtosis:</strong> {result.stats.kurtosis.toFixed(4)}</p>
              
              <h4>First 10 Values</h4>
              <p>{result.data.slice(0, 10).map(d => d.toFixed(4)).join(', ')}</p>
            </>
          )}
          
          {dataType === 'correlated' && (
            <>
              <p><strong>Sample Size:</strong> {result.size}</p>
              <p><strong>Actual Correlation:</strong> {result.correlation.toFixed(4)}</p>
              
              <h4>First 10 Pairs</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>X</th>
                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Y</th>
                  </tr>
                </thead>
                <tbody>
                  {result.x.slice(0, 10).map((x, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #ddd', padding: '8px' }}>{x.toFixed(4)}</td>
                      <td style={{ border: '1px solid #ddd', padding: '8px' }}>{result.y[i].toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          
          <button onClick={downloadData} style={{ marginTop: '15px' }}>
            Download Data
          </button>
        </div>
      )}
    </div>
  );
};

export default DataGenerator;