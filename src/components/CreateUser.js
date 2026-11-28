import React, { useState, useEffect } from 'react';

function CreateUser({ token, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    phone: '',
    managerId: ''
  });
  const [managers, setManagers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('https://procurement-i48n.onrender.com/api/auth/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setManagers(data.data);
        } else {
          setError('Failed to fetch users');
        }
      } catch (err) {
        setError('Network error');
      }
    };
    fetchUsers();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('https://procurement-i48n.onrender.com/api/auth/register', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        setError(data.message || 'Failed to create user');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center',fontFamily: 'serif'}}>
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', width: '400px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '1.5rem' }}>Create User</h1>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Name</label>
            <input type="text" className="form-control" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div className="mb-3">
            <label>Email</label>
            <input type="email" className="form-control" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          </div>
          <div className="mb-3">
            <label>Password</label>
            <input type="password" className="form-control" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
          </div>
          <div className="mb-3">
            <label>Role</label>
            <select className="form-control" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} required>
              <option value="">Select Role</option>
              <option value="ADMIN">Admin</option>
              <option value="CLIENT">Client</option>
              <option value="PROCUREMENT_MANAGER">Procurement Manager</option>
              <option value="INSPECTION_MANAGER">Inspection Manager</option>



            </select>
          </div>
          <div className="mb-3">
            <label>Phone</label>
            <input type="text" className="form-control" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
          </div>
          <div className="mb-3">
            <label>Manager</label>
            <select className="form-control" value={formData.managerId} onChange={(e) => setFormData({...formData, managerId: e.target.value})} required>
              <option value="">Select Manager</option>
              {managers.map(manager => <option key={manager._id} value={manager._id}>{manager.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                backgroundColor: 'oklch(65% 0.13 200)',
                color: 'white',
                border: 'none',
                fontWeight: 500,
                fontFamily: 'serif',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              Create
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateUser;
