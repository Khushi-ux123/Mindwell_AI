import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Content } from '@google/ai/generativelanguage';
import { generateChatResponseStream, textToSpeech } from '../services/geminiService';
import type { ChatMessage } from '../types';
import { SendIcon, SparklesIcon, GlobeIcon, Volume2Icon, VolumeXIcon, MicIcon } from './Icons';
import { useToast } from './ToastProvider';

interface ChatbotProps {
  t: (key: string) => string;
}

// Check for SpeechRecognition API
// FIX: Cast window to 'any' to access non-standard SpeechRecognition properties.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

// Helper function to decode base64 string to Uint8Array
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper function to decode raw audio data into an AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


const Chatbot: React.FC<ChatbotProps> = ({ t }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 0, role: 'model', text: t('chatbot_welcome') }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [useSearch, setUseSearch] = useState(false);
    const [useTts, setUseTts] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const toast = useToast();
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const recognitionRef = useRef<any>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        return () => {
            audioContextRef.current?.close();
            recognitionRef.current?.stop();
        };
    }, []);

    useEffect(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, [messages]);

    const playAudio = useCallback(async (base64Audio: string) => {
        if (!base64Audio || !audioContextRef.current) return;
        try {
            const audioData = decode(base64Audio);
            const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
            const source = audioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContextRef.current.destination);
            source.start();
        } catch (error) {
            console.error("Failed to play audio:", error);
        }
    }, []);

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

            recognition.onstart = () => setIsListening(true);
            recognition.onend = () => setIsListening(false);
            recognition.onerror = (event: any) => {
                console.error("Speech recognition error:", event.error);
                setIsListening(false);
            };

            let finalTranscript = '';
            recognition.onresult = (event: any) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                setInput(finalTranscript + interimTranscript);
            };
            
            recognition.start();
            recognitionRef.current = recognition;
        }
    };


    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;
        
        // Stop listening if user sends message manually
        if (isListening) {
           recognitionRef.current?.stop();
           setIsListening(false);
        }

        const newUserMessage: ChatMessage = {
            id: messages.length,
            role: 'user',
            text: input,
        };
        const newModelMessage = {
            id: messages.length + 1,
            role: 'model' as const,
            text: '',
        };
        setMessages(prev => [...prev, newUserMessage, newModelMessage]);
        setInput('');
        setIsLoading(true);

        const history: Content[] = [...messages, newUserMessage].map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }],
        }));

        let fullResponseText = '';
        let sources: any[] = [];
        
        try {
            const stream = await generateChatResponseStream(history, input, useSearch);
            
            for await (const chunk of stream) {
                fullResponseText += chunk.text;
                setMessages(prev => prev.map(msg => msg.id === newModelMessage.id ? { ...msg, text: fullResponseText } : msg));
                
                if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
                    sources = chunk.candidates[0].groundingMetadata.groundingChunks;
                }
            }

            setMessages(prev => prev.map(msg => msg.id === newModelMessage.id ? { ...msg, text: fullResponseText, sources: sources } : msg));

            if (useTts && fullResponseText) {
                const audio = await textToSpeech(fullResponseText);
                await playAudio(audio);
            }

        } catch (error) {
            console.error("Chat API call failed:", error);
            const errorMessage = "Sorry, I encountered an error. Please try again.";
            setMessages(prev => prev.map(msg => msg.id === newModelMessage.id ? { ...msg, text: errorMessage } : msg));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-[--color-bg-card] rounded-lg shadow-md">
            <header className="p-4 border-b border-[--color-border] flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-[--color-text-main]">AI Chatbot</h1>
                    <p className="text-sm text-[--color-text-subtle]">Your personal AI companion.</p>
                </div>
                <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                    <label htmlFor="search-toggle" className="flex items-center cursor-pointer">
                        <GlobeIcon className="w-5 h-5 mr-2 text-[--color-text-subtle]" />
                        <span className="text-sm font-medium mr-2">{t('enable_web_search')}</span>
                        <div className="relative">
                            <input type="checkbox" id="search-toggle" className="sr-only" checked={useSearch} onChange={() => setUseSearch(!useSearch)} />
                            <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${useSearch ? 'translate-x-full bg-[--color-primary]' : ''}`}></div>
                        </div>
                    </label>
                     <label htmlFor="tts-toggle" className="flex items-center cursor-pointer">
                        { useTts ? <Volume2Icon className="w-5 h-5 mr-2 text-[--color-text-subtle]" /> : <VolumeXIcon className="w-5 h-5 mr-2 text-[--color-text-subtle]" />}
                        <span className="text-sm font-medium mr-2">{t('enable_tts')}</span>
                        <div className="relative">
                            <input type="checkbox" id="tts-toggle" className="sr-only" checked={useTts} onChange={() => setUseTts(!useTts)} />
                            <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${useTts ? 'translate-x-full bg-[--color-primary]' : ''}`}></div>
                        </div>
                    </label>
                </div>
            </header>

            <main ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-6">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'model' ? 'bg-[--color-primary] text-[--color-text-on-primary]' : 'bg-[--color-bg-input]'}`}>
                            {msg.role === 'model' ? <SparklesIcon className="w-6 h-6"/> : 'U'}
                        </div>
                        <div className={`p-3 rounded-lg max-w-lg shadow-sm ${msg.role === 'model' ? 'bg-[--color-bg-input]' : 'bg-[--color-primary-light-bg] text-[--color-primary-text-on-bg]'}`}>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                             {msg.sources && msg.sources.length > 0 && (
                                <div className="mt-4 pt-2 border-t border-[--color-border]">
                                    <h4 className="text-xs font-semibold mb-1">Sources:</h4>
                                    <ul className="text-xs space-y-1">
                                        {msg.sources.map((source, index) => (
                                            <li key={index} className="truncate">
                                                <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-[--color-primary] hover:underline">
                                                    {source.web.title || source.web.uri}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && messages[messages.length-1].role !== 'model' && (
                     <div className="flex items-start gap-3">
                         <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-[--color-primary] text-[--color-text-on-primary]">
                            <SparklesIcon className="w-6 h-6"/>
                        </div>
                         <div className="p-3 rounded-lg max-w-lg shadow-sm bg-[--color-bg-input]">
                             <div className="animate-pulse flex space-x-2">
                                <div className="rounded-full bg-gray-400 dark:bg-gray-600 h-3 w-3"></div>
                                <div className="rounded-full bg-gray-400 dark:bg-gray-600 h-3 w-3"></div>
                                <div className="rounded-full bg-gray-400 dark:bg-gray-600 h-3 w-3"></div>
                            </div>
                         </div>
                    </div>
                )}
            </main>

            <footer className="p-4 border-t border-[--color-border] bg-[--color-bg-card]">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={t('ask_anything')}
                        className="flex-1 p-2 border border-[--color-border] rounded-lg bg-[--color-bg-input] focus:ring-[--color-primary] focus:border-[--color-primary]"
                        disabled={isLoading}
                    />
                    <button onClick={handleToggleListening} disabled={!SpeechRecognition} className={`p-3 rounded-full transition ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-[--color-bg-input] hover:bg-[--color-bg-hover]'}`}>
                        <MicIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={handleSendMessage} disabled={isLoading || !input.trim()} className="p-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-full hover:bg-[--color-primary-hover] transition disabled:opacity-50">
                        <SendIcon className="w-5 h-5"/>
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default Chatbot;