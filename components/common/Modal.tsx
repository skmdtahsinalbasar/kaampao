
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-space-dark/60 backdrop-blur-sm z-50 flex justify-center items-center">
      <div className="bg-slate-light/80 dark:bg-slate-dark/80 backdrop-blur-lg border border-dark-text/10 dark:border-muted-text/20 rounded-lg shadow-xl w-full max-w-lg m-4">
        <div className="flex justify-between items-center p-4 border-b border-dark-text/10 dark:border-muted-text/20">
          <h3 className="text-xl font-semibold text-dark-text dark:text-light-text">{title}</h3>
          <button onClick={onClose} className="text-muted-text-light dark:text-muted-text hover:text-dark-text dark:hover:text-light-text">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;