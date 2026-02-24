"use client";
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import { ShieldCheck, Shield, Lock, Mail, Info, Users, Crown, Briefcase, Trash } from 'lucide-react';
import AdminCreateUser from '@/components/AdminCreateUser';

const CARGOS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  admin: { label: 'Administrador', color: 'bg-slate-900', icon: <ShieldCheck size={16} className="text-amber-500" /> },
  presidente: { label: 'Presidente', color: 'bg-indigo-600', icon: <Crown size={16} className="text-white" /> },
  financeiro: { label: 'Financeiro', color: 'bg-amber-600', icon: <Briefcase size={16} className="text-white" /> },
  diretoria: { label: 'Diretoria', color: 'bg-amber-500', icon: <Users size={16} className="text-white" /> },
  lancador: { label: 'Lançador', color: 'bg-emerald-600', icon: <Shield size={16} className="text-white" /> }
};

export default function EquipePage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [perfil, setPerfil] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function carregarDados() {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: p } = await supabase.from('perfis').select('*').eq('id', session.user.id).single();
        setPerfil(p);
      }
      const { data: c } = await supabase.from('configuracoes').select('*').single();
      setConfig(c);
      const { data: u } = await supabase.from('perfis').select('*').order('nome_completo', { ascending: true });
      if (u) setUsuarios(u);
    } catch (err) {
      console.error('Erro ao carregar equipe:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(userId: string) {
    const confirm = window.confirm('Deseja realmente excluir este usuário? Esta ação removerá acesso ao sistema.');
    if (!confirm) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/users/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Erro ao excluir');
      // recarregar lista
      await carregarDados();
      setDeletingId(null);
    } catch (err: any) {
      console.error('Erro ao excluir:', err);
      alert(err?.message || String(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />

      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Diretoria e Gestão</h2>
            <p className="text-slate-500 text-sm italic">Membros autorizados da Junina {config?.nome_quadrilha || 'União de Ouro'}</p>
          </div>

          {(perfil?.cargo === 'admin' || perfil?.cargo === 'presidente') && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 p-3 rounded-2xl text-amber-800 text-xs font-bold">
                <Info size={16} />
                <span>Para novos acessos, entrar em contato com a Presidente.</span>
              </div>
              <div>
                <AdminCreateUser />
              </div>
            </div>
          )}
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-white rounded-[2rem] border border-slate-100 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {usuarios.map((u) => (
              <div key={u.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
                <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-[0.03] ${(CARGOS[u.cargo] || CARGOS.lancador).color}`}></div>

                <div className="flex items-center gap-5 mb-6">
                  <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white font-black text-2xl shadow-lg transition-transform group-hover:scale-110 ${(CARGOS[u.cargo] || CARGOS.lancador).color}`}>
                    {u.nome_completo ? u.nome_completo[0].toUpperCase() : '?'}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-lg leading-tight group-hover:text-amber-600 transition-colors">{u.nome_completo}</h3>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg text-white ${(CARGOS[u.cargo] || CARGOS.lancador).color}`}>{(CARGOS[u.cargo] || CARGOS.lancador).label}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50 flex flex-col gap-4">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <span>Status de Segurança</span>
                    {u.primeiro_acesso ? (
                      <span className="flex items-center gap-1.5 text-amber-500 animate-pulse"><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>PIN PADRÃO</span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-emerald-500"><Lock size={10} />PIN PERSONALIZADO</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    <Mail size={12} />
                    <span className="text-[10px] font-medium italic truncate">E-mail vinculado no sistema</span>
                  </div>
                </div>

                <div className="absolute top-6 right-6 opacity-20 group-hover:opacity-100 transition-opacity">{(CARGOS[u.cargo] || CARGOS.lancador).icon}</div>

                {(perfil?.cargo === 'admin' || perfil?.cargo === 'presidente') && (
                  <div className="absolute bottom-6 right-6 flex gap-2">
                      <button onClick={() => handleDelete(u.id)} disabled={deleting} aria-label="Excluir usuário" className="flex items-center gap-2 px-3 py-1 bg-rose-600 text-white rounded">
                        <Trash size={14} />
                        <span className="hidden sm:inline">Excluir</span>
                      </button>
                    </div>
                )}
              </div>
            ))}

            {usuarios.length === 0 && (
              <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <Users size={48} className="mx-auto text-slate-200 mb-4" />
                <p className="text-slate-400 font-bold italic">Nenhum integrante encontrado na diretoria.</p>
              </div>
            )}
          </div>
        )}

        <footer className="mt-12 p-6 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center font-black shadow-lg">!</div>
            <p className="text-xs font-medium text-slate-300">Apenas <span className="text-amber-400 font-bold">Administradores</span> podem ver todos os membros e o status dos PINs.</p>
          </div>
          <button onClick={() => window.print()} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Gerar Relatório de Equipe</button>
        </footer>
      </main>
    </div>
  );
}
