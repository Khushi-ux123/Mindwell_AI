import React, { useState, useRef } from 'react';
import { XCircleIcon } from './Icons';

interface AvatarModalProps {
    onClose: () => void;
    onSave: (avatar: string) => void;
}

const PREDEFINED_AVATARS = [
    'https://i.pravatar.cc/150?u=avatar1',
    'https://i.pravatar.cc/150?u=avatar2',
    'https://i.pravatar.cc/150?u=avatar3',
    'https://i.pravatar.cc/150?u=avatar4',
    'https://i.pravatar.cc/150?u=avatar5',
    'https://i.pravatar.cc/150?u=avatar6',
];

const AvatarModal: React.FC<AvatarModalProps> = ({ onClose, onSave }) => {
    const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
    const [tab, setTab] = useState<'choose' | 'upload'>('choose');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSelectedAvatar(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSave = () => {
        if (selectedAvatar) {
            onSave(selectedAvatar);
        }
    };
    
    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in" aria-modal="true" role="dialog">
            <div className="bg-[--color-bg-card] rounded-lg shadow-xl w-full max-w-lg">
                <header className="p-4 border-b border-[--color-border] flex justify-between items-center">
                    <h2 className="text-xl font-bold text-[--color-text-main]">Change Avatar</h2>
                    <button onClick={onClose} className="p-1 hover:bg-[--color-bg-hover] rounded-full">
                        <XCircleIcon className="w-6 h-6 text-[--color-text-subtle]" />
                    </button>
                </header>

                <div className="p-4 border-b border-[--color-border] flex">
                    <button onClick={() => setTab('choose')} className={`px-4 py-2 rounded-l-md w-1/2 ${tab === 'choose' ? 'bg-[--color-primary] text-white' : 'bg-[--color-bg-input]'}`}>Choose Avatar</button>
                    <button onClick={() => setTab('upload')} className={`px-4 py-2 rounded-r-md w-1/2 ${tab === 'upload' ? 'bg-[--color-primary] text-white' : 'bg-[--color-bg-input]'}`}>Upload Photo</button>
                </div>

                <main className="p-6 h-64 overflow-y-auto">
                    {tab === 'choose' && (
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                            {PREDEFINED_AVATARS.map(avatar => (
                                <img
                                    key={avatar}
                                    src={avatar}
                                    alt="predefined avatar"
                                    onClick={() => setSelectedAvatar(avatar)}
                                    className={`w-20 h-20 rounded-full object-cover cursor-pointer transition-all duration-200 ${selectedAvatar === avatar ? 'ring-4 ring-offset-2 ring-[--color-primary]' : 'hover:opacity-80'}`}
                                />
                            ))}
                        </div>
                    )}
                    {tab === 'upload' && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                            {selectedAvatar && !PREDEFINED_AVATARS.includes(selectedAvatar) ? (
                                <img src={selectedAvatar} alt="preview" className="w-32 h-32 rounded-full object-cover mb-4" />
                            ) : null}
                            <button onClick={triggerFileUpload} className="px-4 py-2 bg-[--color-bg-input] hover:bg-[--color-bg-hover] rounded-md">
                                {selectedAvatar && !PREDEFINED_AVATARS.includes(selectedAvatar) ? 'Choose another photo' : 'Select a photo'}
                            </button>
                        </div>
                    )}
                </main>
                
                <footer className="p-4 bg-[--color-bg-input] rounded-b-lg flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 border border-[--color-border] rounded-md hover:bg-[--color-bg-hover]">Cancel</button>
                    <button onClick={handleSave} disabled={!selectedAvatar} className="px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] disabled:opacity-50">Save</button>
                </footer>
            </div>
        </div>
    );
};

export default AvatarModal;