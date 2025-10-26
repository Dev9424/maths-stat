// client/src/App.js
import React, { useState } from 'react';
import './App.css';
import DistributionExplorer from './components/DistributionExplorer';
import HypothesisTesting from './components/HypothesisTesting';
import RegressionAnalysis from './components/RegressionAnalysis';
import DataGenerator from './components/DataGenerator';
import SavedAnalyses from './components/SavedAnalyses'; // NEW: Import

function App() {
  const [activeTab, setActiveTab] = useState('distribution');

  return (
    <div className="App">
      <header className="App-header">
        <h1>StatEdu - Statistical Analysis & Probability Learning Platform</h1>
      </header>
      
      <div className="tabs">
        <button className={activeTab === 'distribution' ? 'active' : ''} onClick={() => setActiveTab('distribution')}>
          Distribution Explorer
        </button>
        <button className={activeTab === 'hypothesis' ? 'active' : ''} onClick={() => setActiveTab('hypothesis')}>
          Hypothesis Testing
        </button>
        <button className={activeTab === 'regression' ? 'active' : ''} onClick={() => setActiveTab('regression')}>
          Regression Analysis
        </button>
        <button className={activeTab === 'data' ? 'active' : ''} onClick={() => setActiveTab('data')}>
          Data Generator
        </button>
        {/* --- NEW: Tab for Saved Analyses --- */}
        <button className={activeTab === 'saved' ? 'active' : ''} onClick={() => setActiveTab('saved')}>
          My Analyses
        </button>
      </div>
      
      <div className="content">
        {activeTab === 'distribution' && <DistributionExplorer />}
        {activeTab === 'hypothesis' && <HypothesisTesting />}
        {activeTab === 'regression' && <RegressionAnalysis />}
        {activeTab === 'data' && <DataGenerator />}
        {/* --- NEW: Render the SavedAnalyses component --- */}
        {activeTab === 'saved' && <SavedAnalyses />}
      </div>
    </div>
  );
}

export default App;