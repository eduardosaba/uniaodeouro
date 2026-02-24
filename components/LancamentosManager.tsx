"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Modal from './ui/Modal';
import LancamentoForm from './LancamentoForm';
import Toast from './Toast';
import { Edit, Trash } from 'lucide-react';

export default function LancamentosManager() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [userCargo, setUserCargo] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState<number | null>(null);
  const [toast, setToast] = useState<{message: string; type?: 'success'|'error'|'info'} | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    fetchRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize]);

  async function fetchRows() {
    setLoading(true);
    try {
      const userRes = await supabase.auth.getUser();
      const user = userRes.data?.user;
      if (user) {
        const prof = await supabase.from('perfis').select('cargo').eq('id', user.id).single();
        if (!prof.error) setUserCargo(prof.data?.cargo ?? null);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const res = await supabase.from('transacoes').select('*', { count: 'exact' }).order('criado_em', { ascending: false }).range(from, to);
      if (res.error) throw res.error;
      setRows(res.data ?? []);
      setTotal(res.count ?? null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openNew() {
    setEditing(null);
    setOpen(true);
  }

  function openEdit(row: any) {
    setEditing(row);
    setOpen(true);
  }

  async function handleSave(data: any) {
    try {
      if (editing) {
        const res = await supabase.from('transacoes').update(data).eq('id', editing.id).select().single();
        if (res.error) throw res.error;
      } else {
        // attach autor info if available
        const userRes = await supabase.auth.getUser();
        const user = userRes.data?.user;
        const payload: any = { ...data };
        if (user) {
          payload.autor_id = user.id;
          payload.nome_autor = user.email ?? null;
          // optional: fetch cargo from perfis and attach
          const prof = await supabase.from('perfis').select('cargo').eq('id', user.id).single();
          payload.cargo_autor = prof.data?.cargo ?? null;
        }
        const res = await supabase.from('transacoes').insert(payload).select().single();
        if (res.error) throw res.error;
      }
      setOpen(false);
      setToast({ message: 'Lançamento salvo com sucesso.', type: 'success' });
      // refresh current page
      fetchRows();
    } catch (err) {
      console.error(err);
      setToast({ message: 'Erro ao salvar. Veja o console.', type: 'error' });
    }
  }

  async function handleDelete(id: number) {
    const res = await supabase.from('transacoes').delete().eq('id', id);
    if (res.error) {
      console.error(res.error);
      setToast({ message: 'Erro ao remover.', type: 'error' });
    } else {
      setToast({ message: 'Lançamento removido.', type: 'success' });
      // if last item on page removed, move back a page if needed
      const remaining = (total ?? 0) - 1;
      const lastPage = Math.max(1, Math.ceil(remaining / pageSize));
      if (page > lastPage) setPage(lastPage);
      fetchRows();
    }
    setConfirmDeleteId(null);
  }

  const filtered = rows.filter((r) => r.descricao?.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <input placeholder="Pesquisar descrição..." value={query} onChange={(e) => setQuery(e.target.value)} className="p-2 rounded bg-slate-800 text-white" />
          <button onClick={fetchRows} className="btn-ghost">Atualizar</button>
        </div>
        <div>
          <button onClick={openNew} className="btn-primary">Novo Lançamento</button>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-700">Carregando...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-slate-600">
              <tr>
                <th className="px-3 py-2">Data</th>
                <th className="px-3 py-2">Descrição</th>
                <th className="px-3 py-2">Categoria</th>
                <th className="px-3 py-2">Valor</th>
                <th className="px-3 py-2">Autor</th>
                <th className="px-3 py-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t border-white/5">
                  <td className="px-3 py-2 text-slate-700">{row.data}</td>
                  <td className="px-3 py-2 text-slate-700">{row.descricao}</td>
                  <td className="px-3 py-2 text-slate-700">{row.categoria}</td>
                  <td className={`px-3 py-2 ${row.tipo === 'entrada' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}`}>R$ {Number(row.valor).toFixed(2)}</td>
                  <td className="px-3 py-2 text-slate-700">{row.nome_autor ?? '-'}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(row)} aria-label="Editar lançamento" className="flex items-center gap-2 px-2 py-1 bg-slate-700 text-white rounded">
                        <Edit size={14} />
                        <span className="hidden sm:inline">Editar</span>
                      </button>
                      {/* esconder eliminar/editar se cargo for lancador */}
                      {userCargo !== 'lancador' && (
                        <button onClick={() => handleDelete(row.id)} aria-label="Remover lançamento" className="flex items-center gap-2 px-2 py-1 bg-rose-600 text-white rounded">
                          <Trash size={14} />
                          <span className="hidden sm:inline">Remover</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-slate-700">Total: {total ?? 0}</div>
        <div className="flex items-center gap-2">
          <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 bg-slate-700 rounded">Anterior</button>
          <div className="px-3">Página {page} / {total ? Math.max(1, Math.ceil(total / pageSize)) : 1}</div>
          <button disabled={total !== null && page >= Math.ceil((total || 0) / pageSize)} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 bg-slate-700 rounded">Próxima</button>
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="ml-3 p-1 rounded bg-slate-800 text-white">
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      {/* Confirm delete modal */}
      <Modal open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} title="Confirmar remoção">
        <div className="space-y-4">
          <p>Deseja realmente remover este lançamento?</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setConfirmDeleteId(null)} className="px-3 py-2 bg-slate-700 rounded">Cancelar</button>
            <button onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)} className="px-3 py-2 bg-rose-600 rounded">Remover</button>
          </div>
        </div>
      </Modal>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar Lançamento' : 'Novo Lançamento'}>
        <LancamentoForm initial={editing ?? {}} onCancel={() => setOpen(false)} onSave={handleSave} />
      </Modal>
    </div>
  );
}
