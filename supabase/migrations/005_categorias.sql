-- Migration: 005_categorias.sql
-- Tabela de categorias para lançamentos (entradas/saídas)

CREATE TABLE categorias (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','saida')),
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;

-- Policy: permitir SELECT para autenticados
CREATE POLICY categorias_select_authenticated
ON categorias FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: permitir INSERT para utilizadores autenticados
CREATE POLICY categorias_insert_authenticated
ON categorias FOR INSERT
WITH CHECK (auth.role() = 'authenticated');
