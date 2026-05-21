import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { predictMood } from '../services/geminiService';
import { MOCK_MOOD_DATA } from '../constants';
import type { Mood, Theme } from '../types';
import { SparklesIcon } from './Icons';
import { useToast } from './ToastProvider';

interface MoodTrackerProps {
  onAddMindCoins: (amount: number) => void;
  activeTheme: Theme;
}

const MoodTracker: React.FC<MoodTrackerProps> = ({ onAddMindCoins, activeTheme }) => {
  const [moods, setMoods] = useState<Mood[]>(MOCK_MOOD_DATA);
  const [selectedMood, setSelectedMood] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [prediction, setPrediction] = useState<string>('');
  const [isLoadingPrediction, setIsLoadingPrediction] = useState<boolean>(false);
  const [chartColor, setChartColor] = useState('#8884d8');
  const toast = useToast();

  // Update chart color when theme changes
  useEffect(() => {
      setTimeout(() => {
          const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
          if (color) {
              setChartColor(color);
          }
      }, 100);
  }, [activeTheme]);

  const moodOptions = [
    { rating: 1, emoji: '😞', label: 'Awful', color: 'bg-red-500' },
    { rating: 2, emoji: '😟', label: 'Bad', color: 'bg-orange-500' },
    { rating: 3, emoji: '😐', label: 'Okay', color: 'bg-yellow-500' },
    { rating: 4, emoji: '🙂', label: 'Good', color: 'bg-lime-500' },
    { rating: 5, emoji: '😄', label: 'Great', color: 'bg-green-500' },
  ];

  const handleLogMood = () => {
    if (selectedMood === 0) return;
    const newMood: Mood = {
      id: moods.length + 1,
      date: new Date().toISOString().split('T')[0],
      rating: selectedMood,
      notes,
    };
    setMoods([...moods, newMood]);
    setSelectedMood(0);
    setNotes('');
    onAddMindCoins(5);
    toast.show("You earned 5 MindCoins for logging your mood!", { type: 'success' });
  };
  
  const handlePredictMood = async () => {
    setIsLoadingPrediction(true);
    const result = await predictMood(moods);
    setPrediction(result);
    setIsLoadingPrediction(false);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-[--color-text-main]">Mood Tracker</h1>
      
      {/* Mood Logging Card */}
      <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">How are you feeling today?</h2>
        <div className="flex flex-col sm:flex-row justify-around items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
          {moodOptions.map(mood => (
            <button key={mood.rating} onClick={() => setSelectedMood(mood.rating)} className={`p-4 rounded-full transition-transform transform hover:scale-110 ${selectedMood === mood.rating ? 'ring-4 ring-[--color-primary]' : ''}`}>
              <span className="text-5xl">{mood.emoji}</span>
              <p className="text-center font-medium mt-2">{mood.label}</p>
            </button>
          ))}
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add a note about your mood... (optional)"
          className="w-full mt-4 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]"
          rows={2}
        />
        <button onClick={handleLogMood} disabled={!selectedMood} className="mt-4 w-full sm:w-auto px-6 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] disabled:opacity-50 transition">
          Log Mood
        </button>
      </div>

      {/* Mood Chart and Prediction */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Your Mood History</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={moods}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} />
                <XAxis dataKey="date" tickFormatter={(tick) => new Date(tick).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} stroke="var(--color-text-subtle)" />
                <YAxis domain={[0, 5]} stroke="var(--color-text-subtle)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }} />
                <Legend />
                <Bar dataKey="rating" fill={chartColor} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">AI Mood Insights</h2>
            <button onClick={handlePredictMood} disabled={isLoadingPrediction} className="w-full flex items-center justify-center px-4 py-2 mb-4 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] disabled:opacity-50 transition">
                <SparklesIcon className="w-5 h-5 mr-2"/>
                {isLoadingPrediction ? 'Analyzing...' : 'Generate Prediction'}
            </button>
            {prediction && (
                <div className="bg-[--color-primary-light-bg] p-4 rounded-lg">
                    <p className="text-[--color-primary-text-on-bg]">{prediction}</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;