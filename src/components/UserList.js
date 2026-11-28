import React, { useState, useEffect } from 'react';
import CreateUser from './CreateUser';

export default function UserList({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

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
          setUsers(data.data);
        } else {
          setError(data.message || 'Failed to fetch users');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchUsers();
    }
  }, [token]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="w-full mt-2 px-4">
      <div
        className="d-flex justify-between items-center mb-1"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          // backgroundColor: 'oklch(89.2% 0.058 10.001)',
          padding: '0.5rem 1rem',
          borderRadius: '0.3rem',
        }}
      >
        <h2
          style={{
            fontFamily: 'serif',
            fontSize: '1.5rem',
            marginBottom: 0
          }}
          className="mb-0 font-bold"
        >
          User List
        </h2>
        <button
          type="button"
          className="btn btn-lg"
          style={{
            marginBottom: '0.5rem',
            marginRight: '0.5rem',
            backgroundColor: 'rgb(140, 200, 200)',
            color: 'white',
            border: 'none',
            fontWeight: 500,
            fontFamily: 'serif',
            cursor: 'pointer'
          }}
          onClick={() => setShowCreate(true)}
        >
          Create User
        </button>
      </div>

      {/* Decreased gap between heading and table */}
      <div style={{ height: '0.3rem' }}></div>

      <div style={{ maxHeight: 'calc(100vh - 10rem)', overflowY: 'auto' }}>
        <table className="table table-striped w-full" style={{ backgroundColor: 'oklch(89.2% 0.058 10.001)', color: 'white' }}>
          <thead style={{ position: 'sticky', top: 0, backgroundColor: 'oklch(89.2% 0.058 10.001)', zIndex: 5 }}>
            <tr>
              <th style={{ padding: '6px 8px' }}>Name</th>
              <th style={{ padding: '6px 8px' }}>Email</th>
              <th style={{ padding: '6px 8px' }}>Phone</th>
              <th style={{ padding: '6px 8px' }}>Role</th>
              <th style={{ padding: '6px 8px' }}>Created At</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user._id}>
                <td style={{ padding: '6px 8px' }}>{user.name}</td>
                <td style={{ padding: '6px 8px' }}>{user.email}</td>
                <td style={{ padding: '6px 8px' }}>{user.phone || 'N/A'}</td>
                <td style={{ padding: '6px 8px' }}>{user.role}</td>
                <td style={{ padding: '6px 8px' }}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showCreate && (
        <CreateUser
          token={token}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            // Refetch users
            const fetchUsers = async () => {
              try {
                const response = await fetch('https://procurement-i48n.onrender.com/api/auth/users', {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                  },
                });
                const data = await response.json();
                if (response.ok) {
                  setUsers(data.data);
                }
              } catch (err) {
                // Handle error if needed
              }
            };
            fetchUsers();
          }}
        />
      )}
    </div>
  );
}
