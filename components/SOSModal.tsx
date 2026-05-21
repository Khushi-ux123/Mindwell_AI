import React from 'react';
import { EMERGENCY_CONTACTS } from '../constants';
import { AlertTriangleIcon, PhoneIcon, XCircleIcon, MessageSquareIcon } from './Icons';

interface SOSModalProps {
    onClose: () => void;
}

// A dedicated component to render a single contact link.
// This isolates the logic and ensures only valid React elements are returned.
const ContactLink: React.FC<{ contact: { name: string; phone: string } }> = ({ contact }) => {
    const isText = contact.phone.toLowerCase().startsWith('text');
    const href = isText
        ? `sms:${contact.phone.match(/\d+/g)?.join('') || ''}`
        : `tel:${contact.phone.replace(/\D/g, '')}`;
    const icon = isText
        ? <MessageSquareIcon className="w-5 h-5" />
        : <PhoneIcon className="w-5 h-5" />;

    return (
        <li>
            <a
                href={href}
                className="w-full flex items-center justify-between p-4 bg-[--color-bg-input] hover:bg-[--color-bg-hover] rounded-lg transition-colors"
            >
                <span className="font-semibold">{contact.name}</span>
                <div className="flex items-center gap-2 text-[--color-primary]">
                    {icon}
                    <span>{contact.phone}</span>
                </div>
            </a>
        </li>
    );
};


const SOSModal: React.FC<SOSModalProps> = ({ onClose }) => {
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[999] animate-fade-in"
            aria-modal="true"
            role="dialog"
            aria-labelledby="sos-modal-title"
        >
            <div className="bg-[--color-bg-card] rounded-lg shadow-xl w-full max-w-md m-4">
                <header className="p-4 border-b border-[--color-border] flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <AlertTriangleIcon className="w-8 h-8 text-[--color-danger-main]" />
                        <h2 id="sos-modal-title" className="text-2xl font-bold text-[--color-text-main]">
                            Emergency Help
                        </h2>
                    </div>
                     <button onClick={onClose} className="p-1 hover:bg-[--color-bg-hover] rounded-full">
                        <XCircleIcon className="w-6 h-6 text-[--color-text-subtle]" />
                    </button>
                </header>
                <main className="p-6 space-y-4">
                    <p className="text-[--color-text-secondary]">
                        If you are in immediate danger, please call 911. For urgent support, you can reach out to the following resources:
                    </p>
                    <ul className="space-y-3">
                        {Array.isArray(EMERGENCY_CONTACTS) && EMERGENCY_CONTACTS.map(contact => (
                            <ContactLink key={contact.name} contact={contact} />
                        ))}
                    </ul>
                </main>
                 <footer className="p-4 bg-[--color-bg-input] text-center rounded-b-lg">
                    <button onClick={onClose} className="px-6 py-2 font-semibold text-[--color-text-secondary] hover:text-[--color-text-main]">
                        I'm Okay
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default SOSModal;