"use server";

import { upsertConfiguracoes } from "@/services/configuracoes";
import type { ConfiguracoesInsert } from "@/types";

export async function salvarConfiguracoes(data: ConfiguracoesInsert) {
  return await upsertConfiguracoes(data);
}
