"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import LancamentosManager from '@/components/LancamentosManager';

export default function LancamentosPage() {
  const [perfil, setPerfil] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    async function carregar() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: p } = await supabase.from('perfis').select('*').eq('id', user.id).single();
        setPerfil(p);
      }
      const { data: c } = await supabase.from('configuracoes').select('*').single();
      setConfig(c);
    }
    carregar();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <h1 className="text-2xl font-bold mb-4">Lançamentos</h1>
        <LancamentosManager />
      </main>
    </div>
  );
}
