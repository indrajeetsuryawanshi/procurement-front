import React, { useState } from 'react';

function Login({ onSwitchToSignup, onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(''); // Clear previous errors
    try {
      const response = await fetch('https://procurement-i48n.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: identifier,
          password: password,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        onLoginSuccess();
      } else {
        setErrorMessage(data.message || 'Login failed');
      }
    } catch (error) {
      setErrorMessage('Network error');
    }
  };

  return (
    <div
      className="container-fluid min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        fontFamily: 'serif',
        backgroundImage: "url('/top-view-truck-boxes.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '100vh',
        width: '100vw',
        margin: 0,
        padding: 0,
        border:'1px'
      }}
    >
      <div className="row justify-content-center w-100">
        <div
          className="col-md-6 d-flex flex-column justify-content-center"
          style={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '40px 20px', // Increased vertical padding
            background: 'rgba(255,255,255,0.92)',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
            margin: '40px 0',
            minHeight: '480px', // Increased minHeight for taller form
            height: '520px',    // Set a fixed height for even more height
            maxWidth: '420px',
          }}
        >
          <h1 style={{ textAlign: 'center', fontSize: '1.5rem' }}>Login</h1>
          <form
            onSubmit={handleSubmit}
            className="flex-grow-1 d-flex flex-column justify-content-between"
            style={{ minHeight: '320px' }}
          >
            <div>
              <div className="mb-3" style={{ marginTop: '1.5rem' }}>
                <label>Email or Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  style={{ marginTop: '0.5rem' }}
                />
              </div>
              <div className="mb-3" style={{ marginTop: '1.5rem' }}>
                <label>Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ marginTop: '0.5rem' }}
                />
              </div>
              {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
            </div>
            <button
              type="submit"
              className="btn btn-lg mt-3"
              style={{
                backgroundColor: 'oklch(65% 0.13 200)',
                color: 'white',
                border: 'none',
                fontWeight: 500,
                fontFamily: 'serif',
                cursor: 'pointer',
                width: '100%',
                alignSelf: 'flex-end'
              }}
            >
              Login
            </button>
          </form>
          <p className="mt-3">
            Don't have an account?{' '}
            <button type="button" onClick={onSwitchToSignup} className="btn btn-link p-0">
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
