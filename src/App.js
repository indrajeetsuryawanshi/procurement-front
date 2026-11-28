import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import UserList from './components/UserList';
import ShowChecklist from './components/ShowChecklist';
import ShowOrderList from './components/ShowOrderList';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [token, setToken] = React.useState('');
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      setIsAuthenticated(true);
      if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/signup') {
        navigate('/user');
      }
    }
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setIsAuthenticated(false);
    navigate('/login');
  };

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={
          <main className="w-full min-h-screen flex items-center justify-center" style={{ backgroundColor: 'oklch(96.9% 0.015 12.422)' }}>
            <Login
              onSwitchToSignup={() => navigate('/signup')}
              onLoginSuccess={() => {
                setToken(localStorage.getItem('token'));
                setIsAuthenticated(true);
                navigate('/user');
              }}
            />
          </main>
        } />
        <Route path="/signup" element={
          <main className="w-full min-h-screen flex items-center justify-center" style={{ backgroundColor: 'oklch(96.9% 0.015 12.422)' }}>
            <Signup
              onSwitchToLogin={() => navigate('/login')}
              onSignupSuccess={() => {
                setIsAuthenticated(true);
                navigate('/user');
              }}
            />
          </main>
        } />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="App w-screen min-h-screen" style={{ backgroundColor: 'oklch(96.9% 0.015 12.422)' }}>
      {/* Header */}
      <div className="w-full h-40 [background-color:oklch(89.2%_0.058_10.001)] fixed top-0 left-0 flex items-center justify-between px-8 z-10">
        <h1 className="font-serif text-4xl font-medium">Procure Management</h1>
        <nav>
          <ul className="flex gap-6 font-serif text-xl font-medium">
            <li>
              <button
                className={`p-2 ${location.pathname === '/user' ? 'underline' : ''}`}
                onClick={() => navigate('/user')}
              >
                User
              </button>
            </li>
            <li>
              <button
                className={`p-2 ${location.pathname === '/order' ? 'underline' : ''}`}
                onClick={() => navigate('/order')}
              >
                Order
              </button>
            </li>
            <li>
              <button
                className={`p-2 ${location.pathname === '/checklist' ? 'underline' : ''}`}
                onClick={() => navigate('/checklist')}
              >
                Checklist
              </button>
            </li>
            <li>
              <button
                className="p-2"
                onClick={handleLogout}
                onMouseOver={e => {
                  e.currentTarget.style.backgroundColor = 'grey';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'black';
                }}
              >
                Logout
              </button>
            </li>
          </ul>
        </nav>
      </div>
      {/* Main Section */}
      <main
        className="w-full"
        style={{
          minHeight: 'calc(100vh - 10rem)', // 10rem = 160px = h-40
          marginTop: '10rem', // push below header
          backgroundColor: 'oklch(96.9% 0.015 12.422)',
          overflowY: 'auto',
        }}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/user" replace />} />
          <Route path="/user" element={<UserList token={token} />} />
          <Route path="/order" element={<ShowOrderList token={token} />} />
          <Route path="/checklist" element={<ShowChecklist token={token} />} />
          <Route path="*" element={<div>Page Not Found</div>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
