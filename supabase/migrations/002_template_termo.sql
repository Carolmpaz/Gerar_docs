-- Adiciona campo para template do termo de voluntariado (texto com placeholders)
ALTER TABLE configuracoes ADD COLUMN IF NOT EXISTS template_termo TEXT;
