import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Language, UserProfile, UserRole, VoiceCommand, Conversation, Message } from './types';
import LanguageSelectionScreen from './components/common/LanguageSelectionScreen';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import WorkerDashboard from './components/worker/WorkerDashboard';
import EmployerDashboard from './components/employer/EmployerDashboard';
import Header from './components/common/Header';
import BottomNav, { AppView } from './components/common/BottomNav';
import MyApplicationsScreen from './components/worker/MyApplicationsScreen';
import ProfileScreen from './components/common/ProfileScreen';
import MyJobsScreen from './components/employer/MyJobsScreen';
import InstallPWAButton from './components/common/InstallPWAButton';
import VoiceAssistant from './components/common/VoiceAssistant';
import ThemeToggle from './components/common/ThemeToggle';
import { TEXTS, BackIcon } from './constants';
import { fetchConversations, fetchMessages, sendMessage } from './services/api';
import Spinner from './components/common/Spinner';

// For PWA installation
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed', platform: string }>;
  prompt(): Promise<void>;
}

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language | null>(() => (localStorage.getItem('kaampao-lang') as Language) || null);
  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedUser = localStorage.getItem('kaampao-user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [view, setView] = useState<AppView>('dashboard');
  const [authScreen, setAuthScreen] = useState<'login' | 'signup'>('login');
  
  // Chat state
  const [activeChatPartner, setActiveChatPartner] = useState<UserProfile | null>(null);

  // PWA Install state
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  
  // Theme state
  const [theme, setTheme] = useState<Theme>(() => {
    const storedTheme = localStorage.getItem('kaampao-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') {
      return storedTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('kaampao-theme', theme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      if (!localStorage.getItem('kaampao-install-dismissed')) {
        setShowInstallBanner(true);
      }
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    setShowInstallBanner(false);
  };
  
  const handleDismissInstall = () => {
      setShowInstallBanner(false);
      localStorage.setItem('kaampao-install-dismissed', 'true');
  }

  const handleLanguageSelect = (selectedLanguage: Language) => {
    setLanguage(selectedLanguage);
    localStorage.setItem('kaampao-lang', selectedLanguage);
  };

  const handleLoginSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    localStorage.setItem('kaampao-user', JSON.stringify(loggedInUser));
  };
  
  const handleLogout = () => {
      setUser(null);
      setView('dashboard');
      setActiveChatPartner(null);
      localStorage.removeItem('kaampao-user');
  }

  const handleProfileUpdate = (updatedProfile: UserProfile) => {
      setUser(updatedProfile);
      localStorage.setItem('kaampao-user', JSON.stringify(updatedProfile));
  }
  
  const handleStartChat = (partner: UserProfile) => {
      setActiveChatPartner(partner);
      setView('messages');
  }

  const handleVoiceCommand = useCallback((command: VoiceCommand) => {
    if (command.intent === 'navigate' && command.view) {
        setView(command.view as AppView);
    }
  }, []);
  
  const handleViewChange = (newView: AppView) => {
      if (view === 'messages' && newView !== 'messages') {
          setActiveChatPartner(null); // Reset chat partner when navigating away
      }
      setView(newView);
  }

  const renderAuthScreen = () => {
    if (!language) {
        return <LanguageSelectionScreen onLanguageSelect={handleLanguageSelect} />;
    }
    return (
        <div className="relative flex items-center justify-center min-h-screen p-4">
            <div className="absolute top-4 right-4 z-10">
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
            {authScreen === 'login' ? (
                <Login 
                    onLoginSuccess={handleLoginSuccess} 
                    onSwitchToSignup={() => setAuthScreen('signup')}
                    language={language} 
                />
            ) : (
                <Signup 
                    onSignupSuccess={handleLoginSuccess} 
                    onSwitchToLogin={() => setAuthScreen('login')}
                    language={language}
                />
            )}
        </div>
    );
  }
  
  const renderMainApp = () => {
    if (!user || !language) return null;

    const t = TEXTS[language];
    let currentScreen;
    let headerTitle;

    // Chat view is handled specially to show conversation partner's name
    if (view === 'messages' && activeChatPartner) {
        headerTitle = activeChatPartner.name;
    } else {
        switch (view) {
          case 'dashboard':
            break; // No title for dashboard
          case 'my-applications':
            headerTitle = t.myApplications;
            break;
          case 'my-jobs':
            headerTitle = t.myPostedJobs;
            break;
          case 'profile':
            headerTitle = t.profile;
            break;
          case 'messages':
            headerTitle = t.messages;
            break;
        }
    }
    
    // Determine which screen to render
    if (view === 'messages') {
        currentScreen = activeChatPartner 
            ? <ChatDetailScreen currentUser={user} partner={activeChatPartner} language={language} />
            : <ChatListScreen currentUser={user} onSelectChat={handleStartChat} language={language} />;
    } else {
         switch (view) {
          case 'dashboard':
            currentScreen = user.role === UserRole.WORKER 
              ? <WorkerDashboard user={user} language={language} /> 
              : <EmployerDashboard user={user} language={language} />;
            break;
          case 'my-applications':
            currentScreen = <MyApplicationsScreen language={language} />;
            break;
          case 'my-jobs':
            currentScreen = <MyJobsScreen user={user} language={language} onStartChat={handleStartChat} />;
            break;
          case 'profile':
            currentScreen = <ProfileScreen user={user} language={language} onUpdateProfile={handleProfileUpdate} />;
            break;
          default:
            currentScreen = <div>Not Found</div>;
        }
    }
    
    // FIX: Coerced activeChatPartner to boolean to ensure showBackButton is always a boolean.
    const showBackButton = (view !== 'dashboard' && !activeChatPartner) || (view === 'messages' && !!activeChatPartner);
    const handleBackClick = () => {
        if (view === 'messages' && activeChatPartner) {
            setActiveChatPartner(null);
        } else {
            setView('dashboard');
        }
    }

    return (
        <div className="flex flex-col h-screen">
            <Header 
                language={language}
                onLanguageMenuClick={() => alert('Language menu clicked!')}
                isLoggedIn={!!user}
                onLogout={handleLogout}
                showBackButton={showBackButton}
                onBackClick={handleBackClick}
                title={headerTitle}
                theme={theme}
                onToggleTheme={toggleTheme}
            />
            <main className="flex-grow overflow-y-auto pb-20">
                {currentScreen}
            </main>
            <BottomNav 
                role={user.role} 
                language={language} 
                activeView={view} 
                setActiveView={handleViewChange}
            />
        </div>
    );
  };
  
  return (
    <>
      {!user || !language ? renderAuthScreen() : renderMainApp()}
      
      {language && (
        <VoiceAssistant 
            language={language} 
            user={user} 
            context={`Currently on the ${user ? view : authScreen} screen.`}
            availableViews={user ? (user.role === UserRole.WORKER ? ['dashboard', 'my-applications', 'profile'] : ['dashboard', 'my-jobs', 'profile']) : []}
            onCommand={handleVoiceCommand}
        />
      )}

      {showInstallBanner && <InstallPWAButton onInstall={handleInstall} onDismiss={handleDismissInstall} />}
    </>
  )
};

// --- CHAT COMPONENTS (Scoped within App.tsx to avoid creating new files) ---

const ChatListScreen: React.FC<{ currentUser: UserProfile, onSelectChat: (partner: UserProfile) => void, language: Language }> = ({ currentUser, onSelectChat, language }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const t = TEXTS[language];

    useEffect(() => {
        const loadConversations = async () => {
            setLoading(true);
            const convos = await fetchConversations(currentUser.id);
            // FIX: Corrected typo from 'convo' to 'convos'.
            setConversations(convos);
            setLoading(false);
        };
        loadConversations();
    }, [currentUser.id]);

    if (loading) return <div className="mt-20"><Spinner /></div>;

    if (conversations.length === 0) {
        return (
            <div className="text-center p-10 text-muted-text-light dark:text-muted-text">
                <h3 className="text-lg font-semibold">{t.noMessages}</h3>
                <p>{t.startAConversation}</p>
            </div>
        );
    }
    
    return (
        <div className="divide-y divide-dark-text/10 dark:divide-muted-text/20">
            {conversations.map(convo => {
                const partnerId = convo.participantIds.find(id => id !== currentUser.id)!;
                const partner = convo.participants[partnerId];
                return (
                    <div key={convo.id} onClick={() => onSelectChat({ ...partner, role: UserRole.WORKER } as UserProfile)} className="p-4 flex items-center space-x-4 hover:bg-slate-light/50 dark:hover:bg-slate-dark/50 cursor-pointer">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-cyan/20 to-accent-magenta/20 flex items-center justify-center font-bold text-dark-text dark:text-light-text">
                            {partner.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-dark-text dark:text-light-text">{partner.name}</h4>
                            <p className="text-sm text-muted-text-light dark:text-muted-text truncate">{convo.lastMessage.text}</p>
                        </div>
                         <div className="text-xs text-muted-text-light dark:text-muted-text">
                            {new Date(convo.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

const ChatDetailScreen: React.FC<{ currentUser: UserProfile, partner: UserProfile, language: Language }> = ({ currentUser, partner, language }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const t = TEXTS[language];
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const conversationId = [currentUser.id, partner.id].sort().join('-');

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadMessages = useCallback(async () => {
        const msgs = await fetchMessages(conversationId, currentUser.id);
        setMessages(msgs);
        if (loading) setLoading(false);
    }, [conversationId, currentUser.id, loading]);

    useEffect(() => {
        loadMessages();
        const intervalId = setInterval(loadMessages, 3000); // Poll for new messages
        return () => clearInterval(intervalId);
    }, [loadMessages]);
    
    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim()) {
            const sentMessage = await sendMessage(currentUser.id, partner.id, newMessage);
            setMessages(prev => [...prev, sentMessage]);
            setNewMessage('');
        }
    };

    if (loading) return <div className="mt-20"><Spinner /></div>;

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                       {msg.senderId !== currentUser.id && (
                           <div className="w-8 h-8 rounded-full bg-slate-dark/20 dark:bg-slate-light/20 flex items-center justify-center font-bold text-sm flex-shrink-0">
                               {partner.name.charAt(0)}
                           </div>
                       )}
                       <p className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl break-words ${msg.senderId === currentUser.id ? 'bg-accent-cyan text-space-dark rounded-br-none' : 'bg-slate-light dark:bg-slate-dark text-dark-text dark:text-light-text rounded-bl-none'}`}>
                           {msg.text}
                       </p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSend} className="p-2 bg-slate-light/50 dark:bg-slate-dark/50 border-t border-dark-text/10 dark:border-muted-text/20 backdrop-blur-sm sticky bottom-16">
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={t.typeAMessage}
                        className="flex-1 w-full px-4 py-2 bg-space-light dark:bg-space-dark border border-dark-text/20 dark:border-muted-text/30 rounded-full focus:outline-none focus:ring-2 focus:ring-accent-cyan text-dark-text dark:text-light-text placeholder-muted-text-light dark:placeholder-muted-text"
                    />
                    <button type="submit" className="bg-accent-cyan text-space-dark p-2.5 rounded-full hover:opacity-90 disabled:opacity-50" disabled={!newMessage.trim()}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default App;