"use client";
import React from 'react';

type CardProps = {
  title: string;
  value: React.ReactNode;
  className?: string;
};

export default function Card({ title, value, className = '' }: CardProps) {
  return (
    <div className={`bg-white/3 border border-white/5 rounded-lg p-4 ${className}`}>
      <h3 className="text-sm text-slate-300">{title}</h3>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}
