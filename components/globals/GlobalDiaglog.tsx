'use client';
import React from 'react';
import { Dialog } from 'primereact/dialog';

type GlobalDialogProps = {
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  isSubmitting?: boolean;
  style?: React.CSSProperties;
};

const GlobalDialog: React.FC<GlobalDialogProps> = ({
  visible,
  title = 'Dialog',
  onClose,
  children,
  style,
}) => {
  return (
    <Dialog
      header={title}
      visible={visible}
      onHide={onClose}
      style={style || { width: '40vw' }}
      breakpoints={{ '960px': '75vw', '641px': '100vw' }}
      modal
    >
      {children}
    </Dialog>
  );
};

export default GlobalDialog;
