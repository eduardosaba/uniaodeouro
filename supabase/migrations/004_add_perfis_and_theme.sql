-- Migration: 004_add_perfis_and_theme.sql
-- Adiciona campos `photo_url` e `funcao` em `perfis` e `theme_color`/`font_family` em `configuracoes`

ALTER TABLE perfis
  ADD COLUMN IF NOT EXISTS photo_url TEXT,
  ADD COLUMN IF NOT EXISTS funcao TEXT;

ALTER TABLE configuracoes
  ADD COLUMN IF NOT EXISTS theme_color TEXT DEFAULT '#F59E0B',
  ADD COLUMN IF NOT EXISTS font_family TEXT DEFAULT 'Inter';

-- Opcional: preenche valores existentes
UPDATE configuracoes SET theme_color = '#F59E0B' WHERE theme_color IS NULL;
UPDATE configuracoes SET font_family = 'Inter' WHERE font_family IS NULL;
