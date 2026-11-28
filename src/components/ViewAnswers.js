import React, { useState, useEffect } from 'react';

function ViewAnswers({ orderId, token, onClose }) {
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnswers = async () => {
      try {
        const response = await fetch(`https://procurement-i48n.onrender.com/api/answers/${orderId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) {
          setAnswers(data.data || []);
        } else {
          setError(data.message || 'Failed to fetch answers');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetchAnswers();
  }, [orderId, token]);

  if (loading) return <div>Loading...</div>;

  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  if (answers.length === 0) return <div>No answers found for this order.</div>;

  return (
    <div style={{ fontFamily: 'serif' }}>
      <h4>Answers for Order</h4>
      {answers.map((answer, index) => (
        <div key={index} style={{ marginBottom: '1rem', border: '1px solid #ccc', padding: '1rem' }}>
          <h5>Checklist: {answer.snapshotChecklist?.name}</h5>
          <div>
        
          </div>
          <ul>
  {answer.entries.map((entry, i) => (
    <li key={i}>
      <strong>{entry.key}:</strong>{' '}
      {Array.isArray(entry.value) ? (
        entry.key === "loading" ? (
          <div className="flex gap-2 mt-1">
            {entry.value.map((imgUrl, idx) => (
              <img
                key={idx}
                src={imgUrl}
                alt={`uploaded-${idx}`}
                className="w-20 h-20 object-cover rounded"
              />
            ))}
          </div>
        ) : (
          entry.value.join(', ')
        )
      ) : (
        entry.value
      )}
    </li>
  ))}
</ul>

          <p><small>Submitted at: {new Date(answer.createdAt).toLocaleString()}</small></p>
        </div>
      ))}
    </div>
  );
}

export default ViewAnswers;
