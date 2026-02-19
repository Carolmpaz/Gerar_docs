import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMembroById } from "@/services/membros";
import { getConfiguracoes } from "@/services/configuracoes";
import { generateTermoVoluntariado } from "@/utils/pdf";
import { slugNome } from "@/utils/format";

const BUCKET = "terms";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { membroId } = body as { membroId: string };
    if (!membroId) {
      return NextResponse.json({ error: "membroId obrigatorio" }, { status: 400 });
    }

    const [membro, config] = await Promise.all([
      getMembroById(membroId),
      getConfiguracoes(),
    ]);

    const pdfBytes = await generateTermoVoluntariado(membro, config);
    const fileName = `termo_voluntariado_${slugNome(membro.nome)}.pdf`;

    const supabase = createAdminClient();
    const { data: upload, error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(fileName, pdfBytes, { contentType: "application/pdf", upsert: true });

    if (uploadError) {
      console.error("Upload termo:", uploadError);
      return NextResponse.json({ error: "Falha ao enviar documento. Crie o bucket 'termos' no Storage do Supabase." }, { status: 500 });
    }

    const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(upload.path, 60 * 60 * 24 * 7);
    const publicUrl = signed?.signedUrl ?? upload.path;

    const { error: updateError } = await supabase.from("membros").update({ termo_url: publicUrl }).eq("id", membroId);

    if (updateError) {
      console.error("Update termo_url:", updateError);
      return NextResponse.json({ error: "Falha ao associar documento ao membro" }, { status: 500 });
    }

    return NextResponse.json({ url: publicUrl, fileName });
  } catch (e) {
    console.error("POST /api/termo", e);
    return NextResponse.json({ error: "Erro ao gerar termo" }, { status: 500 });
  }
}
