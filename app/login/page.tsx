"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { LogIn, AlertCircle } from 'lucide-react';

const LOGO_PADRAO = "https://res.cloudinary.com/do7yhsltl/image/upload/v1771859799/logojunina_1_ofsr0p.png";

export default function Login() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState<Array<{ id: string; nome_completo: string; email?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [config, setConfig] = useState<any>({ 
    nome_quadrilha: 'União de Ouro', 
    logo_url: LOGO_PADRAO,
    fonte: 'font-sans',
    tema_cor: 'ouro'
  });
  const router = useRouter();

  // Carrega as configurações de tema e fonte antes de exibir a página
  useEffect(() => {
    async function carregarEstilos() {
      const { data } = await supabase.from('configuracoes').select('*').single();
      if (data) setConfig(data);
    }
    carregarEstilos();
    // carregar lista de usuarios (server-side endpoint)
    async function carregarUsuarios() {
      try {
        const res = await fetch('/api/users/list');
        const json = await res.json();
        if (res.ok && json.users) setUsers(json.users);
      } catch (err) {
        // ignore
      }
    }
    carregarUsuarios();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // localizar email do usuário selecionado
    const selectedProfile = users.find((u) => u.id === selectedUserId);
    const emailToUse = selectedProfile?.email || (selectedUserId ? `${selectedUserId}@uniaodeouro.local` : null);
    if (!emailToUse) {
      setError('Selecione um utilizador válido');
      setLoading(false);
      return;
    }

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: emailToUse,
      password,
    });

    if (authError) {
      setError('Acesso negado. Verifique seu e-mail e PIN.');
      setLoading(false);
      return;
    }

    const user = data?.user ?? (await supabase.auth.getUser()).data?.user;
    if (!user) {
      setError('Erro ao obter informações do utilizador');
      setLoading(false);
      return;
    }

    // verificar se é primeiro acesso
    try {
      const { data: perfil } = await supabase.from('perfis').select('primeiro_acesso').eq('id', user.id).single();
      if (perfil?.primeiro_acesso) {
        router.push('/primeiro-acesso');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      router.push('/dashboard');
    }
  };

  // Mapeamento de temas para classes do Tailwind
  const getThemeClasses = () => {
    switch (config.tema_cor) {
      case 'noite': return 'bg-slate-950';
      case 'esmeralda': return 'bg-emerald-950';
      case 'oceano': return 'bg-blue-950';
      default: return 'bg-slate-950'; // Tema Ouro/Padrão
    }
  };

  return (
    <div className={`min-h-screen ${getThemeClasses()} ${config.fonte} flex items-center justify-center p-6 transition-all duration-500`}>
      <form onSubmit={handleLogin} className="bg-white w-full max-w-md rounded-[3rem] p-10 space-y-6 shadow-2xl animate-in zoom-in-95 duration-500">
        <div className="text-center">
          <img 
            src={config.logo_url} 
            className="w-24 h-24 mx-auto rounded-3xl mb-4 shadow-lg border-2 border-slate-50" 
            alt="Logo"
            onError={(e) => (e.currentTarget.src = LOGO_PADRAO)}
          />
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Acesso União</h2>
          <p className="text-slate-400 text-sm">Controle Financeiro da Temporada</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-bold">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="space-y-4">
          <select
            className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100"
            value={selectedUserId ?? ''}
            onChange={(e) => setSelectedUserId(e.target.value || null)}
            required
          >
            <option value="">Selecione seu nome...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.nome_completo}</option>
            ))}
          </select>

          <input
            className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-4 focus:ring-amber-500/10 font-black tracking-widest"
            placeholder="Seu PIN"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3"
        >
          {loading ? 'Validando...' : <><LogIn size={20} /> Acessar Caixa</>}
        </button>
      </form>
    </div>
  );
}