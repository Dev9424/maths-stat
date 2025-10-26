// client/src/components/SavedAnalyses.js
import React, { useState, useEffect } from 'react';
import { getAnalyses, deleteAnalysis } from '../services/api';

const SavedAnalyses = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const fetchAnalyses = async () => {
    try {
      const response = await getAnalyses();
      setAnalyses(response.data);
    } catch (err) {
      setError('Failed to fetch analyses');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this analysis?')) {
      try {
        await deleteAnalysis(id);
        // Refresh the list
        fetchAnalyses();
      } catch (err) {
        setError('Failed to delete analysis');
      }
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <h2>My Saved Analyses</h2>
      {analyses.length === 0 ? (
        <p>You haven't saved any analyses yet.</p>
      ) : (
        <div className="analysis-list">
          {analyses.map((analysis) => (
            <div key={analysis._id} className="analysis-item">
              <h3>{analysis.name}</h3>
              <p><strong>Type:</strong> {analysis.type}</p>
              <p><strong>Created:</strong> {new Date(analysis.createdAt).toLocaleString()}</p>
              <button onClick={() => handleDelete(analysis._id)}>Delete</button>
              {/* You could add a "Load" button here to populate the form with this analysis */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedAnalyses;