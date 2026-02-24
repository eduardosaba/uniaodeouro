-- Migration: 006_seed_categorias.sql
-- Seeds iniciais de categorias (foco: quadrilha junina)

-- Despesas (tipo = 'saida')
INSERT INTO categorias (nome, tipo)
SELECT 'Figurino e roupas', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Figurino e roupas' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Adereços e decoração', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Adereços e decoração' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Som e iluminação', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Som e iluminação' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Transporte e logística', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Transporte e logística' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Alimentação da equipe', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Alimentação da equipe' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Materiais de costura', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Materiais de costura' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Aluguel de espaço', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Aluguel de espaço' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Taxas e permissões', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Taxas e permissões' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Publicidade e divulgação', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Publicidade e divulgação' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Prêmios e brindes', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Prêmios e brindes' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Fotografia e vídeo', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Fotografia e vídeo' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Segurança', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Segurança' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Limpeza', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Limpeza' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Energia / Gerador', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Energia / Gerador' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Materiais de palco', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Materiais de palco' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Oficinas e ensaios', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Oficinas e ensaios' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Seguro do evento', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Seguro do evento' AND tipo = 'saida');

INSERT INTO categorias (nome, tipo)
SELECT 'Materiais de higiene', 'saida'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Materiais de higiene' AND tipo = 'saida');

-- Entradas (tipo = 'entrada')
INSERT INTO categorias (nome, tipo)
SELECT 'Venda de ingressos', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Venda de ingressos' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Venda de comidas', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Venda de comidas' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Venda de bebidas', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Venda de bebidas' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Patrocínios', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Patrocínios' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Doações', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Doações' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Rifas e sorteios', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Rifas e sorteios' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Venda de brindes', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Venda de brindes' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Apoios e subsídios culturais', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Apoios e subsídios culturais' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Inscrições para quadrilha', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Inscrições para quadrilha' AND tipo = 'entrada');

INSERT INTO categorias (nome, tipo)
SELECT 'Venda de fotos/recordações', 'entrada'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = 'Venda de fotos/recordações' AND tipo = 'entrada');

-- Fim dos seeds
