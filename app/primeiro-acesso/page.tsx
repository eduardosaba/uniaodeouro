"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function PrimeiroAcessoPage() {
  const router = useRouter();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // garantir que o utilizador está autenticado; caso contrário redirecionar ao login
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) router.push('/login');
    })();
  }, [router]);

  async function handleChangePin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPin.length < 4) {
      setError('PIN deve ter pelo menos 4 dígitos');
      return;
    }
    if (newPin !== confirmPin) {
      setError('Os PINs não coincidem');
      return;
    }

    setLoading(true);
    try {
      // atualizar password do utilizador (está autenticado)
      const { data: userData, error: uErr } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) throw new Error('Utilizador não autenticado');

      const { error: updateErr } = await supabase.auth.updateUser({ password: newPin });
      if (updateErr) throw updateErr;

      // marcar primeiro_acesso = false
      const { error: pErr } = await supabase.from('perfis').update({ primeiro_acesso: false }).eq('id', user.id);
      if (pErr) console.warn('Não foi possível atualizar primeiro_acesso:', pErr.message);

      router.push('/dashboard');
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <form onSubmit={handleChangePin} className="bg-white w-full max-w-md rounded-2xl p-8 space-y-4 shadow">
        <h2 className="text-xl font-black">Alterar PIN (Primeiro Acesso)</h2>
        <p className="text-sm text-slate-500">Defina um novo PIN para proteger sua conta.</p>

        {error && <div className="text-rose-600 font-bold text-sm">{error}</div>}

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Novo PIN</label>
          <input type="password" inputMode="numeric" pattern="[0-9]*" value={newPin} onChange={(e) => setNewPin(e.target.value)} className="w-full p-3 border rounded" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Confirmar PIN</label>
          <input type="password" inputMode="numeric" pattern="[0-9]*" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} className="w-full p-3 border rounded" />
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="bg-amber-500 text-white px-4 py-2 rounded font-bold">Salvar PIN</button>
          <button type="button" onClick={() => router.push('/dashboard')} className="px-4 py-2 rounded border">Cancelar</button>
        </div>
      </form>
    </div>
  );
}
