import React, { useState, useRef } from 'react';
import { RotateCwIcon } from './Icons';

interface WordWeaveGameProps {
    onBack: () => void;
}

// Static game data for simplicity
const GRID_SIZE = 10;
const WORDS = ['MIND', 'CALM', 'FOCUS', 'ZEN', 'JOY', 'HOPE'];
const GRID_DATA = [
    ['C', 'A', 'L', 'M', 'X', 'B', 'Q', 'R', 'S', 'T'],
    ['Z', 'E', 'N', 'Y', 'A', 'J', 'O', 'Y', 'V', 'W'],
    ['D', 'C', 'F', 'O', 'C', 'U', 'S', 'K', 'L', 'P'],
    ['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'],
    ['H', 'O', 'P', 'E', 'Q', 'R', 'S', 'T', 'U', 'V'],
    ['W', 'X', 'Y', 'Z', 'A', 'B', 'C', 'D', 'E', 'F'],
    ['G', 'H', 'M', 'I', 'N', 'D', 'K', 'L', 'M', 'N'],
    ['O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
    ['Y', 'Z', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    ['I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'],
];

type Cell = { r: number; c: number };

const WordWeaveGame: React.FC<WordWeaveGameProps> = ({ onBack }) => {
    const [selectedCells, setSelectedCells] = useState<Cell[]>([]);
    const [foundWords, setFoundWords] = useState<string[]>([]);
    const [isMouseDown, setIsMouseDown] = useState(false);
    const gameContainerRef = useRef<HTMLDivElement>(null);

    const isGameWon = foundWords.length === WORDS.length;

    const resetGame = () => {
        setSelectedCells([]);
        setFoundWords([]);
    };

    const handleSelectionEnd = () => {
        if (selectedCells.length > 0) {
            const selectedWord = selectedCells.map(cell => GRID_DATA[cell.r][cell.c]).join('');
            const reversedSelectedWord = [...selectedCells].reverse().map(cell => GRID_DATA[cell.r][cell.c]).join('');
            
            if (WORDS.includes(selectedWord) && !foundWords.includes(selectedWord)) {
                setFoundWords(prev => [...prev, selectedWord]);
            } else if (WORDS.includes(reversedSelectedWord) && !foundWords.includes(reversedSelectedWord)) {
                setFoundWords(prev => [...prev, reversedSelectedWord]);
            }
        }
        setSelectedCells([]);
        setIsMouseDown(false);
    };

    const handleMouseOver = (r: number, c: number) => {
        if (isMouseDown) {
            const isAlreadySelected = selectedCells.some(cell => cell.r === r && cell.c === c);
            if (!isAlreadySelected) {
                setSelectedCells(prev => [...prev, { r, c }]);
            }
        }
    };
    
    const getCellStatus = (r: number, c: number): 'selected' | 'found' | 'default' => {
        if (selectedCells.some(cell => cell.r === r && cell.c === c)) return 'selected';
        
        // This is inefficient but fine for a small static grid
        for (const word of foundWords) {
            if (word === 'MIND' && c >= 2 && c <= 5 && r === 6) return 'found';
            if (word === 'CALM' && c >= 0 && c <= 3 && r === 0) return 'found';
            if (word === 'ZEN' && c >= 0 && c <= 2 && r === 1) return 'found';
            if (word === 'JOY' && c >= 5 && c <= 7 && r === 1) return 'found';
            if (word === 'FOCUS' && c >= 2 && c <= 6 && r === 2) return 'found';
            if (word === 'HOPE' && c >= 0 && c <= 3 && r === 4) return 'found';
        }

        return 'default';
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <button onClick={onBack} className="text-[--color-primary] hover:underline">&larr; Back to Games</button>
                <h1 className="text-xl font-bold text-[--color-text-main]">Word Weave</h1>
                <button onClick={resetGame} className="flex items-center justify-center gap-2 px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] font-semibold rounded-md hover:bg-[--color-primary-hover] transition" title="New Game">
                    <RotateCwIcon className="w-5 h-5" />
                    <span>New Game</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-[--color-bg-card] p-4 sm:p-6 rounded-lg shadow-md">
                    {isGameWon ? (
                        <div className="flex flex-col items-center justify-center h-full">
                           <h2 className="text-3xl font-bold text-[--color-success-main] mb-4">You found all words!</h2>
                           <button onClick={resetGame} className="flex items-center justify-center gap-2 px-6 py-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                                <RotateCwIcon className="w-5 h-5" />
                                <span>Play Again</span>
                            </button>
                        </div>
                    ) : (
                         <div
                            ref={gameContainerRef}
                            className="grid gap-1 user-select-none"
                            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
                            onMouseUp={handleSelectionEnd}
                            onMouseLeave={handleSelectionEnd} // End selection if mouse leaves grid
                        >
                            {GRID_DATA.flat().map((letter, index) => {
                                const r = Math.floor(index / GRID_SIZE);
                                const c = index % GRID_SIZE;
                                const status = getCellStatus(r, c);
                                const cellClasses = {
                                    default: 'bg-[--color-bg-input]',
                                    selected: 'bg-yellow-400 dark:bg-yellow-600',
                                    found: 'bg-[--color-success-main] text-white',
                                };

                                return (
                                    <div
                                        key={index}
                                        className={`aspect-square rounded-md flex items-center justify-center font-bold text-lg cursor-pointer transition-colors ${cellClasses[status]}`}
                                        onMouseDown={() => { setIsMouseDown(true); setSelectedCells([{r, c}]); }}
                                        onMouseOver={() => handleMouseOver(r, c)}
                                    >
                                        {letter}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-semibold mb-4">Words to Find</h2>
                    <ul className="space-y-2">
                        {WORDS.map(word => (
                            <li key={word} className={`text-lg transition-colors ${foundWords.includes(word) ? 'line-through text-[--color-text-subtle]' : 'font-semibold'}`}>
                                {word}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default WordWeaveGame;