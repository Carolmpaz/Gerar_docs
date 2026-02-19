import { createClient } from "@/lib/supabase/server";
import type { Membro, MembroInsert, MembroUpdate } from "@/types";

const TABLE = "membros";

export async function getMembros(options?: {
  search?: string;
  status?: string;
  cargo?: string;
  page?: number;
  pageSize?: number;
}) {
  const supabase = await createClient();
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from(TABLE)
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (options?.search?.trim()) {
    query = query.ilike("nome", `%${options.search.trim()}%`);
  }
  if (options?.status) query = query.eq("status", options.status);
  if (options?.cargo?.trim()) query = query.eq("cargo", options.cargo.trim());

  const { data, error, count } = await query.range(from, to);
  if (error) throw error;
  return { data: (data ?? []) as Membro[], count: count ?? 0 };
}

export async function getMembroById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).single();
  if (error) throw error;
  return data as Membro;
}

export async function getUltimosMembros(limit = 5) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Membro[];
}

export async function getTotaisMembros() {
  const supabase = await createClient();
  const { count: total, error: e1 } = await supabase.from(TABLE).select("*", { count: "exact", head: true });
  if (e1) throw e1;
  const { count: ativos, error: e2 } = await supabase.from(TABLE).select("*", { count: "exact", head: true }).eq("status", "ativo");
  if (e2) throw e2;
  const { count: inativos, error: e3 } = await supabase.from(TABLE).select("*", { count: "exact", head: true }).eq("status", "inativo");
  if (e3) throw e3;
  return { total: total ?? 0, ativos: ativos ?? 0, inativos: inativos ?? 0 };
}

export async function getCargosUnicos(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from(TABLE).select("cargo").not("cargo", "is", null);
  if (error) throw error;
  const cargos = [...new Set((data ?? []).map((r) => r.cargo).filter(Boolean))];
  return cargos.sort();
}

export async function createMembro(payload: MembroInsert) {
  const supabase = await createClient();
  const { data, error } = await supabase.from(TABLE).insert(payload).select().single();
  if (error) throw error;
  return data as Membro;
}

export async function updateMembro(id: string, payload: MembroUpdate) {
  const supabase = await createClient();
  const { data, error } = await supabase.from(TABLE).update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data as Membro;
}

export async function updateMembroTermoUrl(id: string, termoUrl: string) {
  return updateMembro(id, { termo_url: termoUrl });
}

export async function deleteMembro(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}
