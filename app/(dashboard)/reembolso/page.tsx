"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import Select from "@/components/ui/Select";
import Link from "next/link";
import type { Membro } from "@/types";

function formatWhatsAppNumber(telefone: string): string {
  const digits = telefone.replace(/\D/g, "").slice(-11);
  if (digits.length >= 10) return "55" + digits;
  return "";
}

function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] || nome;
}

function buildWhatsAppMessage(nome: string, nomeRemetente: string, valor: string, descricao: string): string {
  const msg = `Oii, ${primeiroNome(nome)}, tudo bem? 
Aqui é a ${primeiroNome(nomeRemetente)}, da Inteli Júnior! 
Nesse mês realizamos um reembolso para você no valor de R$${valor || "[valor]"}, referente ao pagamento do(a) ${descricao || "[descrição]"}, e gostaríamos que você assinasse um termo comprovando esse reembolso, por gentileza!
Dica: é preciso ser Nível Prata para poder assinar. Para resolver isso, é simples, pode-se apenas fazer login no Meu Gov através do login de um banco.
Aqui está o site para fazer as assinaturas
https://www.gov.br/governodigital/pt-br/identidade/assinatura-eletronica 
Qualquer dúvida, estou a disposição!`;
  return encodeURIComponent(msg);
}

export default function TermoReembolsoPage() {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [nomeRemetente, setNomeRemetente] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [telefoneSelecionado, setTelefoneSelecionado] = useState("");
  const [selectedMembroId, setSelectedMembroId] = useState("");
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    valor: "",
    descricao: "",
    data: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    fetch("/api/membros")
      .then((r) => r.json())
      .then((data) => setMembros(Array.isArray(data) ? data : []))
      .catch(() => setMembros([]));
  }, []);

  useEffect(() => {
    fetch("/api/configuracoes")
      .then((r) => r.json())
      .then((data) => setNomeRemetente(data?.nome_diretora_financeira ?? "Inteli Júnior"))
      .catch(() => setNomeRemetente("Inteli Júnior"));
  }, []);

  function handleSelectMembro(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value;
    setSelectedMembroId(id);
    if (!id) {
      setForm((p) => ({ ...p, nome: "", cpf: "" }));
      setTelefoneSelecionado("");
      return;
    }
    const m = membros.find((x) => x.id === id);
    if (m) {
      setForm((p) => ({ ...p, nome: m.nome, cpf: m.cpf }));
      setTelefoneSelecionado(m.telefone ?? "");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/termo-reembolso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao gerar termo");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `termo_reembolso_${form.nome.replace(/\s+/g, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar termo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/dashboard">
          <Button variant="secondary">← Voltar</Button>
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-black">Declaração para Reembolso</h1>
      <p className="text-black/70">
        Preencha os dados para gerar o PDF da declaração de reembolso.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="membro">Selecionar membro (preenche nome e CPF)</Label>
          <Select
            id="membro"
            value={selectedMembroId}
            onChange={handleSelectMembro}
            className="mt-1"
          >
            <option value="">— Digitar manualmente —</option>
            {membros.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="nome">Nome do beneficiário *</Label>
          <Input
            id="nome"
            value={form.nome}
            onChange={(e) => {
              setForm((p) => ({ ...p, nome: e.target.value }));
              if (selectedMembroId) setSelectedMembroId("");
              setTelefoneSelecionado("");
            }}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="cpf">CPF *</Label>
          <Input
            id="cpf"
            value={form.cpf}
            onChange={(e) => {
              setForm((p) => ({ ...p, cpf: e.target.value }));
              if (selectedMembroId) setSelectedMembroId("");
              setTelefoneSelecionado("");
            }}
            required
            placeholder="000.000.000-00"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="valor">Valor (R$)</Label>
          <Input
            id="valor"
            value={form.valor}
            onChange={(e) => setForm((p) => ({ ...p, valor: e.target.value }))}
            placeholder="Ex: 150,00"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="descricao">Descrição das despesas</Label>
          <textarea
            id="descricao"
            value={form.descricao}
            onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value }))}
            rows={3}
            className="mt-1 block w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-black placeholder:text-black/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Descreva as despesas reembolsadas"
          />
        </div>
        <div>
          <Label htmlFor="data">Data</Label>
          <Input
            id="data"
            type="date"
            value={form.data}
            onChange={(e) => setForm((p) => ({ ...p, data: e.target.value }))}
            className="mt-1"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={loading} disabled={loading}>
            Gerar declaração de reembolso
          </Button>
          {telefoneSelecionado && formatWhatsAppNumber(telefoneSelecionado) && (
            <a
              href={`https://wa.me/${formatWhatsAppNumber(telefoneSelecionado)}?text=${buildWhatsAppMessage(form.nome, nomeRemetente, form.valor, form.descricao)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded border border-[#25D366] bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#20bd5a]"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Abrir WhatsApp
            </a>
          )}
        </div>
      </form>
    </div>
  );
}
