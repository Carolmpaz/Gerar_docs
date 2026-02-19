import { NextResponse } from "next/server";
import { getConfiguracoes } from "@/services/configuracoes";
import { generateTermoReembolso } from "@/utils/pdf";
import type { Reembolso } from "@/types";
import { slugNome } from "@/utils/format";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Reembolso;
    const { nome, cpf, valor, descricao, data } = body;
    if (!nome || !cpf) {
      return NextResponse.json({ error: "Nome e CPF são obrigatórios." }, { status: 400 });
    }

    const config = await getConfiguracoes();
    const reembolso: Reembolso = {
      nome: nome.trim(),
      cpf: String(cpf).trim(),
      valor: valor ? String(valor).trim() : "0,00",
      descricao: descricao ? String(descricao).trim() : "",
      data: data || new Date().toISOString().slice(0, 10),
    };

    const pdfBytes = await generateTermoReembolso(reembolso, config);
    const fileName = `termo_reembolso_${slugNome(nome)}.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (e) {
    console.error("POST /api/termo-reembolso", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao gerar termo de reembolso." },
      { status: 500 }
    );
  }
}
