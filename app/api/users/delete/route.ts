import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId } = body;
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    // delete auth user via service role
    // @ts-ignore
    const { data, error } = await (supabaseAdmin.auth as any).admin.deleteUser(userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // perfis should be cascade deleted by FK, but ensure removal as fallback
    await supabaseAdmin.from('perfis').delete().eq('id', userId);

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
