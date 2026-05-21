import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCwIcon } from './Icons';

interface PatternMatchGameProps {
    onBack: () => void;
}

const cardEmojis = ['🧠', '❤️', '😊', '🧘', '☀️', '⭐', '🎵', '🌱'];
const STORAGE_KEY = 'patternMatchGameState';

type Card = {
    id: number;
    emoji: string;
    isFlipped: boolean;
    isMatched: boolean;
};

const PatternMatchGame: React.FC<PatternMatchGameProps> = ({ onBack }) => {
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedCards, setFlippedCards] = useState<Card[]>([]);
    const [justMatchedIds, setJustMatchedIds] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [isGameWon, setIsGameWon] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Sound generation function
    const playSound = useCallback((type: 'flip' | 'match' | 'fail' | 'win') => {
        if (!audioContextRef.current) {
            try {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API is not supported in this browser.", e);
                return;
            }
        }
        const ctx = audioContextRef.current;
        if (!ctx) return;

        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        const now = ctx.currentTime;
        gainNode.gain.setValueAtTime(0, now);

        switch (type) {
            case 'flip':
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(800, now);
                gainNode.gain.linearRampToValueAtTime(0.1, now + 0.02);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.1);
                oscillator.start(now);
                oscillator.stop(now + 0.1);
                break;
            case 'match':
                oscillator.type = 'triangle';
                gainNode.gain.linearRampToValueAtTime(0.15, now + 0.02);
                oscillator.frequency.setValueAtTime(600, now);
                oscillator.frequency.setValueAtTime(900, now + 0.1);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;
            case 'fail':
                oscillator.type = 'sawtooth';
                gainNode.gain.linearRampToValueAtTime(0.1, now + 0.02);
                oscillator.frequency.setValueAtTime(400, now);
                oscillator.frequency.linearRampToValueAtTime(200, now + 0.2);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;
            case 'win':
                oscillator.type = 'sine';
                gainNode.gain.linearRampToValueAtTime(0.15, now + 0.02);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.6);
                oscillator.frequency.setValueAtTime(523.25, now); // C5
                oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
                oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
                oscillator.frequency.setValueAtTime(1046.50, now + 0.3); // C6
                oscillator.start(now);
                oscillator.stop(now + 0.6);
                break;
        }
    }, []);

    // Sets up a brand new, shuffled game board
    const shuffleAndDeal = () => {
        localStorage.removeItem(STORAGE_KEY);
        const doubledEmojis = [...cardEmojis, ...cardEmojis];
        const shuffled = doubledEmojis.sort(() => Math.random() - 0.5);
        setCards(shuffled.map((emoji, index) => ({
            id: index,
            emoji: emoji,
            isFlipped: false,
            isMatched: false,
        })));
        setMoves(0);
        setFlippedCards([]);
        setJustMatchedIds([]);
        setIsGameWon(false);
    };

    // On component mount, try to load a saved game from localStorage
    useEffect(() => {
        const savedStateJSON = localStorage.getItem(STORAGE_KEY);
        if (savedStateJSON) {
            try {
                const savedState = JSON.parse(savedStateJSON);
                setCards(savedState.cards);
                setMoves(savedState.moves);
                setIsGameWon(savedState.isGameWon);
            } catch (error) {
                console.error("Failed to parse saved game state, starting a new game.", error);
                shuffleAndDeal();
            }
        } else {
            shuffleAndDeal();
        }
    }, []);

    // Save the game state to localStorage whenever it changes
    useEffect(() => {
        if (cards.length > 0) {
            const gameState = { cards, moves, isGameWon };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
        }
    }, [cards, moves, isGameWon]);

    // This effect handles the logic for checking two flipped cards
    useEffect(() => {
        if (flippedCards.length === 2) {
            setMoves(prev => prev + 1);
            const [firstCard, secondCard] = flippedCards;
            if (firstCard.emoji === secondCard.emoji) {
                playSound('match');
                setCards(prevCards => prevCards.map(card =>
                    card.emoji === firstCard.emoji ? { ...card, isMatched: true } : card
                ));
                setJustMatchedIds([firstCard.id, secondCard.id]);
                setTimeout(() => {
                    setFlippedCards([]);
                    setJustMatchedIds([]);
                }, 800);
            } else {
                playSound('fail');
                setTimeout(() => {
                    setCards(prevCards => prevCards.map(card =>
                        card.id === firstCard.id || card.id === secondCard.id ? { ...card, isFlipped: false } : card
                    ));
                    setFlippedCards([]);
                }, 1000);
            }
        }
    }, [flippedCards, playSound]);
    
    // This effect checks if all cards have been matched to determine a win
    useEffect(() => {
        if (cards.length > 0 && !isGameWon && cards.every(card => card.isMatched)) {
            playSound('win');
            setIsGameWon(true);
        }
    }, [cards, isGameWon, playSound]);

    const handleCardClick = (clickedCard: Card) => {
        if (flippedCards.length === 2 || clickedCard.isFlipped || clickedCard.isMatched || justMatchedIds.length > 0) {
            return;
        }
        playSound('flip');
        setCards(prevCards => prevCards.map(card =>
            card.id === clickedCard.id ? { ...card, isFlipped: true } : card
        ));
        setFlippedCards(prev => [...prev, { ...clickedCard, isFlipped: true }]);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <button onClick={onBack} className="text-[--color-primary] hover:underline">
                    &larr; Back to Games
                </button>
                <h1 className="text-xl font-bold text-[--color-text-main]">
                    Pattern Match
                </h1>
                <div className="flex items-center gap-4">
                     <span className="font-medium text-lg">Moves: {moves}</span>
                    <button onClick={shuffleAndDeal} className="flex items-center justify-center gap-2 px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] font-semibold rounded-md hover:bg-[--color-primary-hover] transition" title="New Game">
                        <RotateCwIcon className="w-5 h-5"/>
                        <span>New Game</span>
                    </button>
                </div>
            </div>

            <div className="bg-[--color-bg-card] p-4 sm:p-6 rounded-lg shadow-md">
                {isGameWon ? (
                    <div className="flex flex-col items-center justify-center h-96">
                        <h2 className="text-3xl font-bold text-[--color-success-main] mb-4">You Won!</h2>
                        <p className="text-lg mb-6">You found all the matches in {moves} moves.</p>
                        <button onClick={shuffleAndDeal} className="flex items-center justify-center px-6 py-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                            <RotateCwIcon className="w-5 h-5 mr-2"/>
                            Play Again
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-4 gap-4">
                        {cards.map(card => (
                            <div
                                key={card.id}
                                className={`aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-transform duration-300 
                                ${card.isFlipped || card.isMatched ? 'bg-[--color-primary-light-bg] rotate-y-180' : 'bg-[--color-bg-input] hover:opacity-80'}
                                ${justMatchedIds.includes(card.id) ? 'animate-match-glow' : ''}`}
                                onClick={() => handleCardClick(card)}
                                style={{ transformStyle: 'preserve-3d' }}
                            >
                                <span className={`text-3xl sm:text-5xl transition-opacity duration-300 ${card.isFlipped || card.isMatched ? 'opacity-100' : 'opacity-0'}`} style={{ transform: 'rotateY(180deg)' }}>
                                    {card.emoji}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatternMatchGame;
