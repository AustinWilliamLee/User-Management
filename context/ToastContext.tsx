'use client';
import { Toast } from 'primereact/toast';
import React, { createContext, useContext, useRef } from 'react';

// Define the allowed severity types for Toast notifications
export type ToastSeverity =
  | 'info'
  | 'success'
  | 'warn'
  | 'error'
  | 'secondary'
  | 'contrast';

export const ToastContext = createContext<{
  show: (message: string, severity?: ToastSeverity) => void;
}>({ show: () => {} });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const toast = useRef<Toast>(null);

  const show = (message: string, severity: ToastSeverity = 'info') => {
    if (toast.current) {
      toast.current.show({
        severity: severity,
        summary: 'Notification',
        detail: message,
        life: 3000,
      });
    }
  };

  return (
    <ToastContext.Provider value={{ show }}>
      <Toast ref={toast} />
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
