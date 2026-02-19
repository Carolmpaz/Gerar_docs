"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ColumnMapping } from "@/app/api/membros/importar/route";
import Button from "@/components/ui/Button";
import Label from "@/components/ui/Label";
import Select from "@/components/ui/Select";

const CAMPOS: { key: keyof ColumnMapping; label: string; obrigatorio?: boolean }[] = [
  { key: "nome", label: "Nome", obrigatorio: true },
  { key: "cpf", label: "CPF", obrigatorio: true },
  { key: "rg", label: "RG" },
  { key: "email", label: "E-mail" },
  { key: "endereco", label: "Endereço" },
  { key: "cargo", label: "Cargo" },
  { key: "data_entrada", label: "Data de ingresso" },
  { key: "status", label: "Situação" },
  { key: "data_nascimento", label: "Data de nascimento" },
  { key: "telefone", label: "Telefone" },
  { key: "ra", label: "RA" },
  { key: "categoria", label: "Categoria" },
  { key: "situacao_portal_bj", label: "Situação no portal BJ" },
  { key: "situacao_termo", label: "Situação do termo de voluntariado" },
  { key: "observacoes", label: "Observações" },
];

export default function ImportarMembrosPage() {
  const router = useRouter();
  const [step, setStep] = useState<"upload" | "mapping" | "result">("upload");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ total: number; inseridos: number; erros: number; detalhes: { linha: number; msg: string }[] } | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    try {
      const res = await fetch("/api/membros/importar/parse", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao ler arquivo");
      setHeaders(data.headers ?? []);
      setRows(data.rows ?? []);
      setMapping({});
      setStep("mapping");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar arquivo");
    } finally {
      setLoading(false);
    }
  }

  async function handleImport() {
    const nomeCol = mapping.nome;
    const cpfCol = mapping.cpf;
    if (!nomeCol || !cpfCol) {
      setError("Mapeie as colunas Nome e CPF antes de importar.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/membros/importar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mapping, rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao importar");
      setResult(data);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao importar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/membros">
          <Button variant="secondary">← Voltar</Button>
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-black">Cadastrar membros em massa</h1>

      {step === "upload" && (
        <div className="space-y-4">
          <p className="text-black/70">
            Envie uma planilha Excel (.xlsx ou .xls) com os dados dos membros. Na próxima etapa você poderá mapear as colunas do arquivo para os campos do sistema.
          </p>
          <div>
            <Label htmlFor="arquivo">Arquivo Excel</Label>
            <input
              id="arquivo"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFile}
              disabled={loading}
              className="mt-1 block w-full text-sm text-black file:mr-4 file:rounded file:border-0 file:bg-primary file:px-4 file:py-2 file:text-white file:hover:bg-primary/90"
            />
          </div>
        </div>
      )}

      {step === "mapping" && (
        <div className="space-y-4">
          <p className="text-black/70">
            Selecione qual coluna do Excel corresponde a cada campo. Nome e CPF são obrigatórios.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CAMPOS.map(({ key, label, obrigatorio }) => (
              <div key={key}>
                <Label htmlFor={`map-${key}`}>
                  {label} {obrigatorio && <span className="text-red-600">*</span>}
                </Label>
                <Select
                  id={`map-${key}`}
                  value={mapping[key] ?? ""}
                  onChange={(e) =>
                    setMapping((prev) => ({
                      ...prev,
                      [key]: e.target.value || undefined,
                    }))
                  }
                  className="mt-1"
                >
                  <option value="">— Não usar —</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
          </div>
          <p className="text-sm text-black/60">
            {rows.length} linha(s) serão importadas. Prévia das 3 primeiras:
          </p>
          <div className="overflow-x-auto rounded border border-black/10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 bg-black/5">
                  {headers.slice(0, 6).map((h) => (
                    <th key={h} className="px-3 py-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 3).map((row, i) => (
                  <tr key={i} className="border-b border-black/5">
                    {headers.slice(0, 6).map((h) => (
                      <td key={h} className="max-w-[180px] truncate px-3 py-2" title={String(row[h] ?? "")}>
                        {row[h] ?? "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleImport} loading={loading} disabled={loading}>
              Importar {rows.length} membro(s)
            </Button>
            <Button variant="secondary" onClick={() => setStep("upload")} disabled={loading}>
              Escolher outro arquivo
            </Button>
          </div>
        </div>
      )}

      {step === "result" && result && (
        <div className="space-y-4">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="font-medium text-green-800">
              Importação concluída: {result.inseridos} membro(s) cadastrado(s).
            </p>
            {result.erros > 0 && (
              <p className="mt-1 text-sm text-amber-800">
                {result.erros} linha(s) com erro.
              </p>
            )}
          </div>
          {result.detalhes.length > 0 && (
            <div className="rounded border border-black/10">
              <p className="border-b border-black/10 bg-black/5 px-3 py-2 text-sm font-medium">
                Detalhes dos erros
              </p>
              <ul className="max-h-48 overflow-y-auto p-2 text-sm">
                {result.detalhes.map((d, i) => (
                  <li key={i}>
                    Linha {d.linha}: {d.msg}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex gap-2">
            <Link href="/membros">
              <Button>Ver membros</Button>
            </Link>
            <Button variant="secondary" onClick={() => setStep("upload")}>
              Importar outro arquivo
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
