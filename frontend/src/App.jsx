import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';
import Resources from './Resources';
import Bookings from './Bookings';
import Memberships from './Memberships';
import Billing from './Billing';
import Profile from './Profile';
import Admin from './Admin';

function Navbar({ user, onLogout }) {
  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          CoWorking
        </Typography>
        {user && (
          <>
            <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
            <Button color="inherit" component={Link} to="/resources">Recursos</Button>
            <Button color="inherit" component={Link} to="/memberships">Memberships</Button>
            <Button color="inherit" component={Link} to="/bookings">Bookings</Button>
            <Button color="inherit" component={Link} to="/billing">Billing</Button>
            <Button color="inherit" component={Link} to="/profile">Perfil</Button>
            {user.role === 'admin' && <Button color="inherit" component={Link} to="/admin">Admin</Button>}
            <Button color="inherit" onClick={onLogout}>Sair</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
const token = localStorage.getItem('token');
// Adicionado para debug rápido ↓
console.log('TOKEN ENVIADO:', token);
if (token) {
      fetch('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(d => {
          if (d.success && d.user) {
            setUser(d.user);
          } else {
            setUser(null);
            localStorage.removeItem('token');
          }
          setLoading(false);
        })
        .catch(() => {
          setUser(null);
          localStorage.removeItem('token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) return (
    <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh"><Typography variant="h6">Carregando...</Typography></Box>
  );

  return (
    <Router>
      <CssBaseline />
      <Navbar user={user} onLogout={handleLogout} />
      <Box sx={{maxWidth: 900, margin: '40px auto', padding: 2}}>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={setUser} />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register onRegister={setUser} />} />
          <Route path="/dashboard" element={<ProtectedRoute user={user}><Dashboard user={user} /></ProtectedRoute>} />
<Route path="/resources" element={<ProtectedRoute user={user}><Resources /></ProtectedRoute>} />
           <Route path="/memberships" element={<ProtectedRoute user={user}><Memberships /></ProtectedRoute>} />
           <Route path="/bookings" element={<ProtectedRoute user={user}><Bookings user={user} /></ProtectedRoute>} />
           <Route path="/billing" element={<ProtectedRoute user={user}><Billing /></ProtectedRoute>} />
           <Route path="/profile" element={<ProtectedRoute user={user}><Profile user={user} onUserUpdate={setUser} /></ProtectedRoute>} />
           <Route path="/admin" element={<ProtectedRoute user={user && user.role === 'admin'}><Admin /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </Box>
    </Router>
  );
}

export default App;
