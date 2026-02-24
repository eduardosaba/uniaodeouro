"use client";
import React, { useEffect } from 'react';

type Props = {
  message: string;
  onClose: () => void;
  type?: 'success' | 'error' | 'info';
};

export default function Toast({ message, onClose, type = 'success' }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-rose-600' : 'bg-sky-600';

  return (
    <div className={`fixed top-6 right-6 z-50 ${bg} text-white px-4 py-2 rounded-md shadow-lg`}>
      <div className="flex items-center gap-3">
        <div className="text-sm">{message}</div>
        <button onClick={onClose} aria-label="Fechar" className="ml-3 opacity-80 hover:opacity-100">✕</button>
      </div>
    </div>
  );
}
