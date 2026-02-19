"use server";

import { redirect } from "next/navigation";
import { createMembro, updateMembro } from "@/services/membros";
import type { MembroInsert, MembroUpdate } from "@/types";

export async function criarMembro(formData: FormData) {
  const gerarTermo = formData.get("gerar_termo") === "on";
  const payload: MembroInsert = {
    nome: (formData.get("nome") as string)?.trim() ?? "",
    cpf: (formData.get("cpf") as string)?.trim() ?? "",
    rg: (formData.get("rg") as string)?.trim() ?? "",
    data_nascimento: (formData.get("data_nascimento") as string) ?? "",
    endereco: (formData.get("endereco") as string)?.trim() ?? "",
    telefone: (formData.get("telefone") as string)?.trim() ?? "",
    email: (formData.get("email") as string)?.trim() ?? "",
    cargo: (formData.get("cargo") as string)?.trim() ?? "",
    data_entrada: (formData.get("data_entrada") as string) ?? "",
    status: (formData.get("status") as "ativo" | "inativo") ?? "ativo",
    observacoes: (formData.get("observacoes") as string)?.trim() || null,
  };

  const membro = await createMembro(payload);
  if (gerarTermo) {
    return { id: membro.id, gerarTermo: true };
  }
  redirect(`/membros/${membro.id}?criado=1`);
}

export async function atualizarMembro(id: string, formData: FormData) {
  const payload: MembroUpdate = {
    nome: (formData.get("nome") as string)?.trim(),
    cpf: (formData.get("cpf") as string)?.trim(),
    rg: (formData.get("rg") as string)?.trim(),
    data_nascimento: formData.get("data_nascimento") as string,
    endereco: (formData.get("endereco") as string)?.trim(),
    telefone: (formData.get("telefone") as string)?.trim(),
    email: (formData.get("email") as string)?.trim(),
    cargo: (formData.get("cargo") as string)?.trim(),
    data_entrada: formData.get("data_entrada") as string,
    status: formData.get("status") as "ativo" | "inativo",
    observacoes: (formData.get("observacoes") as string)?.trim() || null,
  };

  await updateMembro(id, payload);
  redirect(`/membros/${id}?atualizado=1`);
}
