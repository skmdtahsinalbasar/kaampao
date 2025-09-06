import React from 'react';

interface InstallPWAButtonProps {
    onInstall: () => void;
    onDismiss: () => void;
}

const InstallIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
        <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
    </svg>
);

const InstallPWAButton: React.FC<InstallPWAButtonProps> = ({ onInstall, onDismiss }) => {
    return (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-light/80 dark:bg-slate-dark/80 backdrop-blur-md p-4 shadow-[0_-2px_10px_rgba(0,0,0,0.2)] z-20 animate-slide-up border-t border-dark-text/10 dark:border-muted-text/20">
            <style>{`
                @keyframes slide-up {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
                .animate-slide-up { animation: slide-up 0.3s ease-out; }
            `}</style>
            <div className="container mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <img src="https://placehold.co/48x48/0D1117/00F5FF/png?text=KP" alt="KaamPao Logo" className="rounded-lg shadow-md border-2 border-accent-cyan/50" />
                    <div>
                        <p className="font-bold text-dark-text dark:text-light-text">Install KaamPao App</p>
                        <p className="text-sm text-muted-text-light dark:text-muted-text">Add to home screen for a better experience.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                     <button
                        onClick={onDismiss}
                        className="px-4 py-2 text-sm font-semibold text-muted-text-light dark:text-muted-text rounded-lg hover:bg-slate-dark/10 dark:hover:bg-slate-dark transition-colors"
                        aria-label="Dismiss install prompt"
                    >
                        Later
                    </button>
                    <button
                        onClick={onInstall}
                        className="px-4 py-2 flex items-center justify-center text-sm font-semibold text-space-dark bg-accent-cyan rounded-lg hover:opacity-90 transition-opacity"
                        aria-label="Install KaamPao App"
                    >
                        <InstallIcon />
                        Install
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InstallPWAButton;