import React from 'react';
import { UserRole, Language } from '../../types';
import { TEXTS, BriefcaseIcon, UserCircleIcon, UsersIcon, ClipboardListIcon, ChatIcon } from '../../constants';

// Define the possible view names
export type AppView = 'dashboard' | 'my-jobs' | 'profile' | 'my-applications' | 'messages';

interface BottomNavProps {
    role: UserRole;
    language: Language;
    activeView: AppView;
    setActiveView: (view: AppView) => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
    const activeClass = isActive ? 'text-accent-cyan' : 'text-muted-text-light dark:text-muted-text';
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center flex-1 space-y-1 hover:text-dark-text dark:hover:text-light-text transition-colors ${activeClass}`}>
            {icon}
            <span className="text-xs font-medium">{label}</span>
        </button>
    );
};

const BottomNav: React.FC<BottomNavProps> = ({ role, language, activeView, setActiveView }) => {
    const t = TEXTS[language];

    const workerNavItems = [
        { view: 'dashboard', icon: <BriefcaseIcon />, label: t.nearbyJobs },
        { view: 'my-applications', icon: <ClipboardListIcon />, label: t.myApplications },
        { view: 'messages', icon: <ChatIcon />, label: t.messages },
        { view: 'profile', icon: <UserCircleIcon />, label: t.profile },
    ];

    const employerNavItems = [
        { view: 'dashboard', icon: <UsersIcon />, label: t.findWorkers },
        { view: 'my-jobs', icon: <ClipboardListIcon />, label: t.myPostedJobs },
        { view: 'messages', icon: <ChatIcon />, label: t.messages },
        { view: 'profile', icon: <UserCircleIcon />, label: t.profile },
    ];

    const navItems = role === UserRole.WORKER ? workerNavItems : employerNavItems;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-slate-light/50 dark:bg-slate-dark/50 backdrop-blur-lg h-16 shadow-[0_-2px_10px_rgba(0,0,0,0.2)] z-10 border-t border-dark-text/10 dark:border-muted-text/20">
            <div className="container mx-auto h-full flex items-center justify-around">
                {navItems.map(item => (
                    <NavItem
                        key={item.view}
                        icon={item.icon}
                        label={item.label}
                        isActive={activeView === item.view}
                        onClick={() => setActiveView(item.view as AppView)}
                    />
                ))}
            </div>
        </nav>
    );
};

export default BottomNav;