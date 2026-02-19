import * as XLSX from "xlsx";

export interface ParsedSheet {
  headers: string[];
  rows: Record<string, string>[];
}

const HEADER_HINTS = ["nome", "cpf", "email", "rg", "cargo", "endereco", "endereço", "data", "situacao", "situação", "ra"];

function scoreHeaderRow(cells: unknown[]): number {
  return cells.filter((c) => {
    const s = String(c ?? "").toLowerCase().trim();
    return HEADER_HINTS.some((h) => s.includes(h));
  }).length;
}

/** Lê a primeira planilha do arquivo Excel e retorna cabeçalhos e linhas. */
export function parseExcelFile(buffer: ArrayBuffer, headerRowIndex?: number): ParsedSheet {
  const workbook = XLSX.read(buffer, { type: "array", raw: true });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<string[]>(firstSheet, {
    header: 1,
    defval: "",
  });

  if (!data.length) return { headers: [], rows: [] };

  let headerRowIdx = headerRowIndex ?? 0;
  if (headerRowIndex == null && data.length > 1) {
    let best = 0;
    for (let r = 0; r < Math.min(5, data.length); r++) {
      const row = data[r] as unknown[];
      const score = scoreHeaderRow(row ?? []);
      if (score > best) {
        best = score;
        headerRowIdx = r;
      }
    }
  }

  const firstRow = (data[headerRowIdx] ?? []) as unknown[];
  const seen = new Map<string, number>();
  const rawHeaders = firstRow.map((h, idx) => {
    const base = String(h ?? "").trim() || `Coluna ${idx + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count > 0 ? `${base} (${count + 1})` : base;
  });
  const rows: Record<string, string>[] = [];

  for (let i = headerRowIdx + 1; i < data.length; i++) {
    const rawRow = (data[i] as unknown[]) ?? [];
    const row: Record<string, string> = {};
    rawHeaders.forEach((h, j) => {
      const v = rawRow[j];
      row[h] = v != null && v !== "" ? String(v).trim() : "";
    });
    rows.push(row);
  }

  return { headers: rawHeaders, rows };
}
