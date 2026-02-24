-- Migration: 007_add_email_perfis.sql
-- Adiciona coluna email em perfis para mapear o e-mail usado no Auth

ALTER TABLE perfis
  ADD COLUMN IF NOT EXISTS email TEXT;

-- Índice único para evitar duplicação de e-mails quando presentes
CREATE UNIQUE INDEX IF NOT EXISTS perfis_email_unique_idx ON perfis (email);
