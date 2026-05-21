import React, { useState, useRef, useEffect } from 'react';
import { analyzeJournalSentiment } from '../services/geminiService';
import { MOCK_JOURNAL_ENTRIES } from '../constants';
import type { JournalEntry } from '../types';
import { MicIcon, SparklesIcon } from './Icons';
import { useToast } from './ToastProvider';

// FIX: Cast window to 'any' to access non-standard SpeechRecognition properties.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;


interface JournalProps {
    onAddMindCoins: (amount: number) => void;
}

const Journal: React.FC<JournalProps> = ({ onAddMindCoins }) => {
    const [entries, setEntries] = useState<JournalEntry[]>(MOCK_JOURNAL_ENTRIES);
    const [newEntry, setNewEntry] = useState<string>('');
    const [isListening, setIsListening] = useState<boolean>(false);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const toast = useToast();
    
    const recognitionRef = useRef<any>(null);
    const finalTranscriptRef = useRef<string>('');

    useEffect(() => {
        return () => {
            // Cleanup: stop recognition if component unmounts while listening
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const handleSaveEntry = async () => {
        if (!newEntry.trim()) return;

        const entryToSave: JournalEntry = {
            id: entries.length + 1,
            date: new Date().toISOString(),
            content: newEntry,
        };

        setIsAnalyzing(true);
        try {
            const result = await analyzeJournalSentiment(newEntry);
            entryToSave.sentiment = result.sentiment;
            // FIX: Use correct property names `advice` and `reflection` from the AIAnalysis type.
            // Combine actionable advice and reflection question for display
            entryToSave.aiFeedback = `${result.advice}\n\nReflection: ${result.reflection}`;
        } catch (error) {
            console.error("Failed to analyze sentiment:", error);
            entryToSave.aiFeedback = "Could not analyze sentiment at this time.";
        }
        
        setEntries([entryToSave, ...entries]);
        setNewEntry('');
        setIsAnalyzing(false);
        onAddMindCoins(10);
        toast.show("You earned 10 MindCoins for writing a journal entry!", { type: 'success' });
    };

    const handleToggleListening = () => {
        if (!SpeechRecognition) {
            toast.show("Speech recognition is not supported in this browser.", { type: 'info' });
            return;
        }

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                setIsListening(true);
                finalTranscriptRef.current = newEntry; // Store current text
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognition.onerror = (event: any) => {
                console.error("Speech recognition error:", event.error);
                setIsListening(false);
            };
            
            recognition.onresult = (event: any) => {
                let interimTranscript = '';
                let finalTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript + ' ';
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                
                // Update final transcript ref for future final results
                finalTranscriptRef.current += finalTranscript;

                // Update the textarea with interim results for real-time feedback
                setNewEntry(finalTranscriptRef.current + interimTranscript);
            };
            
            recognition.start();
            recognitionRef.current = recognition;
        }
    };


    const getSentimentClasses = (sentiment?: 'Positive' | 'Negative' | 'Neutral') => {
        switch (sentiment) {
            case 'Positive': return 'bg-[--color-success-bg] text-[--color-success-text]';
            case 'Negative': return 'bg-[--color-danger-bg] text-[--color-danger-text]';
            case 'Neutral': return 'bg-[--color-warning-bg] text-[--color-warning-text]';
            default: return 'bg-[--color-bg-input]';
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-[--color-text-main]">AI Journaling Assistant</h1>
            
            <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-2">New Entry</h2>
                <textarea
                    value={newEntry}
                    onChange={(e) => setNewEntry(e.target.value)}
                    placeholder="Write about your day, your thoughts, your feelings..."
                    className="w-full mt-2 p-3 border border-[--color-border] rounded-md bg-[--color-bg-input]"
                    rows={8}
                    disabled={isListening}
                />
                <div className="flex flex-col sm:flex-row items-center justify-between mt-4 space-y-2 sm:space-y-0 sm:space-x-2">
                    <button 
                        onClick={handleToggleListening} 
                        className={`w-full sm:w-auto flex items-center justify-center px-4 py-2 text-white rounded-md transition-colors ${
                            isListening ? 'bg-red-500 animate-pulse-red' : 'bg-gray-500 hover:bg-gray-600'
                        }`}
                        >
                        <MicIcon className="w-5 h-5 mr-2"/>
                        {isListening ? 'Stop Listening' : 'Use Voice Input'}
                    </button>
                    <button onClick={handleSaveEntry} disabled={!newEntry.trim() || isAnalyzing || isListening} className="w-full sm:w-auto flex items-center justify-center px-6 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] disabled:opacity-50 transition">
                       {isAnalyzing ? 'Analyzing...' : 'Save & Analyze'}
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[--color-text-main]">Past Entries</h2>
                {entries.map(entry => (
                    <div key={entry.id} className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-start">
                           <p className="text-sm text-[--color-text-subtle]">{new Date(entry.date).toLocaleString()}</p>
                           {entry.sentiment && (
                               <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getSentimentClasses(entry.sentiment)}`}>
                                   {entry.sentiment}
                               </span>
                           )}
                        </div>
                        <p className="mt-4 text-[--color-text-secondary] whitespace-pre-wrap">{entry.content}</p>
                        {entry.aiFeedback && (
                             <div className="mt-4 p-4 bg-[--color-primary-light-bg] rounded-lg flex items-start space-x-3">
                                <SparklesIcon className="w-5 h-5 text-[--color-primary] mt-1 flex-shrink-0"/>
                                <p className="text-[--color-primary-text-on-bg] whitespace-pre-wrap">{entry.aiFeedback}</p>
                             </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Journal;