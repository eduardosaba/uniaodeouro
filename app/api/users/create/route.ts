import { NextResponse } from 'next/server';
import { supabaseAdmin, generatePin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, nome_completo, cargo = 'lancador', pin: providedPin } = body;
    if (!nome_completo) {
      return NextResponse.json({ error: 'nome_completo required' }, { status: 400 });
    }

    const pin = providedPin || generatePin(6);

    // Criar utilizador de auth usando a chave de serviço (server-side apenas)
    // Nota: em versões do Supabase a API admin pode ser supabase.auth.admin.createUser
    // Usamos a forma suportada pelo client supabase-js v2
    // Se ocorrer erro, devolvemos mensagem para o cliente administrativo
    // WARNING: Retornar o PIN no body é aceitável apenas para interfaces administrativas seguras.

    // criar user
    // se não foi fornecido email, gerar um email sintético único
    const finalEmail = email?.trim() || `${nome_completo.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.${Date.now().toString(36)}@uniaodeouro.local`;

    // @ts-ignore - supabase-js pode expor admin namespace
    const { data: created, error: createError } = await (supabaseAdmin.auth as any).admin.createUser({
      email: finalEmail,
      password: pin,
      email_confirm: true
    });

    if (createError) {
      return NextResponse.json({ error: createError.message }, { status: 500 });
    }

    const userId = created.user?.id;
    if (!userId) {
      return NextResponse.json({ error: 'failed to create user id' }, { status: 500 });
    }

    // inserir perfil
    const { error: perfilErr } = await supabaseAdmin
      .from('perfis')
      .insert([{ id: userId, nome_completo, cargo, primeiro_acesso: true, email: finalEmail }]);

    if (perfilErr) {
      return NextResponse.json({ error: perfilErr.message }, { status: 500 });
    }

    // Retornamos o PIN para o admin enviar ao utilizador por e-mail/WhatsApp
    return NextResponse.json({ ok: true, pin, userId });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
