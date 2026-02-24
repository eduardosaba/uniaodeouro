"use client";
import React from 'react';

type Column = { key: string; label: string };

type TableProps = {
  columns: Column[];
  data: Array<Record<string, any>>;
  className?: string;
};

export default function Table({ columns, data, className = '' }: TableProps) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full text-sm text-left">
        <thead>
          <tr className="text-slate-400">
            {columns.map((col) => (
              <th key={col.key} className="px-3 py-2">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-t border-white/5">
              {columns.map((col) => (
                <td key={col.key} className="px-3 py-2">
                  {row[col.key] ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
