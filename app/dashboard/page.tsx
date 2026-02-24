"use client";

import { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import { 
  LayoutDashboard, DollarSign, TrendingUp, TrendingDown, 
  ArrowUpCircle, FileText, Users, Settings 
} from 'lucide-react';

export default function Dashboard() {
  const [transacoes, setTransacoes] = useState<any[]>([]);
  const [perfil, setPerfil] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    async function carregarDados() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: p } = await supabase.from('perfis').select('*').eq('id', user.id).single();
        setPerfil(p);
      }

      const { data: c } = await supabase.from('configuracoes').select('*').single();
      if (c) setConfig(c);

      const { data: t } = await supabase.from('transacoes').select('*').order('data', { ascending: false });
      if (t) setTransacoes(t);
    }
    carregarDados();
  }, []);

  const totais = useMemo(() => {
    return transacoes.reduce((acc: any, curr: any) => {
      const v = parseFloat(curr.valor) || 0;
      if (curr.tipo === 'entrada') acc.entradas += v;
      else acc.saidas += v;
      acc.saldo = acc.entradas - acc.saidas;
      return acc;
    }, { entradas: 0, saidas: 0, saldo: 0 });
  }, [transacoes]);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <header>
          <h2 className="text-2xl font-black text-slate-900">Visão Geral</h2>
          <p className="text-slate-500 text-sm">Resumo financeiro atualizado da União de Ouro</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
          <CardResumo titulo="Saldo Disponível" valor={totais.saldo} tipo="saldo" />
          <CardResumo titulo="Total de Entradas" valor={totais.entradas} tipo="entrada" />
          <CardResumo titulo="Total de Saídas" valor={totais.saidas} tipo="saida" />
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm mt-8">
          <h3 className="font-black text-xl mb-6">Lançamentos Recentes</h3>
          <table className="w-full text-left">
            <tbody>
              {transacoes.slice(0, 5).map((t: any) => (
                <tr key={t.id} className="text-sm border-b border-slate-50">
                  <td className="py-5 font-bold text-slate-900">{t.descricao}</td>
                  <td className={`py-5 font-black text-right ${t.tipo === 'entrada' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.tipo === 'entrada' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function CardResumo({ titulo, valor, tipo }: { titulo: string; valor: number; tipo: 'saldo'|'entrada'|'saida' }) {
  const cores: Record<'saldo'|'entrada'|'saida', string> = {
    saldo: "bg-slate-950 text-white",
    entrada: "bg-emerald-50 text-emerald-900 border-emerald-100",
    saida: "bg-rose-50 text-rose-900 border-rose-100"
  };
  return (
    <div className={`p-8 rounded-[2.5rem] border ${cores[tipo]} shadow-sm transition-transform hover:scale-105`}>
      <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{titulo}</p>
      <h4 className="text-3xl font-black tracking-tighter">
        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)}
      </h4>
    </div>
  );
}