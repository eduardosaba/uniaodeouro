"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.push('/login'), 2200);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-amber-50 p-6">
      <div className="flex flex-col items-center gap-6">
        <div className="w-36 h-36 relative">
          <Image src="/logo.png" alt="União de Ouro" fill className="object-contain" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-black text-slate-900">Sistema de Caixa</h1>
          <p className="text-amber-600 font-bold mt-1">Junina União de Ouro</p>
          <p className="text-sm text-slate-500 mt-2">v1.0.0 — Controle financeiro da quadrilha</p>
        </div>

        <div className="mt-6 text-sm text-slate-600">Carregando… se não redirecionar, <button onClick={() => router.push('/login')} className="text-amber-600 font-bold underline">clique aqui</button></div>
      </div>
    </div>
  );
}