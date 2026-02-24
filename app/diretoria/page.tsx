"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';

export default function DiretoriaPage() {
  const [membros, setMembros] = useState<any[]>([]);
  const [perfil, setPerfil] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data: p } = await supabase.from('perfis').select('*').eq('id', session.user.id).single();
          setPerfil(p);
        }
        const { data: c } = await supabase.from('configuracoes').select('*').single();
        setConfig(c);
        const { data: d } = await supabase.from('perfis').select('*').eq('cargo', 'diretoria').order('nome_completo', { ascending: true });
        setMembros(d ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <header className="mb-8">
          <h2 className="text-2xl font-black text-slate-900">Diretoria</h2>
          <p className="text-slate-500 text-sm italic">Visão da diretoria conforme ajustes</p>
        </header>

        {loading ? (
          <div>Carregando...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {membros.map((m) => (
              <div key={m.id} className="bg-white p-6 rounded-2xl shadow-sm flex flex-col items-center text-center">
                <img src={m.photo_url || '/logo.png'} alt={m.nome_completo} className="w-24 h-24 rounded-full object-cover mb-4" />
                <h3 className="font-black text-lg">{m.nome_completo}</h3>
                <p className="text-sm text-amber-600 font-bold mt-1">{m.cargo}</p>
                <p className="text-sm text-slate-500 mt-2">{m.funcao || '—'}</p>
              </div>
            ))}
            {membros.length === 0 && <div className="col-span-full">Nenhum membro na diretoria.</div>}
          </div>
        )}
      </main>
    </div>
  );
}
