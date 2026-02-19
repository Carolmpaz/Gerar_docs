ALTER TABLE configuracoes ADD COLUMN IF NOT EXISTS nome_diretora_financeira TEXT DEFAULT '';
ALTER TABLE configuracoes ADD COLUMN IF NOT EXISTS cpf_diretora_financeira TEXT DEFAULT '';
ALTER TABLE configuracoes ADD COLUMN IF NOT EXISTS cargo_diretora TEXT DEFAULT 'diretora de administração';
