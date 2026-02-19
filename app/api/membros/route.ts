import { NextResponse } from "next/server";
import { getMembros } from "@/services/membros";

export async function GET() {
  try {
    const { data } = await getMembros({ pageSize: 500 });
    return NextResponse.json(data);
  } catch (e) {
    console.error("GET /api/membros", e);
    return NextResponse.json({ error: "Erro ao listar membros" }, { status: 500 });
  }
}
