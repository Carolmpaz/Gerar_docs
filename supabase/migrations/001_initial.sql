-- Configuracao (uma unica linha)
CREATE TABLE IF NOT EXISTS configuracoes (
  id TEXT PRIMARY KEY DEFAULT 'default',
  nome_presidente TEXT NOT NULL DEFAULT '',
  cpf_presidente TEXT NOT NULL DEFAULT '',
  nome_organizacao TEXT NOT NULL DEFAULT '',
  cnpj TEXT NOT NULL DEFAULT '',
  endereco_organizacao TEXT NOT NULL DEFAULT '',
  cidade TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT '',
  email_organizacao TEXT,
  data_encerramento TEXT,
  template_termo TEXT,
  font_size INTEGER DEFAULT 12,
  line_spacing INTEGER DEFAULT 16,
  justificacao BOOLEAN DEFAULT false,
  altura_cabecalho INTEGER DEFAULT 84,
  altura_rodape INTEGER DEFAULT 51
);

INSERT INTO configuracoes (id, nome_presidente, cpf_presidente, nome_organizacao, cnpj, endereco_organizacao, cidade, estado)
VALUES ('default', '', '', '', '', '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Membros
CREATE TABLE IF NOT EXISTS membros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  cpf TEXT NOT NULL,
  rg TEXT NOT NULL,
  data_nascimento DATE NOT NULL,
  endereco TEXT NOT NULL,
  telefone TEXT NOT NULL,
  email TEXT NOT NULL,
  cargo TEXT NOT NULL,
  data_entrada DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ativo', 'inativo')),
  observacoes TEXT,
  termo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE membros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Autenticados leem configuracoes" ON configuracoes;
CREATE POLICY "Autenticados leem configuracoes" ON configuracoes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Autenticados atualizam configuracoes" ON configuracoes;
CREATE POLICY "Autenticados atualizam configuracoes" ON configuracoes FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Autenticados leem membros" ON membros;
CREATE POLICY "Autenticados leem membros" ON membros FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Autenticados inserem membros" ON membros;
CREATE POLICY "Autenticados inserem membros" ON membros FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Autenticados atualizam membros" ON membros;
CREATE POLICY "Autenticados atualizam membros" ON membros FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Autenticados removem membros" ON membros;
CREATE POLICY "Autenticados removem membros" ON membros FOR DELETE TO authenticated USING (true);
