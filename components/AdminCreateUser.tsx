"use client";

import React, { useState } from 'react';
import Modal from './ui/Modal';

const DEFAULT_CARGOS = ['admin', 'presidente', 'financeiro', 'diretoria', 'lancador'];

export default function AdminCreateUser() {
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [cargo, setCargo] = useState('lancador');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdPin, setCreatedPin] = useState<string | null>(null);
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCreatedPin(null);
    setCreatedUserId(null);
    if (!nome) {
      setError('Nome é obrigatório');
      return;
    }
    if (!pin) {
      setError('PIN é obrigatório (pode ser numérico)');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email || null, nome_completo: nome, cargo, pin })
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Erro ao criar utilizador');
      } else {
        setCreatedPin(json.pin);
        setCreatedUserId(json.userId ?? null);
      }
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold">Adicionar usuário</button>

      <Modal open={open} onClose={() => setOpen(false)} title="Criar novo usuário">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Nome completo</label>
            <input value={nome} onChange={(e) => setNome(e.target.value)} className="w-full p-3 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PIN (6 dígitos)</label>
            <input value={pin} onChange={(e) => setPin(e.target.value)} className="w-full p-3 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Perfil</label>
            <select value={cargo} onChange={(e) => setCargo(e.target.value)} className="w-full p-3 border rounded">
              {DEFAULT_CARGOS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {error && <div className="text-rose-600 font-bold">{error}</div>}

          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="bg-amber-600 text-white px-4 py-2 rounded">Criar</button>
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded border">Fechar</button>
          </div>
        </form>

        {createdPin && (
          <div className="mt-4 bg-slate-50 p-4 rounded">
            <h4 className="font-black">Usuário criado</h4>
            <p className="text-sm">ID: {createdUserId}</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="font-mono font-bold text-2xl">{createdPin}</div>
              <button onClick={() => navigator.clipboard.writeText(createdPin)} className="px-3 py-1 rounded bg-slate-900 text-white">Copiar</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Envie este PIN ao usuário. No primeiro acesso ele será solicitado a alterá-lo.</p>
          </div>
        )}
      </Modal>
    </>
  );
}
