import React, { useState, useEffect } from 'react';

function CreateOrder({ token, onClose }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [checklistId, setChecklistId] = useState('');
  const [inspectionManagerId, setInspectionManagerId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [checklists, setChecklists] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, checklistsRes] = await Promise.all([
          fetch('https://procurement-i48n.onrender.com/api/users', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch('https://procurement-i48n.onrender.com/api/checklists', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
        ]);
        const usersData = await usersRes.json();
        const checklistsData = await checklistsRes.json();
        if (usersRes.ok) setUsers(usersData.data || usersData);
        if (checklistsRes.ok) setChecklists(checklistsData.data || checklistsData);
      } catch (err) {
        console.error('Error fetching data', err);
      }
    };
    fetchData();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('https://procurement-i48n.onrender.com/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          clientId,
          checklistId,
          inspectionManagerId,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert('Order created successfully');
        setTitle('');
        setDescription('');
        setClientId('');
        setChecklistId('');
        setInspectionManagerId('');
        if (onClose) onClose();
      } else {
        setError(data.message || 'Failed to create order');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'serif' }}>
      <h3>Create Order</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <input
            type="text"
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Client</label>
          <select
            className="form-control"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
          >
            <option value="">Select Client</option>
            {users.filter(u => u.role === 'CLIENT').map(u => (
              <option key={u.id} value={u.id}>{u.name || u.email}</option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Checklist</label>
          <select
            className="form-control"
            value={checklistId}
            onChange={(e) => setChecklistId(e.target.value)}
            required
          >
            <option value="">Select Checklist</option>
            {checklists.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Inspection Manager</label>
          <select
            className="form-control"
            value={inspectionManagerId}
            onChange={(e) => setInspectionManagerId(e.target.value)}
            required
          >
            <option value="">Select Inspection Manager</option>
            {users.filter(u => u.role === 'INSPECTION_MANAGER').map(u => (
              <option key={u.id} value={u.id}>{u.name || u.email}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Order'}
        </button>
      </form>
    </div>
  );
}

export default CreateOrder;
