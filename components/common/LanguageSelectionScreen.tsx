import React from 'react';
import { Language } from '../../types';
import { LANGUAGE_NAMES, Logo } from '../../constants';

interface LanguageSelectionScreenProps {
  onLanguageSelect: (language: Language) => void;
}

const LanguageSelectionScreen: React.FC<LanguageSelectionScreenProps> = ({ onLanguageSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm text-center">
        <div className="mb-8">
            <div className="flex justify-center mb-4">
                <Logo />
            </div>
            <h1 className="text-xl font-semibold text-muted-text-light dark:text-muted-text leading-tight">
                Select Language / भाषा चुनें <br/>
                ভাষা নির্বাচন করুন
            </h1>
        </div>
        <div className="space-y-3">
          {(Object.keys(LANGUAGE_NAMES) as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => onLanguageSelect(lang)}
              className="w-full text-center p-3 rounded-lg font-semibold text-lg transition-all border-2 bg-slate-light/50 dark:bg-slate-dark/50 border-dark-text/10 dark:border-muted-text/20 text-dark-text dark:text-light-text hover:border-accent-cyan/80 hover:bg-slate-light dark:hover:bg-slate-dark hover:text-accent-cyan"
            >
              {LANGUAGE_NAMES[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LanguageSelectionScreen;
