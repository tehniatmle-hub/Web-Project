import React, { useState, useEffect } from 'react';
import UserForm from './components/UserForm';
import UserList from './components/UserList';
import { authAPI, usersAPI } from './services/api';

const App = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState('');

  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup'

  // Login form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Signup form
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const userInfo = localStorage.getItem('user_info');
    if (token && userInfo) {
      setIsLoggedIn(true);
      setCurrentUser(JSON.parse(userInfo));
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchUsers();
  }, [isLoggedIn]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    setUsersError('');
    try {
      const data = await usersAPI.getAllUsers();
      setUsers(data.users || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch users.';
      setUsersError(message);
      if (err.response?.status === 401) handleLogout();
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setLoginError('Please enter email and password');
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    try {
      const data = await authAPI.login(loginForm.email, loginForm.password);
      localStorage.setItem('jwt_token', data.token);
      localStorage.setItem('user_info', JSON.stringify(data.user));
      setCurrentUser(data.user);
      setIsLoggedIn(true);
      setLoginForm({ email: '', password: '' });
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');

    const { name, email, password, confirm } = signupForm;
    if (!name.trim()) return setSignupError('Name is required');
    if (!email.trim()) return setSignupError('Email is required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setSignupError('Invalid email format');
    if (password.length < 6) return setSignupError('Password must be at least 6 characters');
    if (password !== confirm) return setSignupError('Passwords do not match');

    setSignupLoading(true);
    try {
      await usersAPI.createUser(name, email, password);
      setSignupSuccess('Account created! You can now sign in.');
      setSignupForm({ name: '', email: '', password: '', confirm: '' });
      setTimeout(() => { setAuthTab('login'); setSignupSuccess(''); }, 2000);
    } catch (err) {
      setSignupError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setSignupLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_info');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUsers([]);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-dot"></div>
          <span>UserVault</span>
        </div>
        {isLoggedIn && currentUser && (
          <div className="navbar-right">
            <div className="nav-user">
              <div className="nav-avatar">{currentUser.name?.[0]?.toUpperCase()}</div>
              <span className="nav-name">{currentUser.name}</span>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </nav>

      <div className="hero">
        <div className="hero-badge">Assignment 3</div>
        <h1 className="hero-title">User Management System</h1>
        <p className="hero-subtitle">Node.js · PostgreSQL · React · JWT Auth</p>
      </div>

      <div className="main-container">
        {!isLoggedIn ? (
          <div className="login-wrapper">
            <div className="login-card">

              {/* Tab switcher */}
              <div className="auth-tabs">
                <button
                  className={`auth-tab ${authTab === 'login' ? 'auth-tab--active' : ''}`}
                  onClick={() => { setAuthTab('login'); setLoginError(''); setSignupError(''); }}
                >
                  Sign In
                </button>
                <button
                  className={`auth-tab ${authTab === 'signup' ? 'auth-tab--active' : ''}`}
                  onClick={() => { setAuthTab('signup'); setLoginError(''); setSignupError(''); }}
                >
                  Create Account
                </button>
              </div>

              {/* LOGIN */}
              {authTab === 'login' && (
                <>
                  <div className="login-header">
                    <div className="login-icon">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                    <h2 className="login-title">Welcome Back</h2>
                    <p className="login-subtitle">Sign in to your account</p>
                  </div>

                  {loginError && (
                    <div className="alert alert-error">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {loginError}
                    </div>
                  )}

                  <form onSubmit={handleLogin} className="user-form" noValidate>
                    <div className="field-group">
                      <label className="field-label" htmlFor="login-email">Email</label>
                      <input id="login-email" type="email" className="field-input"
                        placeholder="your@email.com" value={loginForm.email}
                        onChange={(e) => setLoginForm(p => ({ ...p, email: e.target.value }))}
                        disabled={loginLoading} />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="login-password">Password</label>
                      <input id="login-password" type="password" className="field-input"
                        placeholder="Your password" value={loginForm.password}
                        onChange={(e) => setLoginForm(p => ({ ...p, password: e.target.value }))}
                        disabled={loginLoading} />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loginLoading}>
                      {loginLoading
                        ? <span className="btn-loading"><span className="btn-spinner"></span>Signing in...</span>
                        : 'Sign In'}
                    </button>
                  </form>

                  <p className="auth-switch">
                    Don't have an account?{' '}
                    <span className="auth-switch-link" onClick={() => setAuthTab('signup')}>Create one</span>
                  </p>
                </>
              )}

              {/* SIGNUP */}
              {authTab === 'signup' && (
                <>
                  <div className="login-header">
                    <div className="login-icon">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
                      </svg>
                    </div>
                    <h2 className="login-title">Create Account</h2>
                    <p className="login-subtitle">Register a new account</p>
                  </div>

                  {signupError && (
                    <div className="alert alert-error">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {signupError}
                    </div>
                  )}
                  {signupSuccess && (
                    <div className="alert alert-success">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {signupSuccess}
                    </div>
                  )}

                  <form onSubmit={handleSignup} className="user-form" noValidate>
                    <div className="field-group">
                      <label className="field-label" htmlFor="signup-name">Full Name</label>
                      <input id="signup-name" type="text" className="field-input"
                        placeholder="John Doe" value={signupForm.name}
                        onChange={(e) => setSignupForm(p => ({ ...p, name: e.target.value }))}
                        disabled={signupLoading} />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="signup-email">Email</label>
                      <input id="signup-email" type="email" className="field-input"
                        placeholder="your@email.com" value={signupForm.email}
                        onChange={(e) => setSignupForm(p => ({ ...p, email: e.target.value }))}
                        disabled={signupLoading} />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="signup-password">Password</label>
                      <input id="signup-password" type="password" className="field-input"
                        placeholder="Minimum 6 characters" value={signupForm.password}
                        onChange={(e) => setSignupForm(p => ({ ...p, password: e.target.value }))}
                        disabled={signupLoading} />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="signup-confirm">Confirm Password</label>
                      <input id="signup-confirm" type="password" className="field-input"
                        placeholder="Repeat your password" value={signupForm.confirm}
                        onChange={(e) => setSignupForm(p => ({ ...p, confirm: e.target.value }))}
                        disabled={signupLoading} />
                    </div>
                    <button type="submit" className="btn-primary" disabled={signupLoading}>
                      {signupLoading
                        ? <span className="btn-loading"><span className="btn-spinner"></span>Creating...</span>
                        : 'Create Account'}
                    </button>
                  </form>

                  <p className="auth-switch">
                    Already have an account?{' '}
                    <span className="auth-switch-link" onClick={() => setAuthTab('login')}>Sign in</span>
                  </p>
                </>
              )}

            </div>
          </div>
        ) : (
          <div className="dashboard">
            <div className="dashboard-left">
              <UserForm onUserCreated={fetchUsers} />
            </div>
            <div className="dashboard-right">
              <UserList users={users} loading={loadingUsers} error={usersError} onRefresh={fetchUsers} />
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        <p>Assignment 3 &mdash; Backend &amp; Frontend Integration &mdash; May 2026</p>
      </footer>
    </div>
  );
};

export default App;
