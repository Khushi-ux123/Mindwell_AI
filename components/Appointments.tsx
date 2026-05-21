import React, { useState, useEffect, useRef } from 'react';
import { MOCK_APPOINTMENTS } from '../constants';
import { generateCallSummary, generateDoctorChatResponseStream, getDoctorSuggestion } from '../services/geminiService';
import type { Content } from '@google/ai/generativelanguage';
import type { Appointment } from '../types';
import { BellIcon, VideoIcon, XCircleIcon, MessageSquareIcon, BuildingIcon, MicIcon, VideoOffIcon, MicOffIcon, SendIcon, FileTextIcon, SparklesIcon } from './Icons';
import { useToast } from './ToastProvider';

const getReminderText = (reminder: 'none' | '1-hour' | '1-day' | undefined) => {
    switch (reminder) {
        case '1-hour': return '1 hour before';
        case '1-day': return '1 day before';
        default: return '';
    }
};

const AppointmentTypeIcon: React.FC<{ type: 'video' | 'chat' | 'in-person' }> = ({ type }) => {
    const icons = {
        video: <VideoIcon className="w-6 h-6 text-[--color-primary]" />,
        chat: <MessageSquareIcon className="w-6 h-6 text-[--color-primary]" />,
        'in-person': <BuildingIcon className="w-6 h-6 text-[--color-primary]" />,
    };
    return <div className="p-3 bg-[--color-primary-light-bg] rounded-full">{icons[type]}</div>;
};

const AppointmentCard: React.FC<{ appointment: Appointment, onAction: (appointment: Appointment) => void, onCancel: (appointment: Appointment) => void, currentTime: Date }> = ({ appointment, onAction, onCancel, currentTime }) => {
    const isUpcoming = appointment.status === 'upcoming';
    const cardClasses = isUpcoming ? 'bg-[--color-bg-card]' : 'bg-[--color-bg-input] opacity-70';
    
    const actionButtonText = {
        video: 'Join Call',
        chat: 'Start Chat',
        'in-person': 'View Details',
    };

    let isActionable = true;
    let disabledTooltip = '';

    if (isUpcoming && appointment.type === 'chat') {
        const now = currentTime.getTime();
        const appTime = new Date(appointment.date).getTime();
        const startTime = appTime - 5 * 60 * 1000; // 5 minutes before
        const endTime = appTime + 15 * 60 * 1000; // 15 minutes after start (20 min window)
        isActionable = now >= startTime && now <= endTime;
        if (!isActionable) {
             disabledTooltip = `Chat available from ${new Date(startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} to ${new Date(endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        }
    }

    return (
        <div className={`p-4 rounded-lg shadow-md flex flex-col sm:flex-row items-start sm:items-center gap-4 ${cardClasses}`}>
            <AppointmentTypeIcon type={appointment.type} />
            <div className="flex-grow">
                <p className="font-bold text-lg text-[--color-text-main]">{appointment.doctorName}</p>
                <p className="text-sm text-[--color-text-secondary]">{appointment.specialty}</p>
                <p className={`mt-1 text-sm font-medium ${isUpcoming ? 'text-[--color-primary]' : 'text-[--color-text-subtle]'}`}>
                    {new Date(appointment.date).toLocaleString()}
                </p>
                {isUpcoming && appointment.reminder && appointment.reminder !== 'none' && (
                    <div className="mt-2 flex items-center text-xs text-[--color-warning-text]">
                        <BellIcon className="w-4 h-4 mr-1.5" />
                        <span>Reminder set: {getReminderText(appointment.reminder)}</span>
                    </div>
                )}
                 {appointment.status === 'cancelled' && (
                    <p className="mt-2 text-sm font-bold text-[--color-danger-text]">Cancelled</p>
                )}
            </div>
            {isUpcoming && (
                 <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-2 mt-2 sm:mt-0">
                    <button onClick={() => onAction(appointment)} disabled={!isActionable} title={disabledTooltip} className="flex items-center justify-center px-4 py-2 bg-[--color-success-main] text-white text-sm font-semibold rounded-md hover:opacity-90 transition disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">
                        <span>{actionButtonText[appointment.type]}</span>
                    </button>
                    <button onClick={() => onCancel(appointment)} className="flex items-center justify-center p-2 text-[--color-danger-main] hover:bg-[--color-danger-bg] rounded-md transition" title="Cancel Appointment">
                         <XCircleIcon className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
};

const VideoCallView: React.FC<{ appointment: Appointment, onEndCall: () => void }> = ({ appointment, onEndCall }) => {
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const toast = useToast();

    useEffect(() => {
        const startStream = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing media devices.", err);
                toast.show("Could not access camera and microphone. Please check permissions.", { type: 'error' });
            }
        };

        startStream();

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [toast]);

    const toggleMic = () => {
        if (streamRef.current) {
            streamRef.current.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMicMuted(prev => !prev);
        }
    };
    
    const toggleCamera = () => {
        if (streamRef.current) {
            const videoTrack = streamRef.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsCameraOff(!videoTrack.enabled);
            }
        }
    };


    return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
        <div className="w-full max-w-4xl bg-gray-800 rounded-lg shadow-xl p-6 text-white space-y-4">
            <h2 className="text-2xl font-bold">Video Consultation with {appointment.doctorName}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="aspect-video bg-black rounded-md flex items-center justify-center text-gray-400">
                    <p>Doctor's Camera Feed</p>
                </div>
                <div className="relative aspect-video bg-black rounded-md flex items-center justify-center overflow-hidden">
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity ${isCameraOff ? 'opacity-0' : 'opacity-100'}`}></video>
                    {isCameraOff && <VideoOffIcon className="w-12 h-12 text-gray-500 absolute" />}
                     <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/50 p-1 rounded-md">
                        {isMicMuted ? <MicOffIcon className="w-5 h-5 text-red-500"/> : <MicIcon className="w-5 h-5"/>}
                        <span className="text-sm">You</span>
                    </div>
                </div>
            </div>
            <div className="flex justify-center space-x-4 mt-6">
                <button onClick={toggleMic} className={`p-3 rounded-full ${isMicMuted ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'}`} title={isMicMuted ? 'Unmute' : 'Mute'}>
                   {isMicMuted ? <MicOffIcon className="w-6 h-6"/> : <MicIcon className="w-6 h-6"/>}
                </button>
                <button onClick={toggleCamera} className={`p-3 rounded-full ${isCameraOff ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'}`} title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}>
                    {isCameraOff ? <VideoOffIcon className="w-6 h-6"/> : <VideoIcon className="w-6 h-6"/>}
                </button>
                <button onClick={onEndCall} className="px-6 py-3 bg-red-600 rounded-full hover:bg-red-500 font-semibold">End Call</button>
            </div>
        </div>
    </div>
    )
};

type ChatLog = { id: number; role: 'user' | 'model'; text: string; };

const ChatView: React.FC<{ appointment: Appointment, onClose: () => void }> = ({ appointment, onClose }) => {
    const [messages, setMessages] = useState<ChatLog[]>([
        { id: 0, role: 'model', text: `Hello! This is ${appointment.doctorName}. How can I help you today?`},
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatBodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const newUserMessage: ChatLog = { id: messages.length, role: 'user', text: input };
        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setIsLoading(true);

        const history: Content[] = [...messages, newUserMessage].map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }],
        }));

        let fullResponseText = '';
        try {
            const stream = await generateDoctorChatResponseStream(history, input, appointment.doctorName, appointment.specialty);
            
            const modelMessageId = messages.length + 1;
            setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);

            for await (const chunk of stream) {
                fullResponseText += chunk.text;
                setMessages(prev => prev.map(msg => msg.id === modelMessageId ? { ...msg, text: fullResponseText } : msg));
            }

        } catch (error) {
             console.error("Doctor chat API call failed:", error);
             const errorId = messages.length + 2;
             setMessages(prev => [...prev.slice(0,-1), { id: errorId, role: 'model', text: "I seem to be having a connection issue. Please give me a moment." }]);
        } finally {
            setIsLoading(false);
        }
    };


    return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-lg h-[70vh] flex flex-col bg-[--color-bg-card] rounded-lg shadow-xl">
            <header className="p-4 border-b border-[--color-border] flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-bold text-[--color-text-main]">Chat with {appointment.doctorName}</h2>
                    <p className="text-xs text-[--color-text-subtle]">{appointment.specialty}</p>
                </div>
                <button onClick={onClose} className="p-1 hover:bg-[--color-bg-hover] rounded-full">
                    <XCircleIcon className="w-6 h-6 text-[--color-text-subtle]" />
                </button>
            </header>
            <main ref={chatBodyRef} className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                         <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold ${msg.role === 'model' ? 'bg-gray-300 dark:bg-gray-600' : 'bg-blue-500 text-white'}`}>
                           {msg.role === 'model' ? 'Dr' : 'U'}
                        </div>
                        <div className={`p-3 rounded-lg ${msg.role === 'model' ? 'bg-[--color-bg-input]' : 'bg-[--color-primary-light-bg] text-[--color-primary-text-on-bg]'}`}>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex items-start gap-2">
                         <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold bg-gray-300 dark:bg-gray-600">Dr</div>
                        <div className="p-3 rounded-lg bg-[--color-bg-input] flex items-center">
                           <div className="animate-pulse flex space-x-1.5">
                                <div className="rounded-full bg-gray-400 dark:bg-gray-500 h-2 w-2"></div>
                                <div className="rounded-full bg-gray-400 dark:bg-gray-500 h-2 w-2"></div>
                                <div className="rounded-full bg-gray-400 dark:bg-gray-500 h-2 w-2"></div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
            <footer className="p-4 border-t border-[--color-border]">
                <div className="flex items-center gap-2">
                    <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Type your message..." className="flex-1 p-2 border border-[--color-border] rounded-lg bg-[--color-bg-input]" disabled={isLoading} />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-3 bg-[--color-primary] text-[--color-text-on-primary] rounded-full hover:bg-[--color-primary-hover] disabled:opacity-50">
                        <SendIcon className="w-5 h-5"/>
                    </button>
                </div>
            </footer>
        </div>
    </div>
    );
};

const CallSummaryView: React.FC<{ summary: { keyPoints: string[], actionItems: string[], nextSteps: string }, onClose: () => void }> = ({ summary, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-2xl bg-[--color-bg-card] rounded-lg shadow-xl">
            <header className="p-4 border-b border-[--color-border] flex justify-between items-center">
                <div className="flex items-center gap-2">
                     <FileTextIcon className="w-6 h-6 text-[--color-primary]"/>
                    <h2 className="text-xl font-bold text-[--color-text-main]">AI Consultation Summary</h2>
                </div>
                <button onClick={onClose} className="p-1 hover:bg-[--color-bg-hover] rounded-full">
                    <XCircleIcon className="w-6 h-6 text-[--color-text-subtle]" />
                </button>
            </header>
            <main className="p-6 max-h-[70vh] overflow-y-auto">
                {summary.keyPoints.length === 1 && summary.keyPoints[0].includes("Could not generate") ? (
                    <p className="text-[--color-danger-text]">{summary.keyPoints[0]}</p>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold mb-2">Key Points Discussed</h3>
                            <ul className="list-disc list-inside space-y-1 text-[--color-text-secondary]">
                                {summary.keyPoints.map((point, i) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold mb-2">Your Action Items</h3>
                            <ul className="list-disc list-inside space-y-1 text-[--color-text-secondary]">
                                {summary.actionItems.map((item, i) => <li key={i}>{item}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold mb-2">Next Steps</h3>
                            <p className="text-[--color-text-secondary]">{summary.nextSteps}</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    </div>
);

const CancelAppointmentModal: React.FC<{
    appointment: Appointment;
    onClose: () => void;
    onConfirm: (id: number, reason: string) => void;
    onReschedule: (appointment: Appointment) => void;
}> = ({ appointment, onClose, onConfirm, onReschedule }) => {
    const [reason, setReason] = useState('');

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-[--color-bg-card] rounded-lg shadow-xl p-6 space-y-4">
                <h2 className="text-xl font-bold text-[--color-text-main]">Cancel Appointment?</h2>
                <p className="text-[--color-text-secondary]">
                    Are you sure you want to cancel your {appointment.type} appointment with <span className="font-semibold">{appointment.doctorName}</span> on {new Date(appointment.date).toLocaleDateString()}?
                </p>
                <div>
                    <label htmlFor="cancel-reason" className="block text-sm font-medium text-[--color-text-secondary]">Reason (optional)</label>
                    <textarea
                        id="cancel-reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={2}
                        className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]"
                        placeholder="e.g., conflicting schedule"
                    />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2">
                    <button onClick={onClose} className="px-4 py-2 border border-[--color-border] rounded-md hover:bg-[--color-bg-hover]">
                        Keep Appointment
                    </button>
                    <button onClick={() => onReschedule(appointment)} className="px-4 py-2 bg-[--color-info-main] text-white rounded-md hover:opacity-90">
                        Reschedule Instead
                    </button>
                    <button onClick={() => onConfirm(appointment.id, reason)} className="px-4 py-2 bg-[--color-danger-main] text-white rounded-md hover:opacity-90">
                        Yes, Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};


const Appointments: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
    const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
    const [showVideoCall, setShowVideoCall] = useState<boolean>(false);
    const [showChatView, setShowChatView] = useState<boolean>(false);
    const [showSummary, setShowSummary] = useState(false);
    const [callSummary, setCallSummary] = useState<{ keyPoints: string[], actionItems: string[], nextSteps: string } | null>(null);
    const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
    const toast = useToast();
    
    // State for cancellation modal
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);

    // State to periodically update the UI for time-sensitive actions
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        // Update the current time every 30 seconds to re-evaluate button states
        const timer = setInterval(() => setCurrentTime(new Date()), 30000);
        return () => clearInterval(timer);
    }, []);

    // Form state
    const [doctor, setDoctor] = useState('Dr. Anya Sharma (Psychologist)');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState<Appointment['type']>('video');
    const [reminder, setReminder] = useState<'none' | '1-hour' | '1-day'>('none');
    
    // AI Triage State
    const [symptoms, setSymptoms] = useState('');
    const [aiSuggestion, setAiSuggestion] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleBookAppointment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !time) {
            toast.show('Please select a date and time.', { type: 'warning' });
            return;
        }

        const [doctorName, specialty] = doctor.split(' (');
        const newAppointment: Appointment = {
            id: appointments.length + 1,
            doctorName: doctorName.trim(),
            specialty: specialty.replace(')', '').trim(),
            date: new Date(`${date}T${time}`).toISOString(),
            status: 'upcoming',
            type,
            reminder,
        };

        setAppointments(prev => [newAppointment, ...prev].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        
        const reminderText = reminder !== 'none' ? ` A reminder is set for ${getReminderText(reminder)}.` : '';
        const confirmationMessage = `Appointment booked with ${newAppointment.doctorName} for ${new Date(newAppointment.date).toLocaleDateString()}.${reminderText}`;
        toast.show(confirmationMessage, { type: 'success' });
        
        // Reset form
        setDate('');
        setTime('');
        setReminder('none');
        setType('video');
        setSymptoms('');
        setAiSuggestion('');
    };
    
    const handleOpenCancelModal = (appointment: Appointment) => {
        setAppointmentToCancel(appointment);
        setShowCancelModal(true);
    };
    
    const handleConfirmCancellation = (id: number, reason: string) => {
        const appointmentToCancel = appointments.find(app => app.id === id);
        if (!appointmentToCancel) return;
        
        // In a real app, you would send the reason to a server here.
        console.log(`Cancelling appointment ${id} with reason: ${reason}`);

        setAppointments(prev => prev.map(app => 
            app.id === id ? { ...app, status: 'cancelled' } : app
        ));
        
        toast.show(`Appointment with ${appointmentToCancel.doctorName} has been cancelled.`, { type: 'info' });
        
        setShowCancelModal(false);
        setAppointmentToCancel(null);
    };

    const handleReschedule = (appointment: Appointment) => {
        const appDate = new Date(appointment.date);
        setDate(appDate.toISOString().split('T')[0]);
        setTime(appDate.toTimeString().substring(0, 5));
        setDoctor(`${appointment.doctorName} (${appointment.specialty})`);
        setType(appointment.type);
        setReminder(appointment.reminder || 'none');
        
        setShowCancelModal(false);
        setAppointmentToCancel(null);
        
        document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleEndCall = async () => {
        setShowVideoCall(false);
        setActiveAppointment(null);
        setIsGeneratingSummary(true);

        const mockTranscript = `Patient: I've been feeling really anxious lately, especially at work.
        Doctor: I understand. Can you tell me more about what triggers these feelings?
        Patient: It's mostly before big presentations. My heart races and I feel like I can't breathe.
        Doctor: That sounds like classic performance anxiety. A technique called 'box breathing' can be very helpful. You inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4. Let's try it.
        Patient: Okay... (tries it) ... I do feel a bit calmer.
        Doctor: Good. I want you to practice that twice a day, and also right before your next presentation. We should also explore the underlying thoughts causing this fear in our next session.`;
        
        const summary = await generateCallSummary(mockTranscript);
        setCallSummary(summary);
        setIsGeneratingSummary(false);
        setShowSummary(true);
    };

    const handleCardAction = (appointment: Appointment) => {
        setActiveAppointment(appointment);
        switch (appointment.type) {
            case 'video':
                setShowVideoCall(true);
                break;
            case 'chat':
                setShowChatView(true);
                break;
            case 'in-person':
                toast.show('Appointment Details: MindWell Clinic, 123 Health St. Please arrive 15 minutes early.', { type: 'info' });
                break;
        }
    };

    const handleAnalyzeSymptoms = async () => {
        setIsAnalyzing(true);
        setAiSuggestion('');
        try {
            const specialty = await getDoctorSuggestion(symptoms);
            if (specialty) {
                setAiSuggestion(specialty);
                toast.show(`AI recommends a ${specialty}.`, { type: 'info' });
                
                const doctorOptions = [
                    'Dr. Anya Sharma (Psychologist)',
                    'Dr. Ben Carter (Therapist)',
                    'Dr. Chloe Davis (Psychiatrist)',
                ];
                const recommendedDoctor = doctorOptions.find(opt => opt.toLowerCase().includes(specialty.toLowerCase()));
                if (recommendedDoctor) {
                    setDoctor(recommendedDoctor);
                }
            } else {
                toast.show('Could not determine a specialty. Please choose a doctor manually.', { type: 'warning' });
            }
        } catch (error) {
            console.error("AI Triage failed:", error);
            toast.show('An error occurred during analysis.', { type: 'error' });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const upcomingAppointments = appointments.filter(a => a.status === 'upcoming').sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const pastAppointments = appointments.filter(a => ['completed', 'cancelled'].includes(a.status)).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());


    return (
        <div className="space-y-8">
            {showVideoCall && activeAppointment && <VideoCallView appointment={activeAppointment} onEndCall={handleEndCall} />}
            {showChatView && activeAppointment && <ChatView appointment={activeAppointment} onClose={() => { setShowChatView(false); setActiveAppointment(null); }} />}
            {showSummary && callSummary && <CallSummaryView summary={callSummary} onClose={() => {setShowSummary(false); setCallSummary(null);}} />}
            {isGeneratingSummary && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-[--color-bg-card] p-6 rounded-lg flex items-center gap-4">
                        <SparklesIcon className="w-6 h-6 text-[--color-primary] animate-spin"/>
                        <span className="font-semibold">Generating AI Summary...</span>
                    </div>
                </div>
            )}
            {showCancelModal && appointmentToCancel && (
                <CancelAppointmentModal 
                    appointment={appointmentToCancel} 
                    onClose={() => { setShowCancelModal(false); setAppointmentToCancel(null); }}
                    onConfirm={handleConfirmCancellation}
                    onReschedule={handleReschedule}
                />
            )}
            
            <h1 className="text-3xl font-bold text-[--color-text-main]">Doctor Appointments</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-2xl font-semibold mb-4">Upcoming</h2>
                        {upcomingAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingAppointments.map(app => <AppointmentCard key={app.id} appointment={app} onAction={handleCardAction} onCancel={handleOpenCancelModal} currentTime={currentTime} />)}
                            </div>
                        ) : <p className="text-[--color-text-subtle]">No upcoming appointments scheduled.</p>}
                    </div>
                     <div>
                        <h2 className="text-2xl font-semibold mb-4">Past & Cancelled</h2>
                         {pastAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {pastAppointments.map(app => <AppointmentCard key={app.id} appointment={app} onAction={() => {}} onCancel={() => {}} currentTime={currentTime} />)}
                            </div>
                        ) : <p className="text-[--color-text-subtle]">No past or cancelled appointments.</p>}
                    </div>
                </div>

                <div className="bg-[--color-bg-card] p-6 rounded-lg shadow-md h-fit">
                    <h2 className="text-xl font-semibold mb-4">Book a New Appointment</h2>
                    <form className="space-y-4" onSubmit={handleBookAppointment}>
                        <div>
                            <label className="block text-sm font-medium">Symptoms (Optional)</label>
                            <textarea 
                                value={symptoms}
                                onChange={e => setSymptoms(e.target.value)}
                                placeholder="Describe how you're feeling to get an AI recommendation..."
                                className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]"
                                rows={3}
                            />
                            <button 
                                type="button"
                                onClick={handleAnalyzeSymptoms}
                                disabled={isAnalyzing || !symptoms.trim()}
                                className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 bg-[--color-info-main] text-white font-semibold rounded-md hover:opacity-90 disabled:opacity-50 transition"
                            >
                                <SparklesIcon className="w-5 h-5" />
                                {isAnalyzing ? 'Analyzing...' : 'Get AI Recommendation'}
                            </button>
                            {aiSuggestion && <p className="text-sm text-[--color-info-text] mt-2">Suggested Specialist: <span className="font-bold">{aiSuggestion}</span></p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium">Doctor</label>
                            <select value={doctor} onChange={e => setDoctor(e.target.value)} className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]">
                                <option>Dr. Anya Sharma (Psychologist)</option>
                                <option>Dr. Ben Carter (Therapist)</option>
                                <option>Dr. Chloe Davis (Psychiatrist)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Meeting Type</label>
                            <div className="flex gap-2 mt-1">
                                {(['video', 'chat', 'in-person'] as const).map(t => (
                                    <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 p-2 text-sm rounded-md border transition-colors ${type === t ? 'bg-[--color-primary] text-[--color-text-on-primary] border-[--color-primary]' : 'bg-transparent border-[--color-border] hover:bg-[--color-bg-hover]'}`}>
                                        <span className="capitalize">{t}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium">Date</label>
                                <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]" min={new Date().toISOString().split("T")[0]} />
                            </div>
                             <div>
                                <label className="block text-sm font-medium">Time</label>
                                <input type="time" value={time} onChange={e => setTime(e.target.value)} required className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Reminder</label>
                            <select value={reminder} onChange={e => setReminder(e.target.value as 'none' | '1-hour' | '1-day')} className="w-full mt-1 p-2 border border-[--color-border] rounded-md bg-[--color-bg-input]">
                                <option value="none">No reminder</option>
                                <option value="1-hour">1 hour before</option>
                                <option value="1-day">1 day before</option>
                            </select>
                        </div>

                        <button type="submit" className="w-full mt-4 px-6 py-2 bg-[--color-primary] text-[--color-text-on-primary] rounded-md hover:bg-[--color-primary-hover] transition">
                            Request Appointment
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Appointments;