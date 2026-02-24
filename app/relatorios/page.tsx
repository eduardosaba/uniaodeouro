"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import { PieChart, TrendingUp, BarChart2 } from 'lucide-react';

export default function RelatoriosPage() {
  const [transacoes, setTransacoes] = useState<any[]>([]);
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
      const { data: t } = await supabase.from('transacoes').select('*');
      if (t) setTransacoes(t);
    }
    carregar();
  }, []);

  const metricas = useMemo(() => {
    const totais = transacoes.reduce((acc: any, curr: any) => {
      const v = parseFloat(curr.valor) || 0;
      if (curr.tipo === 'entrada') acc.entradas += v;
      else acc.saidas += v;
      acc.porCategoria[curr.categoria] = (acc.porCategoria[curr.categoria] || 0) + v;
      return acc;
    }, { entradas: 0, saidas: 0, porCategoria: {} });

    return {
      ...totais,
      saldo: totais.entradas - totais.saidas,
      margem: totais.entradas > 0 ? (totais.entradas - totais.saidas) / totais.entradas : 0
    };
  }, [transacoes]);

  const categoriasOrdenadas = Object.entries(metricas.porCategoria).sort((a: any, b: any) => b[1] - a[1]);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <header className="mb-10">
          <h2 className="text-2xl font-black text-slate-900">Relatórios Financeiros</h2>
          <p className="text-slate-500 text-sm italic">Análise detalhada da temporada atual</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in duration-700">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
            <h3 className="text-xl font-black flex items-center gap-3"><PieChart size={24} className="text-amber-500" /> Gastos por Categoria</h3>
            <div className="space-y-6">
              {categoriasOrdenadas.map(([cat, val]: any) => (
                <div key={cat} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-600">
                    <span>{cat}</span>
                    <span className="text-slate-900 font-black">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                    <div className="h-full bg-amber-500 rounded-full transition-all duration-1000 shadow-inner" style={{ width: `${Math.min(100, (val / (metricas.entradas || 1)) * 100)}%` }} />
                  </div>
                </div>
              ))}
              {categoriasOrdenadas.length === 0 && <p className="text-center text-slate-400 italic py-10">Sem dados suficientes.</p>}
            </div>
          </div>

          <div className="space-y-6 flex flex-col">
            <div className="bg-slate-950 text-white p-10 rounded-[3rem] relative overflow-hidden flex-1 shadow-2xl group">
              <div className="absolute -right-10 -bottom-10 opacity-10 rotate-12 transition-transform group-hover:scale-110 duration-700"><TrendingUp size={240} /></div>
              <h4 className="text-amber-500 font-black uppercase tracking-[0.3em] text-[14px] mb-8 relative z-10">Consolidado da Junina União de Ouro</h4>
              <div className="space-y-8 relative z-10">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase mb-1">Volume Bruto Movimentado</p>
                  <h5 className="text-4xl font-black tracking-tighter">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metricas.entradas + metricas.saidas)}</h5>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase">Saldo Líquido</p>
                    <p className="text-xl font-black text-emerald-400">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metricas.saldo)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase">Meta Residual</p>
                    <p className="text-xl font-black text-amber-500">{(metricas.margem * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shadow-inner"><BarChart2 size={32} /></div>
              <div>
                <h4 className="font-black text-slate-900">Frequência de Caixa</h4>
                <p className="text-sm text-slate-500 italic">Total de {transacoes.length} lançamentos efectuados.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
