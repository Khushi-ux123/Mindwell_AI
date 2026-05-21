import React, { createContext, useState, useContext, useCallback, ReactNode, useEffect } from 'react';
import { XCircleIcon, CheckCircleIcon, AlertTriangleIcon, InfoIcon } from './Icons';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextProps {
  show: (message: string, options?: { type?: ToastType }) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const Toast: React.FC<{ toast: ToastMessage; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, onDismiss]);
  
  const icons = {
    success: <CheckCircleIcon className="w-6 h-6 text-[--color-success-main]" />,
    error: <XCircleIcon className="w-6 h-6 text-[--color-danger-main]" />,
    warning: <AlertTriangleIcon className="w-6 h-6 text-[--color-warning-text]" />,
    info: <InfoIcon className="w-6 h-6 text-[--color-info-main]" />,
  };
  
  const baseClasses = 'relative w-full max-w-sm p-4 rounded-lg shadow-lg flex items-start space-x-3 overflow-hidden animate-fade-in';
  const typeClasses = {
      success: 'bg-[--color-success-bg] border-l-4 border-[--color-success-main]',
      error: 'bg-[--color-danger-bg] border-l-4 border-[--color-danger-main]',
      warning: 'bg-[--color-warning-bg] border-l-4 border-[--color-warning-text]',
      info: 'bg-[--color-info-bg] border-l-4 border-[--color-info-main]',
  };
  const textClasses = {
      success: 'text-[--color-success-text]',
      error: 'text-[--color-danger-text]',
      warning: 'text-[--color-warning-text]',
      info: 'text-[--color-info-text]',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[toast.type]}`}>
      <div className="flex-shrink-0">{icons[toast.type]}</div>
      <div className="flex-1 pr-4">
        <p className={`text-sm font-medium ${textClasses[toast.type]}`}>{toast.message}</p>
      </div>
       <button onClick={() => onDismiss(toast.id)} className="absolute top-1 right-1 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10">
            <XCircleIcon className="w-4 h-4 opacity-70" />
       </button>
    </div>
  );
};


export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const show = useCallback((message: string, options: { type?: ToastType } = {}) => {
    const { type = 'info' } = options;
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);
  
  const remove = (id: number) => {
    setToasts(toasts => toasts.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] w-full max-w-sm space-y-2">
        {toasts.map(toast => (
          <Toast key={toast.id} toast={toast} onDismiss={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
