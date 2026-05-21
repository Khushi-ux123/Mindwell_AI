import React from 'react';

export type Mood = {
  id: number;
  date: string; // YYYY-MM-DD
  rating: number; // 1-5
  notes?: string;
};

// FIX: Add missing MoodLog type.
export type MoodLog = {
    id: number;
    mood: Mood['rating'];
    notes?: string;
    timestamp: Date;
    completed: boolean;
};

// FIX: Add missing AIAnalysis type.
export type AIAnalysis = {
    sentiment: 'Positive' | 'Negative' | 'Neutral';
    reflection: string;
    advice: string;
};

// FIX: Add missing User type.
export type User = {
    email: string;
};

export type JournalEntry = {
  id: number;
  date: string; // ISO string
  content: string;
  sentiment?: 'Positive' | 'Negative' | 'Neutral';
  aiFeedback?: string;
};

export type Appointment = {
  id: number;
  doctorName: string;
  specialty: string;
  date: string; // ISO string
  status: 'upcoming' | 'completed' | 'cancelled';
  type: 'video' | 'chat' | 'in-person';
  reminder?: 'none' | '1-hour' | '1-day';
};

export type Meditation = {
  id: number;
  title: string;
  type: 'audio' | 'video';
  category: 'meditation' | 'motivation';
  duration: number; // in minutes
  description: string;
  thumbnail: string;
  sourceUrl: string;
};

// FIX: Add missing Video type.
export type Video = {
    id: number;
    title: string;
    category: 'Meditation' | 'Mindfulness' | 'Motivation';
    url: string;
};

// FIX: Add missing Reply type.
export type Reply = {
    id: string;
    author: string;
    content: string;
    timestamp: Date;
};

// FIX: Add missing ForumPost type.
export type ForumPost = {
    id: string;
    author: string;
    title: string;
    content: string;
    language: Language;
    timestamp: Date;
    replies: Reply[];
};

export type CommunityMessage = {
  id: number;
  user: string;
  avatar: string;
  text: string;
  timestamp: string;
  originalLanguage: Language;
};

export type Badge = {
    id: number;
    name: string;
    icon: React.ComponentType<{className?: string;}>;
    unlocked: boolean;
};

export type StoreItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  icon: React.ComponentType<{ className?: string }>;
  type: 'game' | 'theme';
  themeKey?: Theme;
};

// FIX: Update UserProfile type with missing fields.
export type UserProfile = {
  name: string;
  email: string;
  avatar: string;
  points: number;
  xp: number;
  level: number;
  goals: string[];
  likedVideoIds: number[];
  bookmarkedVideoIds: number[];
  unlockedAvatarUrls: string[];
  meditationsCompleted: number;
  notificationSettings: {
    dailyReminder: { enabled: boolean, time: string };
    affirmations: { enabled: boolean, time: string };
    meditationReminders: { enabled: boolean, time: string };
  };
};

export type Theme = 'default' | 'zen-garden' | 'ocean-waves';

export type Language = 'en' | 'es' | 'hi';

// FIX: Update Page type to match usage in App.tsx.
export type Page = 'Dashboard' | 'Mood Tracker' | 'Journal' | 'Meditation' | 'Appointments' | 'Community' | 'Chatbot' | 'Games' | 'Store' | 'Profile';


export type ChatMessage = {
  id: number;
  role: 'user' | 'model';
  text: string;
  sources?: any[];
};

// FIX: Add missing AIAnalyticsReport type.
export type AIAnalyticsReport = {
    overallSentiment: string;
    moodTrends: string[];
    potentialTriggers: string[];
    suggestions: string[];
};

// FIX: Add missing Doctor type.
export type Doctor = {
    id: number;
    name: string;
    specialty: string;
    availability: string[];
};

// FIX: Add missing Feedback type.
export type Feedback = {
    id: number;
    category: 'bug' | 'suggestion' | 'general';
    message: string;
    timestamp: Date;
    userName: string;
};

export type DailyPlanItem = {
    activity: Page;
    reason: string;
    completed: boolean;
};