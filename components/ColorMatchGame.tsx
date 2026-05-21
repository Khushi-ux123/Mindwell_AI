import React, { useState, useEffect, useCallback } from 'react';
import { RotateCwIcon } from './Icons';

interface ColorMatchGameProps {
    onBack: () => void;
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
const GRID_SIZE = 5;
const GAME_DURATION = 30; // seconds

const ColorMatchGame: React.FC<ColorMatchGameProps> = ({ onBack }) => {
    const [grid, setGrid] = useState<string[]>([]);
    const [targetColor, setTargetColor] = useState<string>('');
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [isGameOver, setIsGameOver] = useState(false);

    const generateNewRound = useCallback(() => {
        const newGrid = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => COLORS[Math.floor(Math.random() * COLORS.length)]);
        setGrid(newGrid);
        
        // Ensure target color is present in the grid
        const newTargetColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        if (!newGrid.includes(newTargetColor)) {
            const randomIndex = Math.floor(Math.random() * newGrid.length);
            newGrid[randomIndex] = newTargetColor;
        }
        setTargetColor(newTargetColor);
    }, []);
    
    const startGame = useCallback(() => {
        setScore(0);
        setTimeLeft(GAME_DURATION);
        setIsGameOver(false);
        generateNewRound();
    }, [generateNewRound]);

    useEffect(() => {
        startGame();
    }, [startGame]);

    useEffect(() => {
        if (timeLeft > 0 && !isGameOver) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setIsGameOver(true);
        }
    }, [timeLeft, isGameOver]);
    
    const correctTilesLeft = grid.filter(color => color === targetColor).length;

    useEffect(() => {
        if (grid.length > 0 && correctTilesLeft === 0 && !isGameOver) {
            setScore(prev => prev + 5); // Bonus for clearing the board
            generateNewRound();
        }
    }, [grid, correctTilesLeft, generateNewRound, isGameOver]);

    const handleTileClick = (index: number) => {
        if (isGameOver || grid[index] === 'transparent') return;

        if (grid[index] === targetColor) {
            setScore(prev => prev + 1);
            const newGrid = [...grid];
            newGrid[index] = 'transparent';
            setGrid(newGrid);
        } else {
            // Penalty
            setScore(prev => Math.max(0, prev - 1));
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <button onClick={onBack} className="text-[--color-primary] hover:underline">&larr; Back to Games</button>
                <h1 className="text-xl font-bold text-[--color-text-main]">Color Match</h1>
            </div>
            
            <div className="bg-[--color-bg-card] p-4 sm:p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4 text-lg font-semibold">
                    <div>Score: <span className="text-[--color-primary]">{score}</span></div>
                    <div>Time Left: <span className="text-[--color-danger-main]">{timeLeft}s</span></div>
                </div>
                
                {isGameOver ? (
                    <div className="flex flex-col items-center justify-center h-96">
                        <h2 className="text-3xl font-bold text-[--color-text-secondary] mb-4">Game Over!</h2>
                        <p className="text-xl mb-6">Your final score is: {score}</p>
                        <button onClick={startGame} className="flex items-center justify-center gap-2 px-6 py-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                            <RotateCwIcon className="w-5 h-5" />
                            <span>Play Again</span>
                        </button>
                    </div>
                ) : (
                    <div>
                        <div className="flex items-center justify-center mb-4 space-x-2">
                             <p className="text-lg">Find this color:</p>
                             <div className="w-8 h-8 rounded-md" style={{ backgroundColor: targetColor }}></div>
                        </div>
                        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}>
                            {grid.map((color, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleTileClick(index)}
                                    className="aspect-square rounded-md cursor-pointer transition-all duration-200"
                                    style={{ 
                                        backgroundColor: color,
                                        transform: color === 'transparent' ? 'scale(0)' : 'scale(1)',
                                        opacity: color === 'transparent' ? 0 : 1
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ColorMatchGame;