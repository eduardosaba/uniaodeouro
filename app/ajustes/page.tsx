"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/Sidebar';
import Image from 'next/image';
import CategoriesManager from '@/components/CategoriesManager';

export default function AjustesPage() {
  const [perfil, setPerfil] = useState<any>(null);
  const [nome, setNome] = useState('');
  const [cargo, setCargo] = useState('');
  const [email, setEmail] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [nomeQuadrilha, setNomeQuadrilha] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [themeColor, setThemeColor] = useState('#F59E0B');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [diretoria, setDiretoria] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email || '');
      const { data: p } = await supabase.from('perfis').select('*').eq('id', user.id).single();
      if (p) {
        setPerfil(p);
        setNome(p.nome || '');
        setCargo(p.cargo || '');
      }
      const { data: c } = await supabase.from('configuracoes').select('*').single();
      if (c) {
        setConfig(c);
        setNomeQuadrilha(c.nome_quadrilha || '');
        setLogoUrl(c.logo_url || '');
        setThemeColor(c.theme_color || '#F59E0B');
        setFontFamily(c.font_family || 'Inter');
      }

      const { data: d } = await supabase.from('perfis').select('*').eq('cargo', 'diretoria').order('nome_completo');
      setDiretoria(d ?? []);
    }
    load();
  }, []);

  async function salvarPerfil(e: React.FormEvent) {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload = { id: user.id, nome, cargo };
    await supabase.from('perfis').upsert(payload).select();
    setPerfil({ ...perfil, ...payload });
    alert('Perfil atualizado com sucesso');
  }
    
    async function save() {
      if (!perfil) return;
      await supabase.from('perfis').update({ nome, cargo }).eq('id', perfil.id);
      setPerfil({ ...perfil, nome, cargo });
    }

    async function saveConfig() {
      const payload = {
        nome_quadrilha: nomeQuadrilha,
        logo_url: logoUrl,
        theme_color: themeColor,
        font_family: fontFamily,
      };
      const { error } = await supabase.from('configuracoes').upsert(payload);
      if (error) console.error('Erro ao salvar config', error);
      else setConfig({ ...config, ...payload });
    }

    async function updateDiretoriaField(id: string, field: string, value: string) {
      const { error } = await supabase.from('perfis').update({ [field]: value }).eq('id', id);
      if (error) {
        console.error('Erro ao atualizar diretoria', error);
        return;
      }
      setDiretoria((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
    }

  async function apagarConta() {
    const confirm = window.confirm('Tem certeza que deseja apagar sua conta? Essa ação é irreversível.');
    if (!confirm) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('perfis').delete().eq('id', user.id);
    await supabase.auth.signOut();
    alert('Conta apagada.');
    window.location.href = '/login';
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar perfil={perfil} config={config} />
      <main className="flex-1 p-8">
        <h2 className="text-2xl font-black mb-2">Ajustes</h2>
        <p className="text-sm text-slate-500 mb-8">Gerencie seu perfil e configurações do sistema.</p>

        <section className="max-w-2xl bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-black text-lg mb-4">Perfil</h3>
          <form onSubmit={salvarPerfil} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Nome</label>
              <input value={nome} onChange={(e) => setNome(e.target.value)} className="w-full border rounded-md px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Cargo</label>
              <input value={cargo} onChange={(e) => setCargo(e.target.value)} className="w-full border rounded-md px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email</label>
              <input value={email} readOnly className="w-full border rounded-md px-3 py-2 bg-slate-50" />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">Salvar</button>
              <button type="button" onClick={apagarConta} className="btn-danger">Apagar conta</button>
            </div>
          </form>
        </section>

          <section className="max-w-3xl bg-white p-8 rounded-2xl border border-slate-100 shadow-sm mt-6">
            <h3 className="font-black text-lg mb-4">Configurações do Sistema</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Nome da Junina</label>
                <input value={nomeQuadrilha} onChange={(e) => setNomeQuadrilha(e.target.value)} className="w-full border rounded-md px-3 py-2" />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Logo (URL)</label>
                <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." className="w-full border rounded-md px-3 py-2" />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Upload do Logo</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const path = `logos/${Date.now()}_${f.name}`;
                    const { error: upErr } = await supabase.storage.from('logos').upload(path, f, { cacheControl: '3600', upsert: false });
                    if (upErr) throw upErr;
                    const { data } = supabase.storage.from('logos').getPublicUrl(path);
                    setLogoUrl(data.publicUrl);
                  } catch (err) {
                    console.error('Erro upload logo', err);
                    alert('Falha ao enviar logo. Verifique o bucket `logos`.');
                  }
                }} className="w-full" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Cor do Tema</label>
                  <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="w-20 h-10 p-0 border rounded-md" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Fonte</label>
                  <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="w-full border rounded-md px-3 py-2">
                    <option>Inter</option>
                    <option>Montserrat</option>
                    <option>Roboto</option>
                    <option>System</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button onClick={saveConfig} className="bg-amber-500 text-white px-4 py-2 rounded-md font-bold">Salvar Configurações</button>
              </div>
            </div>
          </section>

          <CategoriesManager perfil={perfil} />

          <section className="max-w-3xl bg-white p-8 rounded-2xl border border-slate-100 shadow-sm mt-6">
            <h3 className="font-black text-lg mb-4">Diretoria</h3>
            <p className="text-sm text-slate-500 mb-4">Edite foto e função dos membros da diretoria.</p>
            <div className="space-y-4">
              {diretoria.map((m) => (
                <div key={m.id} className="flex items-start gap-4 border-b pb-4">
                  <div className="w-20">
                    <img src={m.photo_url || '/logo.png'} alt={m.nome_completo || m.nome} className="w-16 h-16 rounded-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{m.nome_completo || m.nome}</div>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <input defaultValue={m.funcao || ''} onBlur={(e) => updateDiretoriaField(m.id, 'funcao', e.target.value)} className="border rounded-md px-3 py-2" placeholder="Função (ex: Presidente)" />
                      <input defaultValue={m.photo_url || ''} onBlur={(e) => updateDiretoriaField(m.id, 'photo_url', e.target.value)} className="border rounded-md px-3 py-2" placeholder="URL da foto" />
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <label className="text-xs text-slate-500">Upload foto</label>
                      <input type="file" accept="image/*" onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const path = `profiles/${m.id}/${Date.now()}_${f.name}`;
                          const { error: upErr } = await supabase.storage.from('profiles').upload(path, f, { cacheControl: '3600', upsert: false });
                          if (upErr) throw upErr;
                          const { data } = supabase.storage.from('profiles').getPublicUrl(path);
                          await updateDiretoriaField(m.id, 'photo_url', data.publicUrl);
                        } catch (err) {
                          console.error('Erro upload foto membro', err);
                          alert('Falha ao enviar foto. Verifique o bucket `profiles`.');
                        }
                      }} />
                    </div>
                  </div>
                </div>
              ))}
              {diretoria.length === 0 && <div>Nenhum membro na diretoria.</div>}
            </div>
          </section>
      </main>
    </div>
  );
}
