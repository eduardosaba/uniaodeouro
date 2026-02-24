"use client";
import React from 'react';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
};

export default function Modal({ open, onClose, title, children }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 max-w-lg w-full z-10 shadow-lg">
        {title && <h3 className="text-lg font-semibold mb-4 ui-heading">{title}</h3>}
        <div className="ui-text">{children}</div>
        <div className="mt-4 text-right">
          <button
            onClick={onClose}
            className="btn-primary"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
