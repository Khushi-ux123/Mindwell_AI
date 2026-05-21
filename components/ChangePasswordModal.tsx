import React, { useState } from 'react';
import { XCircleIcon } from './Icons';
import { useToast } from './ToastProvider';

interface ChangePasswordModalProps {
    onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ onClose }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const toast = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!newPassword || !currentPassword || !confirmPassword) {
            setError('All fields are required.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            return;
        }
        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        // Simulate API call
        console.log("Password change requested.");
        toast.show('Password changed successfully!', { type: 'success' });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in" aria-modal="true" role="dialog">
            <div className="bg-[--color-bg-card] rounded-lg shadow-xl w-full max-w-md">
                <header className="p-4 border-b border-[--color-border] flex justify-between items-center">
                    <h2 className="text-xl font-bold text-[--color-text-main]">Change Password</h2>
                    <button onClick={onClose} className="p-1 hover:bg-[--color-bg-hover] rounded-full">
                        <XCircleIcon className="w-6 h-6 text-[--color-text-subtle]" />
                    </button>
                </header>
                <form onSubmit={handleSubmit}>
                    <main className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-[--color-text-secondary]">Current Password</label>
                            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[--color-text-secondary]">New Password</label>
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[--color-text-secondary]">Confirm New Password</label>
                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md" />
                        </div>
                        {error && <p className="text-sm text-[--color-danger-main]">{error}</p>}
                    </main>
                    <footer className="p-4 bg-[--color-bg-input] rounded-b-lg flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 border border-[--color-border] rounded-md hover:bg-[--color-bg-hover]">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover]">Save Changes</button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordModal;