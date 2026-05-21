import { GoogleGenAI, Type, Content, Modality } from "@google/genai";
// FIX: Add imports for types used in new functions.
import type { Mood, Language, MoodLog, AIAnalysis, Video, AIAnalyticsReport, DailyPlanItem, Page } from '../types';

// FIX: Per coding guidelines, the API key must be accessed from `process.env.API_KEY`.
// The execution environment is assumed to have this variable available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the sentiment of a journal entry.
 * @param entry - The journal entry text.
 * @returns A promise that resolves to an object with sentiment, actionable advice, and a reflection question.
 */
// FIX: Update return type to AIAnalysis and adjust schema properties to match.
export const analyzeJournalSentiment = async (entry: string): Promise<AIAnalysis> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Analyze the sentiment of the following journal entry. Based on its content, provide one specific and actionable piece of advice. Also, create a single, clear, and encouraging reflection question to help the user explore their feelings or experience in a positive way. The entry is: "${entry}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: {
            type: Type.STRING,
            description: 'The sentiment of the journal entry. Must be one of "Positive", "Negative", or "Neutral".'
          },
          advice: {
            type: Type.STRING,
            description: 'One specific, actionable piece of advice based on the content of the journal entry. It should be encouraging and practical.'
          },
          reflection: {
            type: Type.STRING,
            description: 'A single, clear, and encouraging reflection question that prompts the user to think positively about their experience or feelings.'
          }
        },
        required: ['sentiment', 'advice', 'reflection']
      }
    }
  });

  try {
    const result = JSON.parse(response.text);
    return result;
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    // Fallback in case of parsing error
    return {
      sentiment: 'Neutral',
      advice: 'Thank you for sharing your thoughts.',
      reflection: 'What is one small thing you can look forward to tomorrow?'
    };
  }
};

/**
 * "Predicts" mood trends based on recent data.
 * @param moodData - Array of recent mood logs.
 * @returns A promise that resolves to a string with AI-generated insight.
 */
export const predictMood = async (moodData: Mood[]): Promise<string> => {
  const moodHistory = moodData
    .slice(-7) // Use recent data for more relevant insights
    .map(m => `On ${m.date}, mood rating was ${m.rating} out of 5.`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Based on this recent mood history, provide a short, encouraging insight and one simple, actionable suggestion for well-being. Keep the tone gentle and supportive.\n\nHistory:\n${moodHistory}`,
  });
  
  return response.text;
};

/**
 * Fetches a motivational quote.
 * @returns A promise that resolves to a quote string.
 */
export const getMotivationalQuote = async (): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: 'Generate a short, uplifting motivational quote.',
    config: {
      systemInstruction: 'You are a source of positivity, providing concise and encouraging quotes.'
    }
  });
  
  // Clean up the response to remove potential quotation marks.
  return response.text.replace(/^"|"$/g, '').trim();
};

const languageMap: Record<Language, string> = {
  en: 'English',
  es: 'Spanish',
  hi: 'Hindi'
};

/**
 * Translates text to a target language.
 * @param text - The text to translate.
 * @param targetLanguage - The language to translate to.
 * @returns A promise that resolves to the translated text.
 */
export const translateText = async (text: string, targetLanguage: Language): Promise<string> => {
  if (!text.trim()) {
    return '';
  }

  const targetLangName = languageMap[targetLanguage];
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Translate the following text to ${targetLangName}. Only return the translated text, without any additional explanation or formatting:\n\n"${text}"`
  });

  return response.text.trim();
};

/**
 * Generates a streaming chat response from the model.
 * @param history - The conversation history.
 * @param newMessage - The new user message.
 * @param useSearch - Whether to enable Google Search grounding.
 * @returns An async iterable stream of response chunks.
 */
export const generateChatResponseStream = async (history: Content[], newMessage: string, useSearch: boolean) => {
  const contents: Content[] = [...history, { role: 'user', parts: [{ text: newMessage }] }];

  return ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      systemInstruction: 'You are a friendly and helpful AI companion for a mental health app called MindWell AI. Provide supportive, encouraging, and safe responses. If a user expresses serious distress or mentions self-harm, immediately provide a helpline number like the National Suicide Prevention Lifeline (988) and advise them to seek professional help.',
      tools: useSearch ? [{ googleSearch: {} }] : [],
    },
  });
};

/**
 * Converts text to speech.
 * @param text - The text to synthesize.
 * @returns A promise that resolves to a base64 encoded audio string.
 */
export const textToSpeech = async (text: string): Promise<string> => {
  if (!text.trim()) {
    return '';
  }
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio || '';
};

/**
 * Generates a summary from a mock call transcript.
 * @param transcript - The mock transcript of the call.
 * @returns A promise that resolves to a structured summary object.
 */
export const generateCallSummary = async (transcript: string): Promise<{ keyPoints: string[]; actionItems: string[]; nextSteps: string; }> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an AI assistant for a mental health app. Summarize the following therapy session transcript. Identify the key topics discussed, any action items or techniques suggested by the therapist, and recommended next steps for the user. Provide the output in a JSON format.\n\nTranscript:\n"${transcript}"`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    keyPoints: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "A list of the main topics discussed during the session."
                    },
                    actionItems: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "A list of actionable tasks or techniques for the user to practice."
                    },
                    nextSteps: {
                        type: Type.STRING,
                        description: "A brief summary of what to focus on before the next session."
                    }
                },
                required: ['keyPoints', 'actionItems', 'nextSteps']
            }
        }
    });

    try {
        return JSON.parse(response.text);
    } catch (e) {
        console.error("Failed to parse summary response:", e);
        return {
            keyPoints: ["Could not generate summary."],
            actionItems: [],
            nextSteps: "Please try again later."
        };
    }
};

/**
 * Generates a streaming chat response from a "doctor" model.
 * @param history - The conversation history.
 * @param newMessage - The new user message.
 * @param doctorName - The name of the doctor for the persona.
 * @param specialty - The specialty of the doctor.
 * @returns An async iterable stream of response chunks.
 */
export const generateDoctorChatResponseStream = async (history: Content[], newMessage: string, doctorName: string, specialty: string) => {
    const contents: Content[] = [...history, { role: 'user', parts: [{ text: newMessage }] }];

    return ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents,
        config: {
            systemInstruction: `You are ${doctorName}, a professional ${specialty}. You are conducting a text-based consultation on the MindWell AI app. Be empathetic, professional, and supportive. Keep your responses concise and focused on the user's well-being. Do not break character.`,
        },
    });
};

// FIX: Add missing getAIVideoRecommendations function.
export const getAIVideoRecommendations = async (moodHistory: MoodLog[], allVideos: Video[]): Promise<string[]> => {
    const recentMoods = moodHistory.slice(-10).map(log => `Mood: ${log.mood}, Notes: ${log.notes || 'N/A'}`).join('\n');
    const videoList = allVideos.map(v => v.title).join(', ');

    if (moodHistory.length === 0 || allVideos.length === 0) {
        return [];
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on the user's recent mood history:\n${recentMoods}\n\nRecommend up to 3 videos from the following list that would be most helpful. Only return a JSON array of the video titles.\n\nAvailable Videos: [${videoList}]`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        }
    });
    try {
        return JSON.parse(response.text);
    } catch (e) {
        console.error("Failed to parse video recommendations", e);
        return [];
    }
};


// FIX: Add missing getAIAnalyticsReport function.
export const getAIAnalyticsReport = async (moodHistory: MoodLog[]): Promise<AIAnalyticsReport> => {
    if (moodHistory.length < 3) {
        return {
            overallSentiment: 'Not enough data',
            moodTrends: ['Log your mood for a few more days to see trends.'],
            potentialTriggers: [],
            suggestions: []
        };
    }
    const history = moodHistory.map(log => `On ${log.timestamp.toDateString()}, mood was ${log.mood} (1-5 scale) with notes: "${log.notes || 'None'}"`).join('\n');
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze the following mood history and generate a comprehensive report. The report should include overall sentiment, mood trends (e.g., "mood dips on weekends"), potential triggers based on notes, and actionable suggestions for improvement. \n\nHistory:\n${history}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    overallSentiment: { type: Type.STRING, description: "A brief, one-sentence summary of the user's overall mood." },
                    moodTrends: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of observed patterns or trends in mood over time." },
                    potentialTriggers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of potential triggers for the user to be aware of, inferred from the journal notes." },
                    suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 2-3 actionable suggestions for the user to improve their well-being." },
                },
                required: ['overallSentiment', 'moodTrends', 'potentialTriggers', 'suggestions']
            }
        }
    });
    try {
        return JSON.parse(response.text);
    } catch (e) {
        console.error("Failed to parse analytics report", e);
        return {
            overallSentiment: 'Analysis Error',
            moodTrends: ['Could not generate a report at this time.'],
            potentialTriggers: [],
            suggestions: []
        };
    }
};

/**
 * Generates a personalized daily plan for the user.
 * @param userName - The user's name.
 * @param goals - A list of the user's goals.
 * @returns A promise that resolves to an array of DailyPlanItem objects.
 */
export const getDailyPlan = async (userName: string, goals: string[]): Promise<Omit<DailyPlanItem, 'completed'>[]> => {
    const availableActivities: Page[] = ['Journal', 'Meditation', 'Mood Tracker', 'Games'];
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Create a personalized daily mental wellness plan for a user named ${userName}. Their current goals are: "${goals.join(', ')}".
        Suggest 3 activities from this list: [${availableActivities.join(', ')}].
        For each activity, provide a short, encouraging reason why it's beneficial for them today.
        Return the result as a JSON array.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        activity: {
                            type: Type.STRING,
                            description: `One of the allowed activities: ${availableActivities.join(', ')}`
                        },
                        reason: {
                            type: Type.STRING,
                            description: 'A short, encouraging reason for this activity.'
                        }
                    },
                    required: ['activity', 'reason']
                }
            }
        }
    });

    try {
        const result = JSON.parse(response.text);
        // Filter out any invalid activities the model might have returned
        return result.filter((item: any) => availableActivities.includes(item.activity));
    } catch (e) {
        console.error("Failed to parse daily plan response:", e);
        // Provide a default plan on error
        return [
            { activity: 'Mood Tracker', reason: 'Checking in with your feelings is a great first step.' },
            { activity: 'Meditation', reason: 'Find a moment of calm to center yourself.' },
            { activity: 'Journal', reason: 'Expressing your thoughts can bring clarity.' },
        ];
    }
};

/**
 * Analyzes user symptoms to suggest a doctor specialty.
 * @param symptoms - The user-reported symptoms.
 * @returns A promise that resolves to the suggested specialty string.
 */
export const getDoctorSuggestion = async (symptoms: string): Promise<string> => {
    if (!symptoms.trim()) {
        return '';
    }
    const availableSpecialties = ['Psychologist', 'Therapist', 'Psychiatrist'];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `A user is reporting the following symptoms: "${symptoms}". Based on these symptoms, which of the following specialists would be most appropriate for them to see: ${availableSpecialties.join(', ')}?`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    specialty: {
                        type: Type.STRING,
                        description: `The most appropriate specialty from the list: ${availableSpecialties.join(', ')}.`
                    }
                },
                required: ['specialty']
            }
        }
    });

    try {
        const result = JSON.parse(response.text);
        // Validate that the returned specialty is one of the allowed options
        if (availableSpecialties.includes(result.specialty)) {
            return result.specialty;
        }
        console.warn("Gemini returned an invalid specialty:", result.specialty);
        return ''; // Return empty if invalid
    } catch (e) {
        console.error("Failed to parse doctor suggestion response:", e);
        return '';
    }
};