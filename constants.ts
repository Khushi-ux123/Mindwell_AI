import type { Mood, JournalEntry, Appointment, Meditation, CommunityMessage, Language, StoreItem } from './types';
import { AwardIcon, CalendarDaysIcon, FeatherIcon, HeartPulseIcon, MessageCircleIcon, MoonStarIcon, SunIcon, UsersIcon, VideoIcon, PuzzleIcon, PaintbrushIcon } from './components/Icons';

export const MOCK_MOOD_DATA: Mood[] = [
    { id: 1, date: '2023-10-01', rating: 4 },
    { id: 2, date: '2023-10-02', rating: 3 },
    { id: 3, date: '2023-10-03', rating: 5 },
    { id: 4, date: '2023-10-04', rating: 2 },
    { id: 5, date: '2023-10-05', rating: 4 },
    { id: 6, date: '2023-10-06', rating: 3 },
    { id: 7, date: '2023-10-07', rating: 5 },
];

export const MOCK_JOURNAL_ENTRIES: JournalEntry[] = [
    { id: 1, date: new Date().toISOString(), content: 'Had a really productive day at work. Feeling accomplished.' },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
    { id: 1, doctorName: 'Dr. Anya Sharma', specialty: 'Psychologist', date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), status: 'upcoming', type: 'video', reminder: '1-day' },
    { id: 2, doctorName: 'Dr. Ben Carter', specialty: 'Therapist', date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'upcoming', type: 'chat' },
    { id: 3, doctorName: 'Dr. Chloe Davis', specialty: 'Psychiatrist', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), status: 'completed', type: 'in-person' },
];

export const MOCK_MEDITATIONS: Meditation[] = [
    { id: 1, title: 'Morning Gratitude', type: 'audio', category: 'meditation', duration: 10, description: 'Start your day with a positive mindset.', thumbnail: 'https://picsum.photos/seed/meditation1/400/200', sourceUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { id: 2, title: 'Stress Relief Breathing', type: 'audio', category: 'meditation', duration: 5, description: 'Calm your nerves with this guided breathing exercise.', thumbnail: 'https://picsum.photos/seed/meditation2/400/200', sourceUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { id: 7, title: 'Unlock Your Potential', type: 'video', category: 'motivation', duration: 9, description: 'A powerful speech to help you break through your limits.', thumbnail: 'https://picsum.photos/seed/motivation1/400/200', sourceUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' },
    { id: 3, title: 'Overcoming Anxiety', type: 'video', category: 'meditation', duration: 8, description: 'Learn techniques to manage and overcome anxiety.', thumbnail: 'https://picsum.photos/seed/video1/400/200', sourceUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
    { id: 4, title: 'Deep Sleep Relaxation', type: 'audio', category: 'meditation', duration: 15, description: 'Drift off to sleep peacefully.', thumbnail: 'https://picsum.photos/seed/meditation3/400/200', sourceUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    { id: 5, title: 'Finding Your Strength', type: 'video', category: 'motivation', duration: 12, description: 'A motivational talk to help you discover your inner power.', thumbnail: 'https://picsum.photos/seed/video2/400/200', sourceUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
    { id: 6, title: 'Mindful Focus', type: 'video', category: 'meditation', duration: 7, description: 'Improve your concentration with this guided focus session.', thumbnail: 'https://picsum.photos/seed/video3/400/200', sourceUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
    { id: 8, title: 'The Power of Yet', type: 'video', category: 'motivation', duration: 3, description: 'Embrace challenges and cultivate a growth mindset with this short, inspiring video.', thumbnail: 'https://picsum.photos/seed/motivation2/400/200', sourceUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' },
];


export const MOCK_COMMUNITY_MESSAGES: CommunityMessage[] = [
    { id: 1, user: 'Alex', avatar: 'https://i.pravatar.cc/150?u=alex', text: 'Feeling a bit overwhelmed today, but trying to stay positive.', timestamp: '10:30 AM', originalLanguage: 'en' },
    { id: 2, user: 'Maria', avatar: 'https://i.pravatar.cc/150?u=maria', text: 'Hoy es un buen día. ¡Espero que todos se sientan bien!', timestamp: '10:32 AM', originalLanguage: 'es' },
    { id: 3, user: 'Ravi', avatar: 'https://i.pravatar.cc/150?u=ravi', text: 'आज मैंने एक नई ध्यान तकनीक सीखी। बहुत शांत महसूस कर रहा हूँ।', timestamp: '10:35 AM', originalLanguage: 'hi' },
];

export const MOCK_BADGES = [
    { id: 1, name: 'First Journal', icon: FeatherIcon, unlocked: true },
    { id: 2, name: '7-Day Streak', icon: SunIcon, unlocked: true },
    { id: 3, name: 'Mood Master', icon: HeartPulseIcon, unlocked: false },
    { id: 4, name: 'Meditation Novice', icon: MoonStarIcon, unlocked: true },
    { id: 5, name: 'Community Member', icon: UsersIcon, unlocked: false },
    { id: 6, name: 'First Appointment', icon: CalendarDaysIcon, unlocked: false },
];

export const MOCK_STORE_ITEMS: StoreItem[] = [
    { id: 1, name: 'Pattern Match Game', description: 'A memory game to improve focus and mindfulness.', price: 50, icon: PuzzleIcon, type: 'game' },
    { id: 2, name: 'Zen Garden Theme', description: 'A calming, minimalist theme for the entire app.', price: 75, icon: PaintbrushIcon, type: 'theme', themeKey: 'zen-garden' },
    { id: 3, name: 'Word Weave Game', description: 'Find words in a grid to relax and sharpen your mind.', price: 60, icon: PuzzleIcon, type: 'game' },
    { id: 4, name: 'Ocean Waves Theme', description: 'Bring the soothing sounds and visuals of the ocean to your app.', price: 75, icon: PaintbrushIcon, type: 'theme', themeKey: 'ocean-waves' },
    { id: 5, name: 'Color Match Game', description: 'Match colors to challenge your perception and relax.', price: 55, icon: PuzzleIcon, type: 'game' },
];

export const EMERGENCY_CONTACTS = [
    { name: 'National Suicide Prevention Lifeline', phone: '988' },
    { name: 'Crisis Text Line', phone: 'Text HOME to 741741' },
    { name: 'The Trevor Project', phone: '1-866-488-7386' },
];

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    // General
    'appName': 'MindWell AI',
    'dashboard': 'Dashboard',
    'moodTracker': 'Mood Tracker',
    'journal': 'Journal',
    'meditation': 'Meditation',
    'appointments': 'Appointments',
    'community': 'Community',
    'chatbot': 'Chatbot',
    'games': 'Games',
    'store': 'Store',
    'profile': 'Profile',
    'logout': 'Logout',
    // Dashboard
    'welcome_back': 'Welcome back, User!',
    'motivational_quote': 'Motivational Quote',
    'get_quote': 'Get New Quote',
    'mood_summary': 'Weekly Mood Summary',
    'upcoming_appointment': 'Upcoming Appointment',
    'journal_prompt': 'How are you feeling today?',
    'your_streaks': 'Your Streaks',
    'your_badges': 'Your Badges',
    // Chatbot
    'chatbot_welcome': 'Welcome! I\'m your AI companion. How can I help you today?',
    'ask_anything': 'Ask me anything, or use the mic...',
    'enable_web_search': 'Enable Web Search',
    'enable_tts': 'Enable TTS',
    // Store
    'mind_coins': 'MindCoins',
    'your_balance': 'Your Balance',
    'purchase': 'Purchase',
    'owned': 'Owned',
    'not_enough_coins': 'Not enough coins',
    'item_purchased': 'Item purchased!',
  },
  es: {
    // General
    'appName': 'MenteSana IA',
    'dashboard': 'Panel',
    'moodTracker': 'Seguimiento de Ánimo',
    'journal': 'Diario',
    'meditation': 'Meditación',
    'appointments': 'Citas',
    'community': 'Comunidad',
    'chatbot': 'Chatbot',
    'games': 'Juegos',
    'store': 'Tienda',
    'profile': 'Perfil',
    'logout': 'Cerrar Sesión',
    // Dashboard
    'welcome_back': '¡Bienvenido de nuevo, Usuario!',
    'motivational_quote': 'Cita Motivacional',
    'get_quote': 'Obtener Nueva Cita',
    'mood_summary': 'Resumen Semanal de Ánimo',
    'upcoming_appointment': 'Próxima Cita',
    'journal_prompt': '¿Cómo te sientes hoy?',
    'your_streaks': 'Tus Rachas',
    'your_badges': 'Tus Insignias',
    // Chatbot
    'chatbot_welcome': '¡Bienvenido! Soy tu compañero de IA. ¿Cómo puedo ayudarte hoy?',
    'ask_anything': 'Pregúntame cualquier cosa, o usa el micrófono...',
    'enable_web_search': 'Habilitar Búsqueda Web',
    'enable_tts': 'Habilitar TTS',
    // Store
    'mind_coins': 'MenteMonedas',
    'your_balance': 'Tu Saldo',
    'purchase': 'Comprar',
    'owned': 'Adquirido',
    'not_enough_coins': 'Monedas insuficientes',
    'item_purchased': '¡Artículo comprado!',
  },
  hi: {
    // General
    'appName': 'माइंडवेल एआई',
    'dashboard': 'डैशबोर्ड',
    'moodTracker': 'मूड ट्रैकर',
    'journal': 'जर्नल',
    'meditation': 'ध्यान',
    'appointments': 'अपॉइंटमेंट्स',
    'community': 'समुदाय',
    'chatbot': 'चैटबॉट',
    'games': 'गेम्स',
    'store': 'स्टोर',
    'profile': 'प्रोफ़ाइल',
    'logout': 'लॉग आउट',
    // Dashboard
    'welcome_back': 'वापसी पर स्वागत है, उपयोगकर्ता!',
    'motivational_quote': 'प्रेरक उद्धरण',
    'get_quote': 'नया उद्धरण प्राप्त करें',
    'mood_summary': 'साप्ताहिक मूड सारांश',
    'upcoming_appointment': 'आगामी अपॉइंटमेंट',
    'journal_prompt': 'आज आप कैसा महसूस कर रहे हैं?',
    'your_streaks': 'आपकी स्ट्रीक्स',
    'your_badges': 'आपके बैज',
    // Chatbot
    'chatbot_welcome': 'आपका स्वागत है! मैं आपका AI साथी हूँ। मैं आज आपकी कैसे मदद कर सकता हूँ?',
    'ask_anything': 'मुझसे कुछ भी पूछें, या माइक का उपयोग करें...',
    'enable_web_search': 'वेब खोज सक्षम करें',
    'enable_tts': 'टीटीएस सक्षम करें',
    // Store
    'mind_coins': 'माइंड सिक्के',
    'your_balance': 'आपका बैलेंस',
    'purchase': 'खरीदें',
    'owned': 'प्राप्त',
    'not_enough_coins': 'सिक्के पर्याप्त नहीं हैं',
    'item_purchased': 'आइटम खरीदा गया!',
  }
};

// FIX: Add missing getRandomAnonymousName function.
export const getRandomAnonymousName = (): string => {
    const adjectives = ['Happy', 'Brave', 'Calm', 'Gentle', 'Wise', 'Sunny', 'Creative', 'Kind'];
    const nouns = ['Panda', 'Lion', 'Sparrow', 'River', 'Mountain', 'Forest', 'Explorer', 'Dreamer'];
    return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
};

// FIX: Add missing REDEEMABLE_AVATARS constant.
export const REDEEMABLE_AVATARS = [
    { url: 'https://i.pravatar.cc/150?u=redeem1', cost: 100 },
    { url: 'https://i.pravatar.cc/150?u=redeem2', cost: 100 },
    { url: 'https://i.pravatar.cc/150?u=redeem3', cost: 150 },
    { url: 'https://i.pravatar.cc/150?u=redeem4', cost: 150 },
];
