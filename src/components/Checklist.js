import React, { useState } from 'react';

function Checklist({ token, onClose }) {
  const [name, setName] = useState('');
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { key: '', label: '', type: 'BOOLEAN', required: false, options: [] }
    ]);
  };

  const updateQuestion = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    if (field === 'type' && !['DROPDOWN', 'MULTI_SELECT'].includes(value)) {
      newQuestions[index].options = [];
    }
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const cleanedQuestions = questions.map(q => {
        const { options, multiple, ...rest } = q;
        if (['DROPDOWN', 'MULTI_SELECT'].includes(q.type)) {
          return { ...rest, options };
        } else if (q.type === 'IMAGE') {
          return { ...rest, multiple };
        } else {
          return rest;
        }
      });
      const response = await fetch('https://procurement-i48n.onrender.com/api/checklists/createchecklist', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, questions: cleanedQuestions }),
      });
      const data = await response.json();
      if (response.ok) {
        alert('Checklist created successfully');
        setName('');
        setQuestions([]);
        if (onClose) onClose();
      } else {
        setError(data.message || 'Failed to create checklist');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ fontFamily: 'serif' }}>
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h2 style={{ textAlign: 'center', fontSize: '1.5rem' }}>Create Checklist</h2>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label>Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <h3>Questions</h3>
            {questions.map((q, index) => (
              <div key={index} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
                <div className="mb-3">
                  <label>Key</label>
                  <input
                    type="text"
                    className="form-control"
                    value={q.key}
                    onChange={(e) => updateQuestion(index, 'key', e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label>Label</label>
                  <input
                    type="text"
                    className="form-control"
                    value={q.label}
                    onChange={(e) => updateQuestion(index, 'label', e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label>Type</label>
                  <select
                    className="form-control"
                    value={q.type}
                    onChange={(e) => updateQuestion(index, 'type', e.target.value)}
                  >
                    <option value="BOOLEAN">Boolean</option>
                    <option value="DROPDOWN">Dropdown</option>
                    <option value="MULTI_SELECT">Multi Select</option>
                    <option value="TEXT">Text</option>
                    <option value="IMAGE">Image</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label>Required</label>
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => updateQuestion(index, 'required', e.target.checked)}
                  />
                </div>
                {(q.type === 'DROPDOWN' || q.type === 'MULTI_SELECT') && (
                  <div className="mb-3">
                    <label>Options (comma separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={q.options.join(', ')}
                      onChange={(e) =>
                        updateQuestion(
                          index,
                          'options',
                          e.target.value.split(',').map(opt => opt.trim()).filter(opt => opt.length > 0)
                        )
                      }
                    />
                  </div>
                )}
                {/* Remove options for all other types */}
                {q.type === 'IMAGE' && (
                  <div className="mb-3">
                    <label>Multiple</label>
                    <input
                      type="checkbox"
                      checked={q.multiple}
                      onChange={(e) => updateQuestion(index, 'multiple', e.target.checked)}
                    />
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setQuestions(questions.filter((_, i) => i !== index))}
                >
                  Remove Question
                </button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={addQuestion}>
                Add Question
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ backgroundColor: 'oklch(65% 0.13 200)' }}
              >
                Create Checklist
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Checklist;
