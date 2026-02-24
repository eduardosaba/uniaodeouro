-- Migration: 003_policies.sql
-- Policies RLS para permitir operações seguras via cliente anon

-- 1) Perfis: permitir SELECT para utilizadores autenticados
CREATE POLICY "perfis_select_authenticated"
ON perfis FOR SELECT
USING (auth.role() = 'authenticated');

-- 2) Configurações: permitir SELECT para autenticados (leitura de nome/logo)
CREATE POLICY "configuracoes_select_authenticated"
ON configuracoes FOR SELECT
USING (auth.role() = 'authenticated');

-- 3) Transacoes: permitir SELECT para autenticados
CREATE POLICY "transacoes_select_authenticated"
ON transacoes FOR SELECT
USING (auth.role() = 'authenticated');

-- 4) Transacoes: permitir INSERT apenas quando autor_id == auth.uid()
CREATE POLICY "transacoes_insert_author"
ON transacoes FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND autor_id = auth.uid());

-- 5) Transacoes: permitir UPDATE ao autor ou a administradores/presidentes
CREATE POLICY "transacoes_update_author_or_admin"
ON transacoes FOR UPDATE
USING (autor_id = auth.uid() OR (SELECT cargo FROM perfis WHERE id = auth.uid()) IN ('admin','presidente'))
WITH CHECK (autor_id = auth.uid() OR (SELECT cargo FROM perfis WHERE id = auth.uid()) IN ('admin','presidente'));

-- 6) Transacoes: permitir DELETE apenas a administradores ou presidentes
CREATE POLICY "transacoes_delete_admin_presidente"
ON transacoes FOR DELETE
USING ((SELECT cargo FROM perfis WHERE id = auth.uid()) IN ('admin','presidente'));

-- 7) Opcional: trigger para garantir autor_id = auth.uid() quando não fornecido (server-side)
-- (Descomente e adapte caso prefira preencher autor_id automaticamente no DB)
--
-- CREATE OR REPLACE FUNCTION set_autor_id()
-- RETURNS trigger AS $$
-- BEGIN
--   IF NEW.autor_id IS NULL THEN
--     NEW.autor_id := auth.uid();
--   END IF;
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql SECURITY DEFINER;
--
-- CREATE TRIGGER trg_set_autor_id
-- BEFORE INSERT ON transacoes
-- FOR EACH ROW EXECUTE PROCEDURE set_autor_id();

-- IMPORTANTE:
-- - Estas policies assumem que a tabela `perfis` está populada com o cargo do usuário.
-- - Se preferir não confiar no cliente para enviar `autor_id`, habilite a trigger acima (e ajuste permissões).
-- - Após aplicar as policies, verifique no Supabase SQL Editor e teste com a sessão do utilizador.
