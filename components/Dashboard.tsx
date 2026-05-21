import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getMotivationalQuote, getDailyPlan } from '../services/geminiService';
import { MOCK_MOOD_DATA, MOCK_APPOINTMENTS, MOCK_BADGES } from '../constants';
import { CalendarDaysIcon, SparklesIcon, CheckCircleIcon, ClipboardCheckIcon } from './Icons';
import type { Badge, Theme, Page, DailyPlanItem, UserProfile } from '../types';
import { useToast } from './ToastProvider';


interface DashboardProps {
  t: (key: string) => string;
  activeTheme: Theme;
  userProfile: UserProfile;
  setActivePage: (page: Page) => void;
  addMindCoins: (amount: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ t, activeTheme, userProfile, setActivePage, addMindCoins }) => {
  const [quote, setQuote] = useState<string>('');
  const [loadingQuote, setLoadingQuote] = useState<boolean>(true);
  const [chartColor, setChartColor] = useState('#4f46e5');
  const [dailyPlan, setDailyPlan] = useState<DailyPlanItem[]>([]);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const toast = useToast();
  const badges: Badge[] = MOCK_BADGES;

  const fetchQuote = async () => {
    setLoadingQuote(true);
    try {
      const newQuote = await getMotivationalQuote();
      setQuote(newQuote);
    } catch (error) {
      console.error("Failed to fetch quote:", error);
      setQuote("The best way to predict the future is to create it.");
    } finally {
      setLoadingQuote(false);
    }
  };
  
  const fetchDailyPlan = useCallback(async () => {
      setLoadingPlan(true);
      const today = new Date().toISOString().split('T')[0];
      const storedPlanState = localStorage.getItem('mindwell_dailyPlan');
      
      if (storedPlanState) {
          try {
              const { date, plan } = JSON.parse(storedPlanState);
              if (date === today) {
                  setDailyPlan(plan);
                  setLoadingPlan(false);
                  return;
              }
          } catch (e) {
             console.error("Failed to parse stored daily plan", e);
          }
      }

      try {
          const planItems = await getDailyPlan(userProfile.name, userProfile.goals);
          const planWithStatus = planItems.map(item => ({ ...item, completed: false }));
          setDailyPlan(planWithStatus);
          localStorage.setItem('mindwell_dailyPlan', JSON.stringify({ date: today, plan: planWithStatus }));
      } catch (error) {
          console.error("Failed to fetch daily plan:", error);
      } finally {
          setLoadingPlan(false);
      }
  }, [userProfile.name, userProfile.goals]);

  useEffect(() => {
    fetchQuote();
    fetchDailyPlan();
  }, [fetchDailyPlan]);

  // Update chart color when theme changes
  useEffect(() => {
    setTimeout(() => {
        const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
        if (color) {
            setChartColor(color);
        }
    }, 100);
  }, [activeTheme]);

  const handleTogglePlanItem = (index: number) => {
      setDailyPlan(currentPlan => {
          const newPlan = [...currentPlan];
          newPlan[index].completed = !newPlan[index].completed;
          
          const today = new Date().toISOString().split('T')[0];
          localStorage.setItem('mindwell_dailyPlan', JSON.stringify({ date: today, plan: newPlan }));

          return newPlan;
      });
  };

  const handleCompletePlan = () => {
      addMindCoins(25);
      toast.show("Plan complete! You earned 25 bonus MindCoins!", { type: 'success' });
      // This is a simple way to "disable" the button. A better approach might be another state.
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`mindwell_plan_completed_${today}`, 'true');
      // Force a re-render to check the completed status
      setDailyPlan([...dailyPlan]); 
  };
  
  const isPlanComplete = dailyPlan.every(item => item.completed);
  const wasPlanCompletedToday = localStorage.getItem(`mindwell_plan_completed_${new Date().toISOString().split('T')[0]}`) === 'true';

  const upcomingAppointment = MOCK_APPOINTMENTS.find(a => a.status === 'upcoming');

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-[--color-text-main]">Welcome back, {userProfile.name}!</h1>
        <p className="text-[--color-text-subtle] mt-1">{t('journal_prompt')}</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">

          {/* Today's Plan */}
          <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <ClipboardCheckIcon className="w-6 h-6 mr-3 text-[--color-primary]" />
              Today's Plan
            </h2>
            {loadingPlan ? (
              <div className="space-y-2">
                  <div className="animate-pulse h-8 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                  <div className="animate-pulse h-8 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                  <div className="animate-pulse h-8 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {dailyPlan.map((item, index) => (
                    <div key={index} className="flex items-center">
                        <input
                            type="checkbox"
                            id={`plan-item-${index}`}
                            checked={item.completed}
                            onChange={() => handleTogglePlanItem(index)}
                            className="h-5 w-5 rounded border-gray-300 text-[--color-primary] focus:ring-[--color-primary] cursor-pointer"
                        />
                        <label htmlFor={`plan-item-${index}`} className="ml-3 cursor-pointer">
                            <span className={`font-medium ${item.completed ? 'line-through text-[--color-text-subtle]' : ''}`}>{item.activity}</span>
                            <p className={`text-sm ${item.completed ? 'text-gray-400 dark:text-gray-600' : 'text-[--color-text-secondary]'}`}>{item.reason}</p>
                        </label>
                        <button onClick={() => setActivePage(item.activity)} className={`ml-auto text-sm font-semibold text-[--color-primary] hover:underline ${item.completed ? 'invisible' : ''}`}>
                          Go
                        </button>
                    </div>
                ))}
                {isPlanComplete && (
                  <button onClick={handleCompletePlan} disabled={wasPlanCompletedToday} className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-[--color-success-main] text-white font-semibold rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition">
                    <CheckCircleIcon className="w-5 h-5" />
                    {wasPlanCompletedToday ? 'Bonus Collected!' : 'Complete Plan & Earn 25 🪙'}
                  </button>
                )}
              </div>
            )}
          </div>
          
          {/* Motivational Quote */}
          <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{t('motivational_quote')}</h2>
            <div className="bg-[--color-primary-light-bg] p-4 rounded-lg min-h-[100px] flex items-center justify-center">
              {loadingQuote && !quote ? (
                <div className="animate-pulse h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
              ) : (
                <p className={`text-center text-[--color-primary-text-on-bg] italic transition-opacity duration-300 ${loadingQuote ? 'opacity-50' : 'opacity-100'}`}>
                    "{quote}"
                </p>
              )}
            </div>
            <button onClick={fetchQuote} disabled={loadingQuote} className="mt-4 w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] disabled:opacity-50 transition">
              <SparklesIcon className="w-5 h-5 mr-2"/>
              {t('get_quote')}
            </button>
          </div>
          
          {/* Mood Summary */}
          <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{t('mood_summary')}</h2>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={MOCK_MOOD_DATA} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} />
                  <XAxis dataKey="date" tickFormatter={(tick) => new Date(tick).getDate().toString()} stroke="var(--color-text-subtle)" />
                  <YAxis domain={[1, 5]} ticks={[1,2,3,4,5]} stroke="var(--color-text-subtle)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }} />
                  <Line type="monotone" dataKey="rating" stroke={chartColor} strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Side Column */}
        <div className="space-y-8">
          {/* Upcoming Appointment */}
          <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{t('upcoming_appointment')}</h2>
            {upcomingAppointment ? (
              <div className="flex items-start space-x-4">
                <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full">
                  <CalendarDaysIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-semibold">{upcomingAppointment.doctorName}</p>
                  <p className="text-sm text-[--color-text-subtle]">{upcomingAppointment.specialty}</p>
                  <p className="text-sm mt-1">{new Date(upcomingAppointment.date).toLocaleString()}</p>
                </div>
              </div>
            ) : <p className="text-[--color-text-subtle]">No upcoming appointments.</p>}
          </div>

          {/* Gamification */}
          <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-2">{t('your_streaks')}</h2>
            <div className="flex items-center space-x-4 bg-[--color-warning-bg] p-4 rounded-lg">
                <span className="text-4xl">🔥</span>
                <div>
                    <p className="text-2xl font-bold text-[--color-warning-text]">7 Days</p>
                    <p className="text-sm text-[--color-warning-text]">Journaling Streak</p>
                </div>
            </div>

            <h2 className="text-xl font-semibold mt-6 mb-4">{t('your_badges')}</h2>
            <div className="grid grid-cols-3 gap-4">
              {badges.map(badge => {
                // Ensure the icon is a valid component and assign it to a capitalized variable.
                const BadgeIcon = badge.icon;
                if (!BadgeIcon) return null;

                return (
                  <div key={badge.id} className={`flex flex-col items-center p-2 rounded-lg ${badge.unlocked ? 'bg-[--color-success-bg]' : 'bg-[--color-bg-input] opacity-60'}`}>
                    <div className={`p-2 rounded-full ${badge.unlocked ? 'bg-green-200 dark:bg-green-800' : 'bg-gray-200 dark:bg-gray-600'}`}>
                      <BadgeIcon className={`w-6 h-6 ${badge.unlocked ? 'text-[--color-success-text]' : 'text-[--color-text-subtle]'}`} />
                    </div>
                    <p className="text-xs text-center mt-2 font-medium">{badge.name}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;