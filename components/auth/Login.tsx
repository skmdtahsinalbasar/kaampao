import React, { useState } from 'react';
import { Language, UserProfile } from '../../types';
import { TEXTS } from '../../constants';
import { authenticateUser } from '../../services/api';

interface LoginProps {
  onLoginSuccess: (user: UserProfile) => void;
  onSwitchToSignup: () => void;
  language: Language;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onSwitchToSignup, language }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const t = TEXTS[language];

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== '1234') {
      setError(t.invalidPassword);
      return;
    }

    const user = await authenticateUser(phone);
    if (user) {
      onLoginSuccess(user);
    } else {
      setError("No account found with this number. Please sign up.");
    }
  };

  return (
    <div className="w-full max-w-sm bg-slate-light dark:bg-slate-dark p-8 rounded-lg shadow-2xl border border-dark-text/10 dark:border-muted-text/20">
      <h2 className="text-3xl font-bold text-center text-dark-text dark:text-light-text mb-6">{t.login}</h2>
      {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
      <form onSubmit={handleLoginSubmit}>
        <div className="mb-4">
          <label htmlFor="phone" className="sr-only">{t.phonePlaceholder}</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className="w-full px-4 py-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-cyan/80 text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text"
            placeholder={t.phonePlaceholder}
            pattern="\d{10}"
            required
          />
        </div>
        <div className="mb-6">
          <label htmlFor="password" className="sr-only">{t.passwordPlaceholder}</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-cyan/80 text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text"
            placeholder={t.passwordPlaceholder}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-accent-cyan to-accent-magenta text-space-dark py-3 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,245,255,0.3)]"
          disabled={phone.length !== 10 || password.length === 0}
        >
          {t.login}
        </button>
      </form>
      <div className="text-center mt-6">
        <p className="text-sm text-muted-text-light dark:text-muted-text">
          {t.newToKaamPao}{' '}
          <button onClick={onSwitchToSignup} className="font-semibold text-accent-cyan hover:underline">
            {t.register}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;