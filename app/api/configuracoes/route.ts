import { NextResponse } from "next/server";
import { getConfiguracoes } from "@/services/configuracoes";

export async function GET() {
  try {
    const config = await getConfiguracoes();
    return NextResponse.json(config ?? {});
  } catch (err) {
    return NextResponse.json({ error: "Erro ao buscar configurações" }, { status: 500 });
  }
}
