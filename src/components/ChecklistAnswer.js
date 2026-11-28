import React, { useState, useEffect } from 'react';

function ChecklistAnswer({ orderId, token, onClose }) {
  const [checklist, setChecklist] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        // First, fetch the order to get checklistId
        const orderRes = await fetch(`https://procurement-i48n.onrender.com/api/orders/${orderId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) throw new Error('Failed to fetch order');

        // orderData is the full API response, checklistId is inside orderData.data
        const checklistId = orderData.data?.checklistId;
        if (!checklistId) {
          setError('Checklist ID not found in order');
          setLoading(false);
          return;
        }
        const checklistRes = await fetch(`https://procurement-i48n.onrender.com/api/checklists/${checklistId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const checklistData = await checklistRes.json();
        if (checklistRes.ok) {
          // Defensive: checklistData may be { data: { ... } } or just { ... }
          // Try to extract questions array safely
          let checklistObj = checklistData.data ? checklistData.data : checklistData;
          // If questions is not an array, set to empty array
          if (!Array.isArray(checklistObj.questions)) {
            checklistObj.questions = [];
          }
          setChecklist(checklistObj);
        } else {
          setError('Failed to fetch checklist');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetchChecklist();
  }, [orderId, token]);

  const handleInputChange = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (key, files) => {
    setAnswers(prev => ({ ...prev, [key]: files }));
  };

  // For checkbox group (driver_details)
  const handleCheckboxGroupChange = (key, option, checked) => {
    setAnswers(prev => {
      const prevArr = Array.isArray(prev[key]) ? prev[key] : [];
      if (checked) {
        // Add option
        return { ...prev, [key]: [...prevArr, option] };
      } else {
        // Remove option
        return { ...prev, [key]: prevArr.filter(v => v !== option) };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(answers).forEach(key => {
      const value = answers[key];
      if (Array.isArray(value)) {
        value.forEach(v => formData.append(key, v));
      } else {
        formData.append(key, value);
      }
    });

    try {
      const response = await fetch(`https://procurement-i48n.onrender.com/api/answers/${orderId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        alert('Answers submitted successfully');
        if (onClose) onClose();
      } else {
        setError(data.message || 'Failed to submit answers');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  if (loading) return <div>Loading...</div>;

  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  // Defensive: checklist?.questions must be an array
  const questions = Array.isArray(checklist?.questions) ? checklist.questions : [];

  return (
    <div style={{ fontFamily: 'serif' }}>   
      <h3>Answer Checklist: {checklist?.name}</h3>
      <form onSubmit={handleSubmit}>
        {questions.length === 0 && (
          <div style={{ color: 'gray', marginBottom: '1rem' }}>
            No questions found in this checklist.
          </div>
        )}
        {questions.map((q, index) => (
          <div key={index} className="mb-3">
            <label className="form-label">
              {q.label} {q.required && '*'}
            </label>
            {q.type === 'TEXT' && (
              <input
                type="text"
                className="form-control"
                onChange={(e) => handleInputChange(q.key, e.target.value)}
                required={q.required}
              />
            )}
            {q.type === 'NUMBER' && (
              <input
                type="number"
                className="form-control"
                onChange={(e) => handleInputChange(q.key, e.target.value)}
                required={q.required}
              />
            )}
            {(q.type === 'SELECT' || q.type === 'DROPDOWN') && q.key !== 'driver_details' && (
              <select
                className="form-control"
                onChange={(e) => handleInputChange(q.key, e.target.value)}
                required={q.required}
              >
                <option value="">Select</option>
                {(Array.isArray(q.options) ? q.options : []).map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            )}
            {/* For driver_details, use checkboxes for multi-select */}
            {q.key === 'driver_details' && (
              <div>
                {(Array.isArray(q.options) ? q.options : []).map((opt, i) => (
                  <div key={i} className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`${q.key}-${i}`}
                      value={opt}
                      checked={Array.isArray(answers[q.key]) ? answers[q.key].includes(opt) : false}
                      onChange={e => handleCheckboxGroupChange(q.key, opt, e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor={`${q.key}-${i}`}>
                      {opt}
                    </label>
                  </div>
                ))}
              </div>
            )}
            {q.type === 'IMAGE' && (
              <input
                type="file"
                className="form-control"
                multiple={q.multiple}
                onChange={(e) => handleFileChange(q.key, Array.from(e.target.files))}
                required={q.required}
              />
            )}
            {q.type === 'BOOLEAN' && (
              <select
                className="form-control"
                onChange={(e) => handleInputChange(q.key, e.target.value)}
                required={q.required}
              >
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            )}
            {q.type === 'MULTI_SELECT' && (
              <select
                className="form-control"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
                  handleInputChange(q.key, selected);
                }}
                required={q.required}
                value={answers[q.key] || []}
              >
                {(Array.isArray(q.options) ? q.options : []).map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            )}
          </div>
        ))}
        <button type="submit" className="btn btn-primary" disabled={questions.length === 0}>Submit Answers</button>
      </form>
    </div>
  );
}

export default ChecklistAnswer;