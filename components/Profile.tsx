import React, { useState } from 'react';
import type { Theme, UserProfile } from '../types';
import { MOCK_STORE_ITEMS } from '../constants';
import { useToast } from './ToastProvider';
import ChangePasswordModal from './ChangePasswordModal';
import AvatarModal from './AvatarModal';

interface ProfileProps {
  ownedItems: number[];
  onThemeChange: (theme: Theme) => void;
  activeTheme: Theme;
  userProfile: UserProfile;
  onProfileUpdate: (name: string, email: string) => void;
  onAvatarUpdate: (avatar: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ ownedItems, onThemeChange, activeTheme, userProfile, onProfileUpdate, onAvatarUpdate }) => {
    const [name, setName] = useState(userProfile.name);
    const [email, setEmail] = useState(userProfile.email);
    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [reminders, setReminders] = useState({
        mood: true,
        journal: true,
        meditation: false,
    });
    const toast = useToast();
    
    // This filters the store items to get only the themes the user has purchased.
    const purchasedThemes = MOCK_STORE_ITEMS.filter(
        item => item.type === 'theme' && ownedItems.includes(item.id)
    );

    const handleReminderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setReminders({
            ...reminders,
            [e.target.name]: e.target.checked
        });
    };

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        onProfileUpdate(name, email);
        toast.show('Profile changes saved!', { type: 'success' });
    };
    
    const handleSaveAvatar = (avatar: string) => {
        onAvatarUpdate(avatar);
        setIsAvatarModalOpen(false);
        toast.show('Avatar updated!', { type: 'success' });
    };
    
    return (
        <div className="space-y-8 max-w-4xl mx-auto">
             {isAvatarModalOpen && <AvatarModal onClose={() => setIsAvatarModalOpen(false)} onSave={handleSaveAvatar} />}
             {isPasswordModalOpen && <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} />}
            
            <h1 className="text-3xl font-bold text-[--color-text-main]">Profile & Settings</h1>

            <div className="flex flex-col items-center space-y-4">
                <img src={userProfile.avatar} alt="User Avatar" className="w-32 h-32 rounded-full object-cover shadow-lg border-4 border-[--color-primary-light-bg]" />
                <button onClick={() => setIsAvatarModalOpen(true)} className="px-4 py-2 text-sm font-medium bg-[--color-bg-input] hover:bg-[--color-bg-hover] rounded-md">
                    Change Avatar
                </button>
            </div>
            
            {/* Profile Information */}
            <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
                <form className="space-y-4" onSubmit={handleSaveChanges}>
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary]">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary]">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md"
                        />
                    </div>
                    <button
                        type="submit"
                        className="mt-4 px-6 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover]"
                    >
                        Save Changes
                    </button>
                </form>
            </div>

            {/* Notification Settings */}
             <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Notification Settings</h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label htmlFor="mood" className="font-medium text-[--color-text-secondary]">Daily Mood Check-in</label>
                         <input
                            id="mood"
                            name="mood"
                            type="checkbox"
                            checked={reminders.mood}
                            onChange={handleReminderChange}
                            className="h-4 w-4 text-[--color-primary] border-[--color-border] rounded focus:ring-[--color-primary]"
                        />
                    </div>
                     <div className="flex items-center justify-between">
                        <label htmlFor="journal" className="font-medium text-[--color-text-secondary]">Daily Journaling Reminder</label>
                         <input
                            id="journal"
                            name="journal"
                            type="checkbox"
                            checked={reminders.journal}
                            onChange={handleReminderChange}
                            className="h-4 w-4 text-[--color-primary] border-[--color-border] rounded focus:ring-[--color-primary]"
                        />
                    </div>
                     <div className="flex items-center justify-between">
                        <label htmlFor="meditation" className="font-medium text-[--color-text-secondary]">Weekly Meditation Suggestion</label>
                         <input
                            id="meditation"
                            name="meditation"
                            type="checkbox"
                            checked={reminders.meditation}
                            onChange={handleReminderChange}
                            className="h-4 w-4 text-[--color-primary] border-[--color-border] rounded focus:ring-[--color-primary]"
                        />
                    </div>
                </div>
            </div>

            {/* Theme Settings */}
            <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Theme Settings</h2>
                <div className="space-y-4">
                    <p className="text-sm text-[--color-text-subtle]">Apply a theme you've purchased from the store.</p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={() => onThemeChange('default')}
                            disabled={activeTheme === 'default'}
                            className="w-full px-4 py-2 font-semibold rounded-md transition-colors duration-200 border-2 border-[--color-primary] disabled:bg-[--color-primary] disabled:text-[--color-text-on-primary]"
                        >
                            Default Theme
                        </button>
                        {/* This maps over the purchased themes and renders a button for each one. */}
                        {purchasedThemes.map(theme => (
                            <button
                                key={theme.id}
                                // The onClick handler calls the function passed down from App.tsx to change the active theme state.
                                onClick={() => onThemeChange(theme.themeKey!)}
                                disabled={activeTheme === theme.themeKey}
                                className="w-full px-4 py-2 font-semibold rounded-md transition-colors duration-200 border-2 border-[--color-primary] disabled:bg-[--color-primary] disabled:text-[--color-text-on-primary]"
                            >
                                {theme.name}
                            </button>
                        ))}
                    </div>
                    {purchasedThemes.length === 0 && (
                        <p className="text-sm text-center text-[--color-text-subtle] py-4">
                            Purchase themes from the store to customize your app!
                        </p>
                    )}
                </div>
            </div>
            
            {/* Security */}
             <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Security</h2>
                <div className="space-y-2">
                    <button onClick={() => setIsPasswordModalOpen(true)} className="text-[--color-primary] hover:underline">Change Password</button>
                    <p className="text-sm text-[--color-text-subtle]">Password hashing and encrypted data storage are handled on the backend to protect your information.</p>
                </div>
            </div>
        </div>
    );
};

export default Profile;