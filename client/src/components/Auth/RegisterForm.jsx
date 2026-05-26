import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterForm() {
  const { register, loading, error, clearError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setLocalError('');

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    try {
      await register(name, email, password);
    } catch (err) {
      // Error handled by context
    }
  };

  return (
    <form onSubmit={handleSubmit} id="register-form">
      {(error || localError) && (
        <div className="alert alert--error">{error || localError}</div>
      )}

      <div className="form-group">
        <label htmlFor="register-name">Full Name</label>
        <input
          type="text"
          id="register-name"
          className="form-input"
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />
      </div>

      <div className="form-group">
        <label htmlFor="register-email">Email</label>
        <input
          type="email"
          id="register-email"
          className="form-input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="form-group">
        <label htmlFor="register-password">Password</label>
        <input
          type="password"
          id="register-password"
          className="form-input"
          placeholder="Min. 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
        />
      </div>

      <div className="form-group">
        <label htmlFor="register-confirm">Confirm Password</label>
        <input
          type="password"
          id="register-confirm"
          className="form-input"
          placeholder="Repeat password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
        />
      </div>

      <button
        type="submit"
        className="btn btn--primary btn--block btn--lg"
        disabled={loading}
      >
        {loading ? (
          <><span className="btn__spinner" /> Creating account...</>
        ) : (
          'Create Account'
        )}
      </button>
    </form>
  );
}
