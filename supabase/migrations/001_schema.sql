-- 1. Tabela de Perfis de Utilizador
CREATE TABLE perfis (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nome_completo TEXT NOT NULL,
  cargo TEXT DEFAULT 'lancador' CHECK (cargo IN ('admin', 'financeiro', 'lancador')),
  primeiro_acesso BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabela de Configurações da Quadrilha
CREATE TABLE configuracoes (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nome_quadrilha TEXT DEFAULT 'União de Ouro',
  logo_url TEXT DEFAULT 'https://res.cloudinary.com/do7yhsltl/image/upload/v1771859799/logojunina_1_ofsr0p.png',
  actualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Inserir dado inicial
INSERT INTO configuracoes (nome_quadrilha) VALUES ('União de Ouro');

-- 3. Tabela de Transações Financeiras
CREATE TABLE transacoes (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  descricao TEXT NOT NULL,
  valor DECIMAL(12,2) NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  categoria TEXT NOT NULL,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  autor_id UUID REFERENCES perfis(id),
  nome_autor TEXT,
  cargo_autor TEXT,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Habilitar Segurança (RLS)
ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- Exemplo de Política: Todos os autenticados podem ver as transações
CREATE POLICY "Utilizadores autenticados podem ver transacoes"
ON transacoes FOR SELECT USING (auth.role() = 'authenticated');
