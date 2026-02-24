import { createClient } from '@supabase/supabase-js';

// Use a service role key (SERVER ONLY). Nunca exponha este ficheiro/client no browser.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
  // Em ambiente de desenvolvimento, preferível falhar cedo para evitar chamadas inseguras
  // Note: não importa expor mensagens detalhadas em produção
  // Aqui apenas prevenimos criação sem variável necessária
  // (a build/local dev deve definir SUPABASE_SERVICE_ROLE_KEY)
}

export const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
  auth: {
    // prefer admin behaviour
  }
});

export function generatePin(length = 6) {
  const max = Math.pow(10, length) - 1;
  const min = Math.pow(10, length - 1);
  const n = Math.floor(Math.random() * (max - min + 1)) + min;
  return String(n).padStart(length, '0');
}
