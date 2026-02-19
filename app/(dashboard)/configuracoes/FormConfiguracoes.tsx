"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Configuracoes } from "@/types";
import { salvarConfiguracoes } from "./actions";
import Input from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import Button from "@/components/ui/Button";

interface FormConfiguracoesProps {
  config: Configuracoes | null;
}

export default function FormConfiguracoes({ config }: FormConfiguracoesProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      await salvarConfiguracoes({
        nome_presidente: (formData.get("nome_presidente") as string)?.trim() ?? "",
        cpf_presidente: (formData.get("cpf_presidente") as string)?.trim() ?? "",
        nome_organizacao: (formData.get("nome_organizacao") as string)?.trim() ?? "",
        cnpj: (formData.get("cnpj") as string)?.trim() ?? "",
        endereco_organizacao: (formData.get("endereco_organizacao") as string)?.trim() ?? "",
        cidade: (formData.get("cidade") as string)?.trim() ?? "",
        estado: (formData.get("estado") as string)?.trim() ?? "",
        email_organizacao: (formData.get("email_organizacao") as string)?.trim() || null,
        data_encerramento: (formData.get("data_encerramento") as string)?.trim() || null,
        template_termo: (formData.get("template_termo") as string)?.trim() || null,
        font_size: parseInt((formData.get("font_size") as string) || "12", 10) || 12,
        line_spacing: parseInt((formData.get("line_spacing") as string) || "16", 10) || 16,
        justificacao: (formData.get("justificacao") as string) === "on",
        altura_cabecalho: parseInt((formData.get("altura_cabecalho") as string) || "70", 10) || 70,
        altura_rodape: parseInt((formData.get("altura_rodape") as string) || "50", 10) || 50,
        template_reembolso: (formData.get("template_reembolso") as string)?.trim() || null,
        nome_diretora_financeira: (formData.get("nome_diretora_financeira") as string)?.trim() || null,
        cpf_diretora_financeira: (formData.get("cpf_diretora_financeira") as string)?.trim() || null,
        cargo_diretora: (formData.get("cargo_diretora") as string)?.trim() || null,
      });
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="nome_presidente">Nome completo do presidente</Label>
          <Input
            id="nome_presidente"
            name="nome_presidente"
            defaultValue={config?.nome_presidente ?? ""}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cpf_presidente">CPF do presidente</Label>
          <Input
            id="cpf_presidente"
            name="cpf_presidente"
            defaultValue={config?.cpf_presidente ?? ""}
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="nome_organizacao">Nome da organizacao</Label>
          <Input
            id="nome_organizacao"
            name="nome_organizacao"
            defaultValue={config?.nome_organizacao ?? ""}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cnpj">CNPJ</Label>
          <Input
            id="cnpj"
            name="cnpj"
            defaultValue={config?.cnpj ?? ""}
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="endereco_organizacao">Endereco da organizacao</Label>
          <Input
            id="endereco_organizacao"
            name="endereco_organizacao"
            defaultValue={config?.endereco_organizacao ?? ""}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cidade">Cidade</Label>
          <Input
            id="cidade"
            name="cidade"
            defaultValue={config?.cidade ?? ""}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="estado">Estado</Label>
          <Input
            id="estado"
            name="estado"
            defaultValue={config?.estado ?? ""}
            placeholder="UF"
            className="mt-1"
            maxLength={2}
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="email_organizacao">E-mail da organizacao</Label>
          <Input
            id="email_organizacao"
            name="email_organizacao"
            type="email"
            defaultValue={config?.email_organizacao ?? ""}
            placeholder="ex: inteli.jr@inteli.edu.br"
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="data_encerramento">Data de encerramento do termo (ex.: 31/12/2025)</Label>
          <Input
            id="data_encerramento"
            name="data_encerramento"
            defaultValue={config?.data_encerramento ?? ""}
            placeholder="Usado na Clausula 5a do modelo Inteli"
            className="mt-1"
          />
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="mb-3 text-sm font-semibold text-black">Layout do PDF</h3>
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="font_size">Tamanho da fonte (pt)</Label>
            <Input
              id="font_size"
              name="font_size"
              type="number"
              min={8}
              max={18}
              defaultValue={config?.font_size ?? 11}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="line_spacing">Espacamento entre linhas</Label>
            <Input
              id="line_spacing"
              name="line_spacing"
              type="number"
              min={10}
              max={30}
              defaultValue={config?.line_spacing ?? 18}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="altura_cabecalho">Altura imagem cabecalho (pt)</Label>
            <Input
              id="altura_cabecalho"
              name="altura_cabecalho"
              type="number"
              min={0}
              max={200}
              defaultValue={config?.altura_cabecalho ?? 84}
              placeholder="84 = 2,97 cm"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="altura_rodape">Altura imagem rodape (pt)</Label>
            <Input
              id="altura_rodape"
              name="altura_rodape"
              type="number"
              min={0}
              max={150}
              defaultValue={config?.altura_rodape ?? 51}
              placeholder="51 = 1,79 cm"
              className="mt-1"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              type="checkbox"
              id="justificacao"
              name="justificacao"
              defaultChecked={config?.justificacao ?? true}
              className="h-4 w-4 rounded border-black/20 text-primary focus:ring-primary"
            />
            <Label htmlFor="justificacao" className="mb-0">
              Justificar texto (alinhar as margens)
            </Label>
          </div>
        </div>
        <p className="mb-3 text-xs text-black/60">
          Imagens em public/: termo-cabecalho e termo-rodape. Valores em pontos (1 cm ≈ 28 pt). Seus tamanhos: cabecalho 2,97 x 21,55 cm (84 x 611 pt), rodape 1,79 x 6,85 cm (51 x 194 pt).
        </p>
      </div>

      <div className="border-t border-black/10 pt-6">
        <Label htmlFor="template_termo">Template do termo de voluntariado</Label>
        <p className="mt-1 mb-2 text-xs text-black/60">
          Deixe em branco para o modelo padrao. Variaveis: {"{{NOME_PRESIDENTE}}"}, {"{{CPF_PRESIDENTE}}"}, {"{{NOME_ORGANIZACAO}}"}, {"{{CNPJ}}"}, {"{{ENDERECO_ORGANIZACAO}}"}, {"{{CIDADE}}"}, {"{{ESTADO}}"}, {"{{EMAIL_ORGANIZACAO}}"}, {"{{DATA_ENCERRAMENTO}}"}. Membro: {"{{NOME_MEMBRO}}"}, {"{{CPF_MEMBRO}}"}, {"{{RG_MEMBRO}}"}, {"{{EMAIL_MEMBRO}}"}, {"{{DATA_NASCIMENTO}}"}, {"{{ENDERECO_MEMBRO}}"}, {"{{CARGO}}"}, {"{{DATA_ENTRADA}}"}. Data: {"{{DATA_HOJE}}"}. Modelo Inteli completo em /template_termo_inteli.txt
        </p>
        <textarea
          id="template_termo"
          name="template_termo"
          rows={18}
          defaultValue={config?.template_termo ?? ""}
          placeholder="Deixe vazio para o modelo padrao..."
          className="block w-full rounded border border-black/20 bg-white px-3 py-2 font-mono text-sm text-black placeholder:text-black/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="mb-3 text-sm font-semibold text-black">Termo de reembolso (diretora financeira)</h3>
        <p className="mb-3 text-xs text-black/60">
          Dados da diretora financeira ou administração que assina a declaração de reembolso.
        </p>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="nome_diretora_financeira">Nome completo da diretora financeira</Label>
            <Input
              id="nome_diretora_financeira"
              name="nome_diretora_financeira"
              defaultValue={config?.nome_diretora_financeira ?? ""}
              placeholder="Ex: Nataly de Souza Cunha"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="cpf_diretora_financeira">CPF da diretora financeira</Label>
            <Input
              id="cpf_diretora_financeira"
              name="cpf_diretora_financeira"
              defaultValue={config?.cpf_diretora_financeira ?? ""}
              placeholder="000.000.000-00"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="cargo_diretora">Cargo</Label>
            <Input
              id="cargo_diretora"
              name="cargo_diretora"
              defaultValue={config?.cargo_diretora ?? "diretora de administração"}
              placeholder="diretora de administração"
              className="mt-1"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <Label htmlFor="template_reembolso">Template do termo de reembolso</Label>
        <p className="mt-1 mb-2 text-xs text-black/60">
          Deixe em branco para o modelo padrão. Variáveis: {"{{NOME_DIRETORA}}"}, {"{{CPF_DIRETORA}}"}, {"{{CARGO_DIRETORA}}"}, {"{{NOME_ORGANIZACAO}}"}, {"{{CNPJ}}"}, {"{{NOME_BENEFICIARIO}}"}, {"{{CPF_BENEFICIARIO}}"}, {"{{VALOR}}"}, {"{{DESCRICAO}}"}, {"{{CIDADE}}"}, {"{{DATA_HOJE}}"}.
        </p>
        <textarea
          id="template_reembolso"
          name="template_reembolso"
          rows={12}
          defaultValue={config?.template_reembolso ?? ""}
          placeholder="Deixe vazio para o modelo padrão..."
          className="block w-full rounded border border-black/20 bg-white px-3 py-2 font-mono text-sm text-black placeholder:text-black/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-green-700" role="status">
          Configuracoes salvas com sucesso.
        </p>
      )}

      <Button type="submit" loading={loading} disabled={loading}>
        Salvar configuracoes
      </Button>
    </form>
  );
}
