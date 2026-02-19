import { createClient } from "@/lib/supabase/server";
import type { Configuracoes, ConfiguracoesInsert } from "@/types";

const TABLE = "configuracoes";
const DEFAULT_ID = "default";

export async function getConfiguracoes(): Promise<Configuracoes | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", DEFAULT_ID).maybeSingle();
  if (error) throw error;
  return data as Configuracoes | null;
}

export async function upsertConfiguracoes(payload: ConfiguracoesInsert) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLE)
    .upsert({ id: DEFAULT_ID, ...payload }, { onConflict: "id" })
    .select()
    .single();
  if (error) throw error;
  return data as Configuracoes;
}
