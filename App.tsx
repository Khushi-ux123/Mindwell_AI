import React, { useState, useEffect, useMemo, useCallback } from 'react';
// import Sidebar from './components/Sidebar'; // Missing component
import Dashboard from './components/Dashboard';
import Journal from './components/Journal';
import MoodTracker from './components/MoodTracker';
import Chatbot from './components/Chatbot';
// import AnalyticsPage from './components/AnalyticsPage'; // Missing component
import Community from './components/Community';
// import VideoLibraryPage from './components/VideoLibraryPage'; // Missing component
import Games from './components/Games';
import GameStore from './components/GameStore';
import Appointments from './components/Appointments';
import Meditation from './components/Meditation';
import Profile from './components/Profile';
import Login from './components/Login';
// import JournalModal from './components/JournalModal'; // Missing component
// import MoodTrackerModal from './components/MoodTrackerModal'; // Missing component
// import ProfileSetupModal from './components/ProfileSetupModal'; // Missing component
import SOSModal from './components/SOSModal';
// import AdminDashboard from './components/AdminDashboard'; // Missing component
import Logo from './components/Logo'; // Import the new Logo component
import { 
    SunIcon, MoonStarIcon, LogOutIcon, HomeIcon, SmileIcon, BookOpenIcon, 
    HeadphonesIcon, CalendarDaysIcon, UsersIcon, MessageCircleIcon, 
    Gamepad2Icon, ShoppingCartIcon, UserCircleIcon, MenuIcon
} from './components/Icons'; // Import necessary icons

import { analyzeJournalSentiment, getMotivationalQuote } from './services/geminiService';
import type { Mood, JournalEntry, UserProfile, User, Page, Theme, Language, StoreItem } from './types';
// import { useSettings } from './hooks/useSettings'; // Missing hook
import { MOCK_BADGES, MOCK_STORE_ITEMS, TRANSLATIONS } from './constants';
// import { initialForumPosts, mockVideos, doctors as initialDoctors } from './data/mockData'; // Missing data

export type { Page };

// A placeholder for the missing useSettings hook
const useSettings = () => ({
    playSound: (sound: string) => console.log(`Playing sound: ${sound}`),
    activeTheme: 'default' as Theme,
    setActiveTheme: (theme: Theme) => console.log(`Setting theme to: ${theme}`),
    language: 'en' as Language,
    setLanguage: (lang: Language) => console.log(`Setting language to: ${lang}`),
    t: (key: string) => TRANSLATIONS['en'][key] || key,
});

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [activePage, setActivePage] = useState<Page>('Dashboard');
    const [isSOSModalOpen, setSOSModalOpen] = useState(false);
    const [ownedItems, setOwnedItems] = useState<number[]>([]);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    
    const [darkMode, setDarkMode] = useState(() => {
        if (localStorage.theme === 'dark') return true;
        if (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches) return true;
        return false;
    });

    const { activeTheme, setActiveTheme, language, setLanguage, t } = useSettings();
    
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
    };

    // --- Auth Handlers ---
    const handleLogin = (remember: boolean) => {
        const user = { email: 'user@example.com' };
        setCurrentUser(user);
        // FIX: Add missing properties to align with the UserProfile type.
        setUserProfile({
            name: 'Demo User',
            email: user.email,
            avatar: `https://i.pravatar.cc/150?u=${user.email}`,
            points: 100,
            xp: 0,
            level: 1,
            goals: ['Practice mindfulness daily', 'Journal three times a week'],
            likedVideoIds: [],
            bookmarkedVideoIds: [],
            unlockedAvatarUrls: [],
            meditationsCompleted: 0,
            notificationSettings: {
                dailyReminder: { enabled: true, time: '09:00' },
                affirmations: { enabled: true, time: '12:00' },
                meditationReminders: { enabled: false, time: '21:00' },
            },
        });
        if (remember) {
            localStorage.setItem('mindwell_user', JSON.stringify(user));
        }
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setUserProfile(null);
        localStorage.removeItem('mindwell_user');
    };
    
    // --- Purchase Handler ---
    const handlePurchase = (item: StoreItem): boolean => {
        if (userProfile && userProfile.points >= item.price && !ownedItems.includes(item.id)) {
            setUserProfile(prev => prev ? { ...prev, points: prev.points - item.price } : null);
            setOwnedItems(prev => [...prev, item.id]);
            if (item.type === 'theme' && item.themeKey) {
                setActiveTheme(item.themeKey);
            }
            return true;
        }
        return false;
    };

    const addMindCoins = (amount: number) => {
        setUserProfile(prev => prev ? { ...prev, points: prev.points + amount } : null);
    };

    const handleProfileUpdate = (name: string, email: string) => {
        setUserProfile(prev => prev ? { ...prev, name, email } : null);
    };
    
    const handleAvatarUpdate = (avatar: string) => {
        setUserProfile(prev => prev ? { ...prev, avatar } : null);
    };


    // --- Render Logic ---

    if (!currentUser || !userProfile) {
        return <Login onLogin={handleLogin} />;
    }
    
    const navItems = [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Mood Tracker', icon: SmileIcon },
        { page: 'Journal', icon: BookOpenIcon },
        { page: 'Meditation', icon: HeadphonesIcon },
        { page: 'Appointments', icon: CalendarDaysIcon },
        { page: 'Community', icon: UsersIcon },
        { page: 'Chatbot', icon: MessageCircleIcon },
        { page: 'Games', icon: Gamepad2Icon },
        { page: 'Store', icon: ShoppingCartIcon },
        { page: 'Profile', icon: UserCircleIcon }
    ] as const;


    const renderPage = () => {
        switch (activePage) {
            case 'Dashboard':
                return <Dashboard t={t} activeTheme={activeTheme} userProfile={userProfile} setActivePage={setActivePage} addMindCoins={addMindCoins} />;
            case 'Mood Tracker':
                return <MoodTracker onAddMindCoins={addMindCoins} activeTheme={activeTheme} />;
            case 'Journal':
                return <Journal onAddMindCoins={addMindCoins} />;
            case 'Meditation':
                return <Meditation onAddMindCoins={addMindCoins} />;
            case 'Appointments':
                return <Appointments />;
            case 'Community':
                return <Community currentLanguage={language} />;
            case 'Chatbot':
                return <Chatbot t={t} />;
            case 'Games':
                return <Games ownedItems={ownedItems} />;
            case 'Store':
                return <GameStore t={t} mindCoins={userProfile.points} ownedItems={ownedItems} onPurchase={handlePurchase} />;
            case 'Profile':
                return <Profile ownedItems={ownedItems} onThemeChange={setActiveTheme} activeTheme={activeTheme} userProfile={userProfile} onProfileUpdate={handleProfileUpdate} onAvatarUpdate={handleAvatarUpdate} />;
            default:
                return <Dashboard t={t} activeTheme={activeTheme} userProfile={userProfile} setActivePage={setActivePage} addMindCoins={addMindCoins} />;
        }
    };

    return (
      <div className="min-h-screen bg-[--color-bg-main] text-[--color-text-main]">
        <nav className={`fixed top-0 left-0 h-full bg-[--color-bg-sidebar] shadow-lg flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}>
            <div className={`p-4 ${isSidebarCollapsed ? '' : 'mb-4'}`}>
                <Logo isCollapsed={isSidebarCollapsed} />
            </div>
            
             <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="absolute top-5 -right-3 p-1 bg-[--color-bg-card] border border-[--color-border] rounded-full text-[--color-text-secondary] hover:text-[--color-text-main] z-10">
                <MenuIcon className="w-5 h-5"/>
            </button>

            <ul className="flex-grow space-y-2 px-4">
                {navItems.map(item => {
                    const Icon = item.icon;
                    return (
                        <li key={item.page}>
                            <button 
                                onClick={() => setActivePage(item.page)}
                                title={item.page}
                                className={`w-full flex items-center px-3 py-2 rounded-md transition-colors ${isSidebarCollapsed ? 'justify-center' : ''} ${activePage === item.page ? 'bg-[--color-primary-light-bg] text-[--color-primary]' : 'hover:bg-[--color-bg-hover]'}`}
                            >
                                <Icon className="w-6 h-6 flex-shrink-0" />
                                {!isSidebarCollapsed && <span className="ml-4 font-medium">{item.page}</span>}
                            </button>
                        </li>
                    )
                })}
            </ul>

             <div className={`border-t border-[--color-border] p-4`}>
                 <div className="flex flex-col space-y-2">
                     <button
                        onClick={toggleDarkMode}
                        title="Toggle theme"
                        className={`w-full flex items-center px-3 py-2 rounded-md hover:bg-[--color-bg-hover] ${isSidebarCollapsed ? 'justify-center' : ''}`}
                    >
                        {darkMode ? <SunIcon className="w-6 h-6 flex-shrink-0" /> : <MoonStarIcon className="w-6 h-6 flex-shrink-0" />}
                        {!isSidebarCollapsed && <span className="ml-4 font-medium">Toggle Theme</span>}
                    </button>
                     <button
                        onClick={handleLogout}
                        title={t('logout')}
                        className={`w-full flex items-center px-3 py-2 rounded-md hover:bg-[--color-bg-hover] ${isSidebarCollapsed ? 'justify-center' : ''}`}
                    >
                        <LogOutIcon className="w-6 h-6 flex-shrink-0" />
                        {!isSidebarCollapsed && <span className="ml-4 font-medium">{t('logout')}</span>}
                    </button>
                </div>
            </div>
        </nav>

        <main className={`p-8 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
            {renderPage()}
        </main>
        
        {/* The SOSButton component was missing. A standard button is used instead. */}
        <button onClick={() => setSOSModalOpen(true)} className="fixed bottom-6 right-6 bg-red-600 text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center animate-pulse-red">
            SOS
        </button>

        {isSOSModalOpen && <SOSModal onClose={() => setSOSModalOpen(false)} />}
      </div>
    );
};

export default App;