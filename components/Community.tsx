
import React, { useState, useEffect } from 'react';
import { translateText } from '../services/geminiService';
import { MOCK_COMMUNITY_MESSAGES } from '../constants';
import type { CommunityMessage, Language } from '../types';
import { SendIcon } from './Icons';

interface CommunityProps {
    currentLanguage: Language;
}

const Community: React.FC<CommunityProps> = ({ currentLanguage }) => {
    const [messages, setMessages] = useState<CommunityMessage[]>(MOCK_COMMUNITY_MESSAGES);
    const [newMessage, setNewMessage] = useState<string>('');
    const [translatedMessages, setTranslatedMessages] = useState<Record<number, string>>({});
    const [isTranslating, setIsTranslating] = useState<Record<number, boolean>>({});

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;
        const msg: CommunityMessage = {
            id: messages.length + 1,
            user: 'You',
            avatar: 'https://i.pravatar.cc/150?u=currentuser',
            text: newMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            originalLanguage: currentLanguage,
        };
        setMessages([...messages, msg]);
        setNewMessage('');
    };

    const handleTranslate = async (message: CommunityMessage) => {
        if (translatedMessages[message.id]) return; // Already translated
        setIsTranslating(prev => ({ ...prev, [message.id]: true }));
        try {
            const translation = await translateText(message.text, currentLanguage);
            setTranslatedMessages(prev => ({ ...prev, [message.id]: translation }));
        } catch (error) {
            console.error("Translation failed:", error);
            setTranslatedMessages(prev => ({ ...prev, [message.id]: "Translation failed." }));
        } finally {
            setIsTranslating(prev => ({ ...prev, [message.id]: false }));
        }
    };
    
    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-[--color-bg-card] rounded-lg shadow-md">
            <header className="p-4 border-b border-[--color-border]">
                <h1 className="text-2xl font-bold text-[--color-text-main]">Community Forum</h1>
                <p className="text-sm text-[--color-text-subtle]">Connect with others in a safe and supportive space.</p>
            </header>
            
            <main className="flex-1 p-4 overflow-y-auto space-y-6">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-start gap-4 ${msg.user === 'You' ? 'flex-row-reverse' : ''}`}>
                        <img src={msg.avatar} alt={msg.user} className="w-10 h-10 rounded-full"/>
                        <div className={`p-3 rounded-lg max-w-lg ${msg.user === 'You' ? 'bg-[--color-primary] text-[--color-text-on-primary]' : 'bg-[--color-bg-input]'}`}>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-sm">{msg.user}</span>
                                <span className="text-xs opacity-70">{msg.timestamp}</span>
                            </div>
                            <p>{msg.text}</p>
                            {translatedMessages[msg.id] && (
                                <p className="mt-2 pt-2 border-t border-gray-500/30 text-sm italic opacity-90">{translatedMessages[msg.id]}</p>
                            )}
                             {msg.originalLanguage !== currentLanguage && !translatedMessages[msg.id] && (
                                <button
                                    onClick={() => handleTranslate(msg)}
                                    disabled={isTranslating[msg.id]}
                                    className="text-xs mt-2 hover:underline disabled:opacity-50"
                                >
                                    {isTranslating[msg.id] ? 'Translating...' : 'See translation'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </main>

            <footer className="p-4 border-t border-[--color-border] bg-[--color-bg-card]">
                <div className="flex items-center gap-4">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type your message..."
                        className="flex-1 p-2 border border-[--color-border] rounded-lg bg-[--color-bg-input] focus:ring-[--color-primary] focus:border-[--color-primary]"
                    />
                    <button onClick={handleSendMessage} className="p-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-full hover:bg-[--color-primary-hover] transition">
                        <SendIcon className="w-5 h-5"/>
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default Community;