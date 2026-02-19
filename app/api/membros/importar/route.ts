import { NextResponse } from "next/server";
import { createMembro } from "@/services/membros";
import type { MembroInsert } from "@/types";

/** Mapeamento: coluna do Excel -> campo do banco */
export type ColumnMapping = Partial<
  Record<"nome" | "cpf" | "rg" | "email" | "endereco" | "cargo" | "data_entrada" | "status" | "data_nascimento" | "telefone" | "observacoes" | "ra" | "categoria" | "situacao_portal_bj" | "situacao_termo", string>
>;

interface ImportBody {
  mapping: ColumnMapping;
  rows: Record<string, string>[];
}

function normalizarData(val: string): string | null {
  const s = String(val || "").trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const [d, m, y] = s.split("/");
    return `${y}-${m}-${d}`;
  }
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(s)) {
    const [d, m, y] = s.split("/");
    return `20${y}-${m}-${d}`;
  }
  const excelSerial = parseFloat(s);
  if (!isNaN(excelSerial) && excelSerial >= 1 && excelSerial <= 2958465) {
    const d = new Date((excelSerial - 25569) * 86400 * 1000);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  const num = Date.parse(s);
  if (!isNaN(num)) return new Date(num).toISOString().slice(0, 10);
  return null;
}

function normalizarStatus(val: string): "ativo" | "inativo" {
  const v = String(val || "").toLowerCase();
  if (v.includes("inativ") || v === "não" || v === "nao") return "inativo";
  return "ativo";
}

export async function POST(req: Request) {
  try {
    const body: ImportBody = await req.json();
    const { mapping, rows } = body;
    if (!mapping || !Array.isArray(rows)) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const required = ["nome", "cpf"];
    for (const k of required) {
      const col = mapping[k as keyof ColumnMapping];
      if (!col) {
        return NextResponse.json({ error: `Mapeamento obrigatório: ${k}` }, { status: 400 });
      }
    }

    // Normaliza chave para busca: minúsculas, sem espaços extras
    const norm = (s: string) => String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();
    const headerKeys = rows[0] ? Object.keys(rows[0]) : [];

    const getVal = (row: Record<string, string>, field: string): string => {
      const col = mapping[field as keyof ColumnMapping];
      if (!col) return "";
      let val = row[col];
      if (val !== undefined && val !== null && String(val).trim() !== "") return String(val).trim();
      const colNorm = norm(col);
      const actualKey = Object.keys(row).find((k) => norm(k) === colNorm);
      return actualKey ? String(row[actualKey] ?? "").trim() : "";
    };

    const isRowEmpty = (row: Record<string, string>): boolean =>
      Object.values(row).every((v) => String(v ?? "").trim() === "");

    const membros: MembroInsert[] = [];
    const erros: { linha: number; msg: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (isRowEmpty(row)) continue;
      const nome = getVal(row, "nome");
      const cpf = getVal(row, "cpf");
      if (!nome || !cpf) {
        erros.push({ linha: i + 2, msg: "Nome e CPF são obrigatórios." });
        continue;
      }

      const dataEntrada = normalizarData(getVal(row, "data_entrada")) ?? new Date().toISOString().slice(0, 10);
      const dataNascimento = normalizarData(getVal(row, "data_nascimento")) ?? "1990-01-01";
      const extra: string[] = [];
      const ra = getVal(row, "ra");
      const categoria = getVal(row, "categoria");
      const situacaoPortal = getVal(row, "situacao_portal_bj");
      const situacaoTermo = getVal(row, "situacao_termo");
      if (ra) extra.push(`RA: ${ra}`);
      if (categoria) extra.push(`Categoria: ${categoria}`);
      if (situacaoPortal) extra.push(`Situação Portal BJ: ${situacaoPortal}`);
      if (situacaoTermo) extra.push(`Situação Termo: ${situacaoTermo}`);
      const obsMap = getVal(row, "observacoes");
      if (obsMap) extra.push(obsMap);
      const observacoes = extra.length ? extra.join(" | ") : null;

      const payload: MembroInsert = {
        nome,
        cpf: cpf.replace(/\D/g, ""),
        rg: getVal(row, "rg") || "Não informado",
        data_nascimento: dataNascimento,
        endereco: getVal(row, "endereco") || "Não informado",
        telefone: getVal(row, "telefone") || "",
        email: getVal(row, "email") || "",
        cargo: getVal(row, "cargo") || "Membro",
        data_entrada: dataEntrada,
        status: normalizarStatus(getVal(row, "status")),
        observacoes,
      };
      membros.push(payload);
    }

    const inseridos: string[] = [];
    for (let idx = 0; idx < membros.length; idx++) {
      try {
        const created = await createMembro(membros[idx]);
        inseridos.push(created.id);
      } catch (e: unknown) {
        let msg = "Erro ao inserir.";
        if (e && typeof e === "object") {
          const err = e as { message?: string; details?: string; hint?: string };
          msg = [err.message, err.details, err.hint].filter(Boolean).join(" — ") || msg;
        } else if (e instanceof Error) {
          msg = e.message;
        }
        erros.push({ linha: idx + 2, msg });
      }
    }

    return NextResponse.json({
      total: rows.length,
      inseridos: inseridos.length,
      erros: erros.length,
      detalhes: erros,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao importar." },
      { status: 500 }
    );
  }
}
