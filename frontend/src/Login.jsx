import { useState } from 'react';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'Falha no login');
        setLoading(false);
      } else {
        localStorage.setItem('token', data.token);
        onLogin(data.user);
        setLoading(false);
      }
    } catch (err) {
      setError('Erro ao conectar ao servidor');
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#09090b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: 'rgba(20,20,22,0.96)',
          borderRadius: 32,
          boxShadow: '0 10px 48px 0 rgba(0,0,0,0.22)',
          padding: '3.5rem 2rem',
          width: '100%',
          maxWidth: 430,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          border: '1px solid #1e293b'
        }}
      >
        <h2
          style={{
            color: '#fff',
            fontWeight: 700,
            fontSize: 40,
            marginBottom: 28,
            textAlign: 'center',
            letterSpacing: '1px',
            lineHeight: '1.1'
          }}
        >
          Entrar
        </h2>
<input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            marginBottom: 20,
            padding: '15px 1rem',
            borderRadius: 13,
            border: 'none',
            background: 'rgba(255,255,255,0.09)',
            color: '#fff',
            fontSize: 20,
            outline: 'none'
          }}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{
            width: '100%',
            marginBottom: 20,
            padding: '15px 1rem',
            borderRadius: 13,
            border: 'none',
            background: 'rgba(255,255,255,0.09)',
            color: '#fff',
            fontSize: 20,
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 13,
            border: 'none',
            background: 'linear-gradient(90deg, #2563eb 60%, #089981 100%)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 20,
            cursor: 'pointer',
            marginBottom: 10,
            marginTop: 6,
            opacity: loading ? 0.7 : 1,
            transition: 'all .2s'
          }}
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        {error && (
          <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)', borderRadius: 10, marginTop: 10, padding: '6px 0', width: '100%', textAlign: 'center', fontSize: 15 }}>
            {error}
          </div>
        )}
        <p style={{ fontSize: 14, color: '#cbd5e1', textAlign: 'center', marginTop: 20 }}>
          Ainda não tem conta?{' '}
          <a href="/register" style={{ color: '#60a5fa', textDecoration: 'underline', fontWeight: 500 }}>
            Criar conta
          </a>
        </p>
      </form>
    </div>
  );
}


