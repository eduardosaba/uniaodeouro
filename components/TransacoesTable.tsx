"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Table from './ui/Table';

type Transacao = {
  id: number;
  descricao: string;
  valor: string | number;
  tipo: string;
  categoria: string;
  data: string;
  nome_autor?: string;
  criado_em?: string;
};

export default function TransacoesTable() {
  const [rows, setRows] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await supabase.from('transacoes').select('*').order('criado_em', { ascending: false }).limit(5);
        if (!mounted) return;
        if (res.error) {
          console.error(res.error);
          setRows([]);
        } else {
          setRows(res.data as Transacao[]);
        }
      } catch (err) {
        console.error(err);
        if (mounted) setRows([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const columns = [
    { key: 'data', label: 'Data' },
    { key: 'descricao', label: 'Descrição' },
    { key: 'categoria', label: 'Categoria' },
    { key: 'valor', label: 'Valor' },
    { key: 'nome_autor', label: 'Autor' },
  ];

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Últimas movimentações</h2>
      {loading ? (
        <div className="text-slate-400">Carregando...</div>
      ) : (
        <Table columns={columns} data={rows} />
      )}
    </div>
  );
}
