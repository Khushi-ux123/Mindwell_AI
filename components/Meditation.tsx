import React, { useState, useMemo } from 'react';
import { MOCK_MEDITATIONS } from '../constants';
import type { Meditation as MeditationType } from '../types';
import { HeadphonesIcon, VideoIcon, AwardIcon } from './Icons';
import { useToast } from './ToastProvider';

interface MeditationProps {
    onAddMindCoins: (amount: number) => void;
}

const Meditation: React.FC<MeditationProps> = ({ onAddMindCoins }) => {
    const [selectedMeditation, setSelectedMeditation] = useState<MeditationType | null>(null);
    const [filter, setFilter] = useState<'all' | 'meditation' | 'motivation'>('all');
    const [coinsEarnedForSession, setCoinsEarnedForSession] = useState(false);
    const toast = useToast();

    const filteredMeditations = useMemo(() => {
        if (filter === 'all') {
            return MOCK_MEDITATIONS;
        }
        return MOCK_MEDITATIONS.filter(m => m.category === filter);
    }, [filter]);

    const handleSelectMeditation = (meditation: MeditationType) => {
        setSelectedMeditation(meditation);
        setCoinsEarnedForSession(false); // Reset coin earning status for new session
    };

    const handleCompleteSession = () => {
        onAddMindCoins(15);
        toast.show("Great job! You earned 15 MindCoins.", { type: 'success' });
        setCoinsEarnedForSession(true);
        setTimeout(() => {
             setSelectedMeditation(null);
        }, 1500);
    };

    if (selectedMeditation) {
        return (
            <div className="space-y-6">
                 <button onClick={() => setSelectedMeditation(null)} className="mb-4 text-[--color-primary] hover:underline">
                    &larr; Back to all sessions
                </button>
                <h1 className="text-3xl font-bold text-[--color-text-main]">{selectedMeditation.title}</h1>
                
                <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                    {selectedMeditation.type === 'video' ? (
                        <video key={selectedMeditation.id} controls autoPlay className="w-full aspect-video rounded-lg shadow-lg">
                            <source src={selectedMeditation.sourceUrl} type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    ) : (
                         <div className="bg-gray-800 rounded-lg p-4">
                            <img src={selectedMeditation.thumbnail} alt={selectedMeditation.title} className="w-full h-48 object-cover rounded-md mb-4"/>
                            <audio key={selectedMeditation.id} controls autoPlay className="w-full">
                                <source src={selectedMeditation.sourceUrl} type="audio/mpeg" />
                                Your browser does not support the audio element.
                            </audio>
                        </div>
                    )}
                    <p className="mt-4 text-[--color-text-secondary]">{selectedMeditation.description}</p>
                    <button 
                      onClick={handleCompleteSession} 
                      disabled={coinsEarnedForSession}
                      className="w-full mt-6 flex items-center justify-center px-6 py-3 bg-[--color-success-main] text-white rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      <AwardIcon className="w-5 h-5 mr-2" />
                      {coinsEarnedForSession ? 'Coins Earned!' : 'Complete Session & Earn 15 Coins'}
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-[--color-text-main]">Guided & Motivational Sessions</h1>
            <p className="text-[--color-text-secondary]">Find a moment of peace, calm, or inspiration with our curated sessions.</p>

            <div className="flex space-x-2 border-b border-[--color-border] pb-2">
                <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'all' ? 'bg-[--color-primary-light-bg] text-[--color-primary]' : 'hover:bg-[--color-bg-hover]'}`}>All</button>
                <button onClick={() => setFilter('meditation')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'meditation' ? 'bg-[--color-primary-light-bg] text-[--color-primary]' : 'hover:bg-[--color-bg-hover]'}`}>Meditation</button>
                <button onClick={() => setFilter('motivation')} className={`px-4 py-2 rounded-md text-sm font-medium ${filter === 'motivation' ? 'bg-[--color-primary-light-bg] text-[--color-primary]' : 'hover:bg-[--color-bg-hover]'}`}>Motivation</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMeditations.map(meditation => (
                    <div key={meditation.id} className="bg-[--color-bg-card] rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
                        <img src={meditation.thumbnail} alt={meditation.title} className="w-full h-40 object-cover"/>
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-xl font-semibold">{meditation.title}</h2>
                                <div className="flex items-center text-sm bg-[--color-bg-input] px-2 py-1 rounded-full capitalize">
                                    {meditation.type === 'audio' ? <HeadphonesIcon className="w-4 h-4 mr-1"/> : <VideoIcon className="w-4 h-4 mr-1"/>}
                                    <span>{meditation.type}</span>
                                </div>
                            </div>
                            <p className="text-[--color-text-secondary] mb-4">{meditation.description}</p>
                            <button
                                onClick={() => handleSelectMeditation(meditation)}
                                className="w-full px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                                Start Session
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Meditation;