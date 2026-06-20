import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, GraduationCap, ArrowRight } from 'lucide-react';

const LOGIN_API_URL = 'https://campusweb-fsfqerb9aqbca6c0.italynorth-01.azurewebsites.net/api/Auth/login';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Styles aligned with DBV2 index.css
  const styles = {
    container: {
      height: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#020c1b', // var(--bg-deep)
      color: '#ddeeff', // var(--text-primary)
      fontFamily: "'Sora', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    },
    // Cosmic glowing backgrounds
    glow1: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(26, 111, 212, 0.08) 0%, rgba(2, 12, 27, 0) 70%)',
      top: '-10%',
      left: '-10%',
      pointerEvents: 'none',
    },
    glow2: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, rgba(2, 12, 27, 0) 70%)',
      bottom: '-10%',
      right: '-10%',
      pointerEvents: 'none',
    },
    // Scanline effect for cyber-BMS theme
    scanlines: {
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)',
      backgroundSize: '100% 4px',
      pointerEvents: 'none',
      opacity: 0.15,
    },
    card: {
      width: '420px',
      background: '#061223', // var(--bg-panel)
      border: '1px solid rgba(30, 100, 200, 0.2)', // var(--border-md)
      borderRadius: '16px',
      padding: '36px 32px',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 40px rgba(26, 111, 212, 0.12)',
      backdropFilter: 'blur(10px)',
      zIndex: 10,
      animation: 'fadeUp 0.4s both',
    },
    header: {
      textAlign: 'center',
      marginBottom: '28px',
    },
    logoBox: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '56px',
      height: '56px',
      borderRadius: '14px',
      background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(26, 111, 212, 0.15) 100%)',
      border: '1px solid rgba(14, 165, 233, 0.3)',
      marginBottom: '14px',
      boxShadow: '0 0 20px rgba(14, 165, 233, 0.25)',
    },
    title: {
      fontSize: '22px',
      fontWeight: 600,
      letterSpacing: '0.5px',
      marginBottom: '4px',
      background: 'linear-gradient(135deg, #0ea5e9 0%, #1a6fd4 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    subtitle: {
      fontSize: '11px',
      color: '#6a9ac4', // var(--text-secondary)
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '18px',
    },
    fieldGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    },
    label: {
      fontSize: '10px',
      color: '#6a9ac4', // var(--text-secondary)
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontWeight: 500,
    },
    inputContainer: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    },
    inputIcon: {
      position: 'absolute',
      left: '12px',
      color: '#2d4a6a', // var(--text-dim)
      pointerEvents: 'none',
      transition: 'color 0.2s',
    },
    input: {
      width: '100%',
      padding: '11px 40px 11px 36px',
      background: '#04122a', // var(--bg-deep)
      border: '1px solid rgba(30, 100, 200, 0.25)',
      borderRadius: '8px',
      color: '#ddeeff',
      fontSize: '13px',
      outline: 'none',
      fontFamily: "'Sora', sans-serif",
      transition: 'all 0.2s',
    },
    passwordToggle: {
      position: 'absolute',
      right: '12px',
      background: 'none',
      border: 'none',
      color: '#2d4a6a',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      padding: 0,
    },
    optionsRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '12px',
      marginTop: '4px',
    },
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      color: '#6a9ac4',
      cursor: 'pointer',
      userSelect: 'none',
    },
    checkbox: {
      accentColor: '#0ea5e9',
      cursor: 'pointer',
    },
    forgotLink: {
      color: '#0ea5e9',
      textDecoration: 'none',
      fontWeight: 500,
      transition: 'color 0.15s',
    },
    button: {
      background: 'linear-gradient(135deg, #0ea5e9 0%, #1a6fd4 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '12px 16px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'all 0.2s',
      boxShadow: '0 4px 15px rgba(26, 111, 212, 0.3)',
      marginTop: '8px',
    },
    buttonDisabled: {
      background: '#0d2040',
      color: '#2d4a6a',
      cursor: 'not-allowed',
      boxShadow: 'none',
    },
    errorBox: {
      background: 'rgba(220, 38, 38, 0.08)',
      border: '1px solid rgba(220, 38, 38, 0.25)',
      borderRadius: '8px',
      padding: '10px 12px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px',
      fontSize: '11px',
      color: '#fca5a5',
      lineHeight: '1.4',
    },
    spinner: {
      width: '16px',
      height: '16px',
      border: '2px solid rgba(255, 255, 255, 0.2)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    },
  };

  // Check for saved email from "Remember me"
  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }

    // Redirect to home if token is already present and valid
    const token = localStorage.getItem('token');
    const expiration = localStorage.getItem('tokenExpiration');
    const role = localStorage.getItem('role');
    if (token && role === 'Admin') {
      const isValid = !expiration || new Date() < new Date(expiration);
      if (isValid) {
        navigate('/', { replace: true });
      }
    } else if (token && role !== 'Admin') {
      // Stale or non-admin session present — clear it
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      localStorage.removeItem('userId');
      localStorage.removeItem('email');
      localStorage.removeItem('role');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(LOGIN_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        let errorData = {};
        try {
          errorData = await response.json();
        } catch (_) {}
        throw new Error(errorData.message || `Login failed (HTTP ${response.status})`);
      }

      const data = await response.json();

      // Restrict access to Admin role only
      if (data.role !== 'Admin') {
        setError('Access restricted to administrators only.');
        setLoading(false);
        return;
      }

      // Save user & token info to localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('refreshToken', data.refreshToken || '');
      localStorage.setItem('tokenExpiration', data.tokenExpiration || '');
      localStorage.setItem('userId', String(data.userId || ''));
      localStorage.setItem('email', data.email || email);
      localStorage.setItem('role', data.role || '');

      // Handle "Remember me"
      if (rememberMe) {
        localStorage.setItem('remembered_email', email);
      } else {
        localStorage.removeItem('remembered_email');
      }

      // Redirect to main page
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Network error: could not connect to auth server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.glow1} />
      <div style={styles.glow2} />
      <div style={styles.scanlines} />

      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoBox}>
            <GraduationCap size={28} color="#0ea5e9" />
          </div>
          <h1 style={styles.title}>CIC Cairo</h1>
          <p style={styles.subtitle}>Smart Building Management</p>
        </div>

        {error && (
          <div style={{ ...styles.errorBox, marginBottom: '20px' }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.inputContainer}>
              <Mail size={14} style={styles.inputIcon} className="input-icon-mail" />
              <input
                type="email"
                required
                disabled={loading}
                placeholder="your.email@cic-cairo.edu.eg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0ea5e9';
                  e.target.style.boxShadow = '0 0 10px rgba(14, 165, 233, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 100, 200, 0.25)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputContainer}>
              <Lock size={14} style={styles.inputIcon} className="input-icon-lock" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0ea5e9';
                  e.target.style.boxShadow = '0 0 10px rgba(14, 165, 233, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 100, 200, 0.25)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div style={styles.optionsRow}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={styles.checkbox}
              />
              <span>Remember me</span>
            </label>
            <a href="#" onClick={(e) => e.preventDefault()} style={styles.forgotLink}>
              Forgot Password?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={loading ? { ...styles.button, ...styles.buttonDisabled } : styles.button}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(26, 111, 212, 0.45)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(26, 111, 212, 0.3)';
              }
            }}
          >
            {loading ? (
              <>
                <div style={styles.spinner} />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}