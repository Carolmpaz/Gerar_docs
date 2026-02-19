"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Membro } from "@/types";
import { criarMembro } from "./actions";
import Input from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

interface FormMembroProps {
  membro?: Membro | null;
}

export default function FormMembro({ membro }: FormMembroProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEdit = !!membro;

  async function handleSubmit(formData: FormData) {
    setError("");
    setLoading(true);
    try {
      if (isEdit) {
        const { atualizarMembro } = await import("./actions");
        await atualizarMembro(membro.id, formData);
      } else {
        const result = await criarMembro(formData);
        if (result && "gerarTermo" in result && result.gerarTermo) {
          const res = await fetch("/api/termo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ membroId: result.id }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            setError(data.error ?? "Membro salvo, mas falha ao gerar termo.");
            setLoading(false);
            router.push(`/membros/${result.id}`);
            router.refresh();
            return;
          }
          router.push(`/membros/${result.id}?criado=1&termo=1`);
          router.refresh();
          return;
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar.");
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="nome">Nome completo</Label>
          <Input
            id="nome"
            name="nome"
            defaultValue={membro?.nome}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cpf">CPF</Label>
          <Input
            id="cpf"
            name="cpf"
            defaultValue={membro?.cpf}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="rg">RG</Label>
          <Input id="rg" name="rg" defaultValue={membro?.rg} required className="mt-1" />
        </div>
        <div>
          <Label htmlFor="data_nascimento">Data de nascimento</Label>
          <Input
            id="data_nascimento"
            name="data_nascimento"
            type="date"
            defaultValue={membro?.data_nascimento?.slice(0, 10)}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="data_entrada">Data de entrada</Label>
          <Input
            id="data_entrada"
            name="data_entrada"
            type="date"
            defaultValue={membro?.data_entrada?.slice(0, 10)}
            required
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="endereco">Endereco completo</Label>
          <Input
            id="endereco"
            name="endereco"
            defaultValue={membro?.endereco}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="telefone">Telefone</Label>
          <Input
            id="telefone"
            name="telefone"
            type="tel"
            defaultValue={membro?.telefone}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={membro?.email}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cargo">Cargo</Label>
          <Input
            id="cargo"
            name="cargo"
            defaultValue={membro?.cargo}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select
            id="status"
            name="status"
            defaultValue={membro?.status ?? "ativo"}
            className="mt-1"
          >
            <option value="ativo">Ativo</option>
            <option value="inativo">Inativo</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="observacoes">Observacoes</Label>
          <textarea
            id="observacoes"
            name="observacoes"
            rows={3}
            defaultValue={membro?.observacoes ?? ""}
            className="mt-1 block w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-black placeholder:text-black/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {!isEdit && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="gerar_termo"
            name="gerar_termo"
            className="h-4 w-4 rounded border-black/20 text-primary focus:ring-primary"
          />
          <Label htmlFor="gerar_termo" className="mb-0">
            Gerar termo de voluntariado automaticamente
          </Label>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" loading={loading} disabled={loading}>
          {isEdit ? "Salvar alteracoes" : "Cadastrar membro"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={loading}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
