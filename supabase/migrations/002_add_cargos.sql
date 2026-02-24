-- Migration: 002_add_cargos.sql
-- Atualiza a constraint da coluna `cargo` em `perfis` para incluir novos cargos

-- 1) Remover constraint antiga (se existir)
ALTER TABLE perfis DROP CONSTRAINT IF EXISTS perfis_cargo_check;

-- 2) Adicionar nova constraint com os cargos desejados
ALTER TABLE perfis
  ADD CONSTRAINT perfis_cargo_check CHECK (cargo IN ('admin','presidente','financeiro','diretoria','lancador'));

-- 3) Exemplos de seed/atualizações (substitua os UUIDs ou use consultas reais):
-- Inserir perfis de exemplo (caso deseje popular contas fictícias)
-- INSERT INTO perfis (id, nome_completo, cargo, primeiro_acesso) VALUES
--   ('00000000-0000-0000-0000-000000000001', 'Admin Sistema', 'admin', false),
--   ('00000000-0000-0000-0000-000000000002', 'Presidente Nome', 'presidente', false),
--   ('00000000-0000-0000-0000-000000000003', 'Responsavel Financeiro', 'financeiro', false),
--   ('00000000-0000-0000-0000-000000000004', 'Membro Diretoria', 'diretoria', false);

-- 4) Exemplos de atualização de cargos existentes (use WHERE apropriado):
-- UPDATE perfis SET cargo = 'diretoria' WHERE id = '<UUID_DA_PESSOA>';
-- UPDATE perfis SET cargo = 'presidente' WHERE email = 'presidente@exemplo.com';

-- Observação: ajuste os UUIDs / condições de WHERE para aplicar às suas contas reais.
