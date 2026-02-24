"use client";
import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowUpCircle,
  FileText,
  Tag,
  Users,
  Settings,
  ChevronRight
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const CARGOS: Record<string, { label: string; color: string }> = {
  admin: { label: 'Administrador', color: 'bg-slate-900' },
  presidente: { label: 'Presidente', color: 'bg-indigo-600' },
  financeiro: { label: 'Financeiro', color: 'bg-amber-600' },
  diretoria: { label: 'Diretoria', color: 'bg-amber-500' },
  lancador: { label: 'Lançador', color: 'bg-emerald-600' }
};

interface SidebarProps {
  perfil: { nome_completo: string; cargo: string } | null;
  config: { nome_quadrilha: string; logo_url: string } | null;
}

export function Sidebar({ perfil, config }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const menuItems = [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard', hidden: false },
    { label: 'Livro de Caixa', icon: <ArrowUpCircle size={20} />, path: '/lancamentos', hidden: false },
    { label: 'Relatórios', icon: <FileText size={20} />, path: '/relatorios', hidden: perfil?.cargo === 'lancador' },
    { label: 'Equipe', icon: <Users size={20} />, path: '/equipe', hidden: false },
    { label: 'Diretoria', icon: <Users size={20} />, path: '/diretoria', hidden: false },
    { label: 'Categorias', icon: <Tag size={20} />, path: '/categorias', hidden: false },
    { label: 'Configurações', icon: <Settings size={20} />, path: '/ajustes', hidden: false }
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const cargoAtual = perfil?.cargo || 'lancador';
  const infoCargo = CARGOS[cargoAtual] || CARGOS.lancador;

  return (
    <aside className="w-full md:w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-2 z-20 shadow-sm h-screen sticky top-0">
      <div className="flex items-center gap-4 mb-10 px-2">
        <div className="relative">
          <div className="absolute -inset-1 bg-amber-500/10 rounded-xl blur-sm transition duration-1000 group-hover:duration-200"></div>
          <img
            src={config?.logo_url || 'https://res.cloudinary.com/do7yhsltl/image/upload/v1771859799/logojunina_1_ofsr0p.png'}
            className="relative w-12 h-12 rounded-xl object-cover shadow-lg rotate-3 border border-white"
            alt="Logo"
          />
        </div>
        <div className="overflow-hidden">
          <h1 className="font-black text-slate-900 text-lg leading-tight truncate max-w-[140px]">
            {config?.nome_quadrilha || 'União de Ouro'}
          </h1>
          <p className="text-[10px] text-amber-600 font-black uppercase tracking-[0.2em]">Financeiro</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {menuItems.map((item) => !item.hidden && (
          <button
            key={item.path}
            onClick={() => router.push(item.path)}
            className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm group ${
              pathname === item.path
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-200'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={pathname === item.path ? 'text-white' : 'text-slate-400 group-hover:text-amber-500 transition-colors'}>
              {item.icon}
            </span>
            <span className="tracking-tight">{item.label}</span>
            {pathname === item.path && <ChevronRight size={14} className="ml-auto opacity-50" />}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100 flex flex-col gap-3">
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-xs shadow-sm ${infoCargo.color}`}>
            {perfil?.nome_completo?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-black text-slate-900 truncate">{perfil?.nome_completo || 'Utilizador'}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{infoCargo.label}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-3 text-[10px] font-black text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-rose-100 uppercase tracking-widest active:scale-95"
        >
          Sair do Sistema
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
