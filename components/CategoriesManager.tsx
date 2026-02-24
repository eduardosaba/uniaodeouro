"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Trash } from 'lucide-react';

type Categoria = { id: number; nome: string; tipo: 'entrada' | 'saida' };

export default function CategoriesManager({ perfil }: { perfil: any }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<'entrada'|'saida'>('saida');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchCategorias(); }, []);

  async function fetchCategorias() {
    setLoading(true);
    try {
      const { data } = await supabase.from('categorias').select('*').order('nome');
      setCategorias(data ?? []);
    } catch (err) {
      console.error('Erro ao buscar categorias', err);
    } finally { setLoading(false); }
  }

  async function addCategoria() {
    if (!nome.trim()) return alert('Nome obrigatório');
    const payload = { nome: nome.trim(), tipo };
    const { error } = await supabase.from('categorias').insert(payload);
    if (error) return alert('Erro ao criar categoria');
    setNome('');
    fetchCategorias();
  }

  async function deleteCategoria(id: number) {
    if (!confirm('Excluir categoria?')) return;
    const { error } = await supabase.from('categorias').delete().eq('id', id);
    if (error) return alert('Erro ao apagar');
    fetchCategorias();
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mt-6">
      <h4 className="font-black">Categorias</h4>
      <p className="text-sm text-slate-500 mb-4">Gerencie categorias de receitas e despesas.</p>
      <div className="flex gap-2 mb-4">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da categoria" className="flex-1 border rounded px-3 py-2" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as any)} className="border rounded px-3 py-2">
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
        </select>
        <button onClick={addCategoria} className="btn-primary">Adicionar</button>
      </div>

      {loading ? <div>Carregando...</div> : (
        <ul className="space-y-2">
          {categorias.map(c => (
            <li key={c.id} className="flex justify-between items-center border rounded px-3 py-2">
              <div>
                <div className="font-bold text-slate-700">{c.nome}</div>
                <div className="text-xs text-slate-500">{c.tipo}</div>
              </div>
              {perfil?.cargo !== 'lancador' && (
                <button onClick={() => deleteCategoria(c.id)} className="flex items-center gap-2 text-white bg-rose-600 px-3 py-1 rounded">
                  <Trash size={14} />
                  <span className="hidden sm:inline">Apagar</span>
                </button>
              )}
            </li>
          ))}
          {categorias.length === 0 && <li className="text-slate-500">Nenhuma categoria.</li>}
        </ul>
      )}
    </div>
  );
}
