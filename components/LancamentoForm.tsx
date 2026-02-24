"use client";
import React, { useState } from 'react';

type Props = {
  initial?: any;
  onCancel: () => void;
  onSave: (data: any) => Promise<void> | void;
};

export default function LancamentoForm({ initial = {}, onCancel, onSave }: Props) {
  const [descricao, setDescricao] = useState(initial.descricao ?? '');
  const [valor, setValor] = useState(initial.valor ? String(initial.valor) : '');
  const [displayValor, setDisplayValor] = useState(() => {
    if (initial.valor == null || initial.valor === '') return '';
    const n = Number(initial.valor);
    if (isNaN(n)) return '';
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  });
  const [tipo, setTipo] = useState(initial.tipo ?? 'entrada');
  const [categoria, setCategoria] = useState(initial.categoria ?? '');
  const [data, setData] = useState(initial.data ?? new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!descricao || descricao.trim().length < 3) nextErrors.descricao = 'Descrição mínima de 3 caracteres.';
    // parse numeric value from `valor` state or from the display input
    let parsedNum = Number(valor);
    if (!valor || isNaN(parsedNum) || parsedNum === 0) {
      // try to parse from displayValor (allow pt-BR formatting)
      const cleaned = (displayValor || '').replace(/[^0-9,\.]/g, '').replace(/\./g, '').replace(',', '.');
      parsedNum = parseFloat(cleaned);
    }
    if (!parsedNum || isNaN(parsedNum) || parsedNum === 0) nextErrors.valor = 'Valor deve ser um número diferente de zero.';
    if (!categoria || categoria.trim().length === 0) nextErrors.categoria = 'Categoria é obrigatória.';
    if (!data) nextErrors.data = 'Data inválida.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setSaving(true);
    try {
      const finalValor = parsedNum || Number(valor);
      await onSave({ descricao: descricao.trim(), valor: Number(finalValor), tipo, categoria: categoria.trim(), data });
      setSaved(true);
      // manter a indicação breve e fechar
      setTimeout(() => {
        setSaved(false);
        onCancel();
      }, 900);
    } catch (err) {
      console.error(err);
      setFormError('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm text-slate-300">Descrição</label>
        <input value={descricao} onChange={(e) => setDescricao(e.target.value)} required className="w-full mt-1 p-2 rounded bg-slate-800 text-white" />
        {errors.descricao && <p className="text-rose-400 text-sm mt-1">{errors.descricao}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm text-slate-300">Valor</label>
          <input
            value={displayValor}
            onChange={(e) => {
              // allow free typing (including zeros); only keep digits, comma and dot
              const raw = e.target.value;
              const cleaned = raw.replace(/[^0-9,\.]/g, '');
              setDisplayValor(cleaned);
            }}
            onBlur={() => {
              // on blur, parse and format to pt-BR
              const cleaned = (displayValor || '').replace(/[^0-9,\.]/g, '').replace(/\./g, '').replace(',', '.');
              const num = parseFloat(cleaned);
              if (isNaN(num)) {
                setValor('');
                setDisplayValor('');
              } else {
                setValor(String(num.toFixed(2)));
                setDisplayValor(num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
              }
            }}
            required
            type="text"
            inputMode="decimal"
            className="w-full mt-1 p-2 rounded bg-slate-800 text-white"
          />
          {errors.valor && <p className="text-rose-400 text-sm mt-1">{errors.valor}</p>}
        </div>
        <div>
          <label className="block text-sm text-slate-300">Tipo</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="w-full mt-1 p-2 rounded bg-slate-800 text-white">
            <option value="entrada">Entrada</option>
            <option value="saida">Saída</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm text-slate-300">Categoria</label>
        <input value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full mt-1 p-2 rounded bg-slate-800 text-white" />
        {errors.categoria && <p className="text-rose-400 text-sm mt-1">{errors.categoria}</p>}
      </div>
      <div>
        <label className="block text-sm text-slate-300">Data</label>
        <input value={data} onChange={(e) => setData(e.target.value)} type="date" className="w-full mt-1 p-2 rounded bg-slate-800 text-white" />
        {errors.data && <p className="text-rose-400 text-sm mt-1">{errors.data}</p>}
      </div>
      <div className="flex justify-end gap-2 items-center">
        {formError && <div className="text-rose-400 mr-4">{formError}</div>}
        {saved && <div className="text-emerald-400 mr-4">Salvo com sucesso ✔</div>}
        <button type="button" onClick={onCancel} disabled={saving || saved} className="px-4 py-2 rounded bg-slate-700 text-white">Cancelar</button>
        <button disabled={saving || saved} type="submit" className="px-4 py-2 rounded bg-amber-500 text-slate-900">{saving ? 'Salvando...' : 'Salvar'}</button>
      </div>
    </form>
  );
}
