import React, { useState, useEffect, useCallback } from 'react';
import { MOCK_STORE_ITEMS } from '../constants';
import PatternMatchGame from './PatternMatchGame'; // Import the new game component
import ColorMatchGame from './ColorMatchGame';
import WordWeaveGame from './WordWeaveGame';


interface GamesProps {
    ownedItems: number[];
}

// --- Guided Breathing Component ---
const BreathingExercise: React.FC = () => {
    const [phase, setPhase] = useState('inhale');
    const [text, setText] = useState('Inhale...');
    const duration = 4000; // 4 seconds per phase

    useEffect(() => {
        const cycle = ['inhale', 'hold1', 'exhale', 'hold2'];
        const textMap: { [key: string]: string } = {
            inhale: 'Inhale...',
            hold1: 'Hold',
            exhale: 'Exhale...',
            hold2: 'Hold'
        };

        const timer = setInterval(() => {
            setPhase(prevPhase => {
                const currentIndex = cycle.indexOf(prevPhase);
                const nextPhase = cycle[(currentIndex + 1) % cycle.length];
                setText(textMap[nextPhase]);
                return nextPhase;
            });
        }, duration);

        return () => clearInterval(timer);
    }, []);

    const getAnimationClass = () => {
        switch (phase) {
            case 'inhale': return 'animate-inhale';
            case 'exhale': return 'animate-exhale';
            default: return '';
        }
    };
    
    return (
        <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md flex flex-col items-center justify-center h-80">
            <h2 className="text-xl font-semibold mb-4 text-center">Guided Breathing</h2>
            <div className="relative w-48 h-48 flex items-center justify-center">
                <div className={`absolute w-full h-full breathing-circle rounded-full transition-transform duration-[${duration}ms] ease-in-out ${getAnimationClass()}`}></div>
                <span className="relative z-10 text-2xl font-medium breathing-text">{text}</span>
            </div>
        </div>
    );
};

// --- Mindful Tapper Component ---
const MindfulTapper: React.FC = () => {
    const [score, setScore] = useState(0);
    const [circles, setCircles] = useState<{ id: number, top: number, left: number }[]>([]);

    const addCircle = useCallback(() => {
        if (circles.length >= 5) return;
        const newCircle = {
            id: Date.now(),
            top: Math.random() * 85, // %
            left: Math.random() * 85, // %
        };
        setCircles(prev => [...prev, newCircle]);
    }, [circles.length]);
    
    useEffect(() => {
        const interval = setInterval(addCircle, 1500);
        return () => clearInterval(interval);
    }, [addCircle]);
    
    const handleTap = (id: number) => {
        setCircles(prev => prev.filter(c => c.id !== id));
        setScore(prev => prev + 1);
    };

    return (
        <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md h-80">
            <h2 className="text-xl font-semibold mb-2">Mindful Tapper</h2>
            <p className="text-[--color-text-subtle] mb-4">Tap the circles as they appear. Score: <span className="font-bold">{score}</span></p>
            <div className="relative w-full h-52 bg-[--color-bg-input] rounded-lg overflow-hidden">
                {circles.map(circle => (
                     <div
                        key={circle.id}
                        className="absolute w-10 h-10 bg-[--color-success-main] rounded-full cursor-pointer animate-fade-in"
                        style={{ top: `${circle.top}%`, left: `${circle.left}%` }}
                        onClick={() => handleTap(circle.id)}
                    />
                ))}
            </div>
        </div>
    );
};

// --- Affirmation Cards Component ---
const AffirmationCards: React.FC = () => {
    const affirmations = [
        "I am capable and strong.",
        "I choose to be happy and to love myself today.",
        "I am in control of my own life.",
        "I am worthy of good things.",
        "I release all tension and embrace tranquility.",
        "My potential to succeed is infinite."
    ];
    const [currentAffirmation, setCurrentAffirmation] = useState(affirmations[0]);

    const getNewAffirmation = () => {
        const newIndex = Math.floor(Math.random() * affirmations.length);
        setCurrentAffirmation(affirmations[newIndex]);
    };

    return (
         <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md flex flex-col items-center justify-between h-80">
            <h2 className="text-xl font-semibold text-center">Positive Affirmations</h2>
            <div className="flex-grow flex items-center justify-center p-4">
                 <p className="text-2xl italic text-center text-[--color-primary-text-on-bg]">"{currentAffirmation}"</p>
            </div>
            <button onClick={getNewAffirmation} className="w-full px-6 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                New Affirmation
            </button>
        </div>
    );
};


const Games: React.FC<GamesProps> = ({ ownedItems }) => {
    const [activeGame, setActiveGame] = useState<string | null>(null);

    const purchasedGames = MOCK_STORE_ITEMS.filter(
        item => item.type === 'game' && ownedItems.includes(item.id)
    );
    
    const handlePlayGame = (gameName: string) => {
        setActiveGame(gameName);
    };

    // Render the active game if one is selected
    if (activeGame === 'Pattern Match Game') {
        return <PatternMatchGame onBack={() => setActiveGame(null)} />;
    }
    if (activeGame === 'Color Match Game') {
        return <ColorMatchGame onBack={() => setActiveGame(null)} />;
    }
    if (activeGame === 'Word Weave Game') {
        return <WordWeaveGame onBack={() => setActiveGame(null)} />;
    }


    // Render the main games hub
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-[--color-text-main]">Relaxation Games</h1>
            <p className="text-[--color-text-secondary]">
                Take a short break with these simple activities designed to calm your mind and reduce stress.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                <BreathingExercise />
                <MindfulTapper />
                <AffirmationCards />
            </div>

            {purchasedGames.length > 0 && (
                <div className="mt-12">
                    <h2 className="text-2xl font-bold text-[--color-text-main] mb-4">Your Games</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                        {purchasedGames.map(game => {
                            // Ensure the icon is a valid component and assign it to a capitalized variable.
                            const GameIcon = game.icon;
                            if (!GameIcon) return null;

                            return (
                                <div key={game.id} className="bg-[--color-bg-card] p-6 rounded-lg shadow-md flex flex-col items-center justify-between h-80">
                                    <h2 className="text-xl font-semibold text-center">{game.name}</h2>
                                    <GameIcon className="w-24 h-24 text-[--color-primary] my-4" />
                                    <p className="text-center text-[--color-text-subtle] mb-4">{game.description}</p>
                                    <button
                                        onClick={() => handlePlayGame(game.name)}
                                        className="w-full px-6 py-2 bg-[--color-success-main] text-white rounded-md hover:opacity-90 transition"
                                    >
                                        Play
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Games;