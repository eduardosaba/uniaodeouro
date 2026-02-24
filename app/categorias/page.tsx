"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import CategoriesManager from '@/components/CategoriesManager';

export default function CategoriasPage() {
  const [perfil, setPerfil] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: p } = await supabase.from('perfis').select('*').eq('id', user.id).single();
          setPerfil(p);
        }
        const { data: c } = await supabase.from('configuracoes').select('*').single();
        setConfig(c);
      } catch (err) {
        console.error('Erro ao carregar categorias page', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-black mb-2">Categorias</h1>
        <p className="text-sm text-slate-500 mb-6">Gerencie categorias de receitas e despesas.</p>
        <CategoriesManager perfil={perfil} />
      </main>
    </div>
  );
}
