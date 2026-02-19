import { NextResponse } from "next/server";
import { parseExcelFile } from "@/lib/parseExcel";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Arquivo não enviado." }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const result = parseExcelFile(buffer);
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro ao ler arquivo Excel." },
      { status: 500 }
    );
  }
}
