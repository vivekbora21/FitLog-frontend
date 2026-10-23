'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastMessage {
  id: number;
  text: string;
}

interface ToastContextType {
  showToast: (text: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

let toastCounter = 0;

export const GymOwnerToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string) => {
    toastCounter += 1;
    const id = toastCounter;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 2000,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: '#0F172A',
              color: '#FFFFFF',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 12px 32px -4px rgba(15, 23, 42, 0.35)',
              fontSize: '0.875rem',
              fontWeight: 500,
              minWidth: 240,
            }}
          >
            <CheckCircle2 size={18} color="#34D399" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useGymOwnerToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useGymOwnerToast must be used within a GymOwnerToastProvider');
  }
  return ctx;
};
