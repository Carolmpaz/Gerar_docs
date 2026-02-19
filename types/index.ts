export type MemberStatus = "ativo" | "inativo";

export interface Membro {
  id: string;
  nome: string;
  cpf: string;
  rg: string;
  data_nascimento: string;
  endereco: string;
  telefone: string;
  email: string;
  cargo: string;
  data_entrada: string;
  status: MemberStatus;
  observacoes: string | null;
  termo_url: string | null;
  created_at: string;
}

export interface Configuracoes {
  id: string;
  nome_presidente: string;
  cpf_presidente: string;
  nome_organizacao: string;
  cnpj: string;
  endereco_organizacao: string;
  cidade: string;
  estado: string;
  email_organizacao?: string | null;
  data_encerramento?: string | null;
  template_termo?: string | null;
  font_size?: number | null;
  line_spacing?: number | null;
  justificacao?: boolean | null;
  altura_cabecalho?: number | null;
  altura_rodape?: number | null;
  template_reembolso?: string | null;
  nome_diretora_financeira?: string | null;
  cpf_diretora_financeira?: string | null;
  cargo_diretora?: string | null;
}

export interface Reembolso {
  nome: string;
  cpf: string;
  valor: string;
  descricao: string;
  data: string;
}

export interface MembroInsert {
  nome: string;
  cpf: string;
  rg: string;
  data_nascimento: string;
  endereco: string;
  telefone: string;
  email: string;
  cargo: string;
  data_entrada: string;
  status: MemberStatus;
  observacoes?: string | null;
  termo_url?: string | null;
}

export interface MembroUpdate extends Partial<MembroInsert> {}

export interface ConfiguracoesInsert {
  nome_presidente: string;
  cpf_presidente: string;
  nome_organizacao: string;
  cnpj: string;
  endereco_organizacao: string;
  cidade: string;
  estado: string;
  email_organizacao?: string | null;
  data_encerramento?: string | null;
  template_termo?: string | null;
  font_size?: number | null;
  line_spacing?: number | null;
  justificacao?: boolean | null;
  altura_cabecalho?: number | null;
  altura_rodape?: number | null;
  template_reembolso?: string | null;
  nome_diretora_financeira?: string | null;
  cpf_diretora_financeira?: string | null;
  cargo_diretora?: string | null;
}
