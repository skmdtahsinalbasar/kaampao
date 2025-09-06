import React from 'react';
import { Language } from '../../types';
import { TEXTS, LANGUAGE_NAMES, GlobeIcon, Logo, LogoutIcon, BackIcon } from '../../constants';
import ThemeToggle from './ThemeToggle';

type Theme = 'light' | 'dark';

interface HeaderProps {
  language: Language;
  onLanguageMenuClick: () => void;
  isLoggedIn: boolean;
  onLogout: () => void;
  showBackButton?: boolean;
  onBackClick?: () => void;
  title?: string;
  theme: Theme;
  onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ language, onLanguageMenuClick, isLoggedIn, onLogout, showBackButton, onBackClick, title, theme, onToggleTheme }) => {
  const t = TEXTS[language];

  return (
    <header className="bg-slate-light/50 dark:bg-slate-dark/50 backdrop-blur-lg sticky top-0 z-10 border-b border-dark-text/10 dark:border-muted-text/20">
      <div className="container mx-auto px-4 py-3 grid grid-cols-3 items-center">
        <div className="flex justify-start">
            {showBackButton && (
                <button onClick={onBackClick} className="text-muted-text-light dark:text-muted-text hover:text-dark-text dark:hover:text-light-text p-1 -ml-2" aria-label={t.back}>
                    <BackIcon />
                </button>
            )}
        </div>
        
        <div className="flex justify-center">
            {title ? (
                <h1 className="text-lg font-bold text-dark-text dark:text-light-text whitespace-nowrap">{title}</h1>
            ) : (
                <Logo />
            )}
        </div>

        <div className="flex items-center justify-end space-x-2 sm:space-x-4">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            onClick={onLanguageMenuClick}
            className="flex items-center text-sm font-semibold text-muted-text-light dark:text-muted-text hover:text-dark-text dark:hover:text-light-text transition-colors"
          >
            <GlobeIcon />
            {LANGUAGE_NAMES[language]}
          </button>
          {isLoggedIn && (
             <button
                onClick={onLogout}
                className="flex items-center space-x-2 bg-red-500/10 dark:bg-red-500/20 text-red-500 dark:text-red-400 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-red-500/20 dark:hover:bg-red-500/40 hover:text-red-600 dark:hover:text-red-300 transition-colors"
             >
                <LogoutIcon />
                <span>{t.logout}</span>
             </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;