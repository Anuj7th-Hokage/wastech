import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { login } from '../data/api';
import { saveSession } from '../data/session';

const userRe = /^[A-Za-z0-9]{2,500}$/;
const passRe = /^[A-Za-z0-9]{2,20}$/;

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [invalidUser, setInvalidUser] = useState(false);
  const [invalidPass, setInvalidPass] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = (event) => {
    event.preventDefault();
    const validUsername = userRe.test(username);
    const validPassword = passRe.test(password);
    setInvalidUser(!validUsername);
    setInvalidPass(!validPassword);
    setError('');
    if (!validUsername || !validPassword) {
      event.currentTarget.elements.namedItem(validUsername ? 'password' : 'username')?.focus();
      return;
    }

    const result = login(username, password);
    if (!result.ok) {
      setError(result.reason === 'role'
        ? 'Use an administrator or client account to log in.'
        : 'The username or password is incorrect.');
      return;
    }
    saveSession(result.role);
    navigate('/dashboard', { replace: true });
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={onSubmit} aria-labelledby="login-title">
        <div className="login-brand"><Logo height={42} subtitle="Airport waste operations" /></div>
        <div className="login-fields">
          <h1 id="login-title">Log in</h1>
          {error && <p className="login-error" role="alert">{error}</p>}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              className={`form-control${invalidUser ? ' is-invalid' : ''}`}
              placeholder="Enter your username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setInvalidUser(false);
                setError('');
              }}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={invalidUser || undefined}
              aria-describedby={invalidUser ? 'username-error' : undefined}
            />
            {invalidUser && <p className="login-field-error" id="username-error" role="alert">Enter 2–500 letters or numbers.</p>}
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrap">
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                className={`form-control${invalidPass ? ' is-invalid' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setInvalidPass(false);
                  setError('');
                }}
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={invalidPass || undefined}
                aria-describedby={invalidPass ? 'password-error' : undefined}
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPass((visible) => !visible)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            {invalidPass && <p className="login-field-error" id="password-error" role="alert">Enter 2–20 letters or numbers.</p>}
          </div>
          <button type="submit" className="btn btn-primary login-btn">Log in</button>
        </div>
      </form>
      <Footer />
    </main>
  );
}
