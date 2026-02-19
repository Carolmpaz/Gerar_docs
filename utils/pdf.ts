import fs from "fs/promises";
import path from "path";
import { PDFDocument, PDFFont, StandardFonts, rgb } from "pdf-lib";
import { formatCPF, formatDateLongBR } from "@/utils/format";
import type { Membro } from "@/types";
import type { Configuracoes, Reembolso } from "@/types";

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 50;
const INDENT_PARAGRAFO = 24;
const INDENT_SUBPONTO = 20;
const PARAGRAPH_SPACING = 0.35;

function formatDateBR(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("pt-BR");
}

function replacePlaceholders(
  text: string,
  membro: Membro,
  config: Configuracoes | null,
  dataHoje: string
): string {
  const map: Record<string, string> = {
    NOME_PRESIDENTE: config?.nome_presidente ?? "[Nome do Presidente]",
    CPF_PRESIDENTE: config?.cpf_presidente ?? "[CPF]",
    NOME_ORGANIZACAO: config?.nome_organizacao ?? "[Nome da Organizacao]",
    CNPJ: config?.cnpj ?? "[CNPJ]",
    ENDERECO_ORGANIZACAO: config?.endereco_organizacao ?? "[Endereco]",
    CIDADE: config?.cidade ?? "",
    ESTADO: config?.estado ?? "",
    EMAIL_ORGANIZACAO: config?.email_organizacao ?? "",
    DATA_ENCERRAMENTO: config?.data_encerramento ?? "[data de encerramento]",
    NOME_MEMBRO: membro.nome,
    CPF_MEMBRO: membro.cpf,
    RG_MEMBRO: membro.rg,
    EMAIL_MEMBRO: membro.email ?? "",
    DATA_NASCIMENTO: formatDateBR(membro.data_nascimento),
    ENDERECO_MEMBRO: membro.endereco,
    CARGO: membro.cargo,
    DATA_ENTRADA: formatDateBR(membro.data_entrada),
    DATA_HOJE: dataHoje,
  };
  let out = text;
  for (const [key, value] of Object.entries(map)) {
    out = out.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
  }
  return out;
}

function getMaxCharsPerLine(fontSize: number): number {
  return Math.floor(90 * (12 / fontSize));
}

/** Preserva espaços iniciais e aplica o mesmo recuo nas linhas de continuação. */
function wrapLine(line: string, maxChars: number): string[] {
  const leadingMatch = line.match(/^(\s*)/);
  const leadingSpaces = leadingMatch ? leadingMatch[1] : "";
  const trimmed = line.trim();
  if (trimmed.length === 0) return [line];
  if (line.length <= maxChars) return [line];

  const contentMaxChars = Math.max(20, maxChars - leadingSpaces.length);
  const lines: string[] = [];
  let rest = trimmed;
  while (rest.length > 0) {
    if (rest.length <= contentMaxChars) {
      lines.push(leadingSpaces + rest);
      break;
    }
    const chunk = rest.slice(0, contentMaxChars);
    const lastSpace = chunk.lastIndexOf(" ");
    const breakAt = lastSpace > contentMaxChars / 2 ? lastSpace + 1 : contentMaxChars;
    lines.push(leadingSpaces + rest.slice(0, breakAt).trim());
    rest = rest.slice(breakAt).trim();
  }
  return lines;
}

const DEFAULT_TEMPLATE = `TERMO DE VOLUNTARIADO

Pelo presente instrumento, {{NOME_ORGANIZACAO}}, inscrita no CNPJ sob o no {{CNPJ}}, com sede em {{ENDERECO_ORGANIZACAO}}, {{CIDADE}} - {{ESTADO}}, neste ato representada por seu Presidente, {{NOME_PRESIDENTE}}, portador do CPF {{CPF_PRESIDENTE}}, e o(a) voluntario(a) abaixo qualificado(a), celebram o presente TERMO DE VOLUNTARIADO.

DADOS DO VOLUNTARIO(A):
Nome completo: {{NOME_MEMBRO}}
CPF: {{CPF_MEMBRO}}
RG: {{RG_MEMBRO}}
Data de nascimento: {{DATA_NASCIMENTO}}
Endereco: {{ENDERECO_MEMBRO}}
Cargo/funcao: {{CARGO}}
Data de entrada: {{DATA_ENTRADA}}

E por estarem assim justos e contratados, firmam o presente termo em {{DATA_HOJE}}.

_________________________________________
{{NOME_PRESIDENTE}}
Presidente

_________________________________________
{{NOME_MEMBRO}}
Voluntario(a)`;

function getTemplateLines(
  membro: Membro,
  config: Configuracoes | null,
  dataHoje: string,
  fontSize: number
): string[] {
  const raw = (config?.template_termo?.trim() || DEFAULT_TEMPLATE).trim();
  const withValues = replacePlaceholders(raw, membro, config, dataHoje);
  const maxChars = getMaxCharsPerLine(fontSize);
  const allLines: string[] = [];
  for (const line of withValues.split(/\r?\n/)) {
    allLines.push(...wrapLine(line, maxChars));
  }
  return allLines;
}

async function loadImage(
  doc: PDFDocument,
  baseName: string
): Promise<{ image: Awaited<ReturnType<PDFDocument["embedPng"]>>; width: number; height: number } | null> {
  const publicDir = path.join(process.cwd(), "public");
  for (const ext of [".png", ".jpg", ".jpeg"]) {
    const filePath = path.join(publicDir, `${baseName}${ext}`);
    try {
      const bytes = await fs.readFile(filePath);
      const image = ext === ".png" ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      return { image, width: image.width, height: image.height };
    } catch {
      // file not found or invalid
    }
  }
  return null;
}

function shouldJustify(line: string): boolean {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return false;
  if (line.startsWith("_") || line.startsWith("_____")) return false;
  const lower = line.toLowerCase();
  if (lower === "termo de voluntariado" || lower === "presidente" || lower === "voluntario(a)") return false;
  if (/^assinaturas:?$/i.test(line.trim())) return false;
  return true;
}

/** Só justifica se a linha preencher boa parte da largura (evita justificar linhas curtas/últimas). */
function shouldJustifyLine(
  text: string,
  font: PDFFont,
  fontSize: number,
  lineWidth: number
): boolean {
  if (!shouldJustify(text)) return false;
  const words = text.trim().split(/\s+/).filter(Boolean);
  const spaceWidth = font.widthOfTextAtSize(" ", fontSize);
  const totalWidth =
    words.reduce((s, w) => s + font.widthOfTextAtSize(w, fontSize), 0) +
    (words.length - 1) * spaceWidth;
  return totalWidth >= lineWidth * 0.85;
}

/** Retorna a quantidade de espaços iniciais da linha. */
function getLeadingSpaces(line: string): number {
  const m = line.match(/^\s*/);
  return m ? m[0].length : 0;
}

function getLineFormat(line: string): {
  type: "title" | "empty" | "clausula" | "paragrafo_unico" | "subponto" | "signature" | "normal" | "right_align";
  boldPrefix?: string;
  rest?: string;
  indent?: number;
} {
  const t = line.trim();
  if (!t) return { type: "empty" };
  if (t === "Termo de Voluntariado" || t === "TERMO DE VOLUNTARIADO") return { type: "title" };
  const clausulaMatch = t.match(/^(Cláusula\s+\d+ª\.)\s*(.*)$/i);
  if (clausulaMatch) return { type: "clausula", boldPrefix: clausulaMatch[1], rest: clausulaMatch[2] };
  const paragrafoMatch = t.match(/^(Parágrafo único\.)\s*(.*)$/i);
  if (paragrafoMatch)
    return {
      type: "paragrafo_unico",
      boldPrefix: paragrafoMatch[1],
      rest: paragrafoMatch[2],
      indent: INDENT_PARAGRAFO,
    };
  if (/^[a-z]\)\s/.test(t)) return { type: "subponto", indent: INDENT_SUBPONTO };
  if (/^assinaturas:?$/i.test(t) || t.startsWith("__________")) return { type: "signature" };
  // Bloco de assinaturas: só alinhar à direita linhas explícitas
  if (getLeadingSpaces(line) > 50) return { type: "right_align" }; // muitas espaços = bloco de assinatura
  if (/^Por\s+(\S+\s+){0,2}\S+$/.test(t) && t.split(/\s+/).length <= 4) return { type: "right_align" }; // Por Nome (2-4 palavras)
  if (/^[^,]+,\s*\d{1,2}\/\d{1,2}\/\d{2,4}\s*$/.test(t)) return { type: "right_align" }; // Cidade, DD/MM/YYYY
  const wordCount = t.split(/\s+/).filter(Boolean).length;
  if (t.endsWith(",") && t.length < 40 && wordCount <= 3) return { type: "right_align" }; // Nome da organização,
  return { type: "normal" };
}

function drawJustified(
  page: { drawText: (text: string, opts: { x: number; y: number; size: number; font: PDFFont; color: ReturnType<typeof rgb> }) => void },
  text: string,
  x: number,
  y: number,
  fontSize: number,
  font: PDFFont,
  lineWidth: number
): void {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    page.drawText(text, { x, y, size: fontSize, font, color: rgb(0, 0, 0) });
    return;
  }
  const totalWidth = words.reduce((s, w) => s + font.widthOfTextAtSize(w, fontSize), 0);
  const space = (lineWidth - totalWidth) / (words.length - 1);
  let cx = x;
  for (let i = 0; i < words.length; i++) {
    page.drawText(words[i], { x: cx, y, size: fontSize, font, color: rgb(0, 0, 0) });
    cx += font.widthOfTextAtSize(words[i], fontSize) + (i < words.length - 1 ? space : 0);
  }
}

export async function generateTermoVoluntariado(
  membro: Membro,
  config: Configuracoes | null
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = Math.min(18, Math.max(8, config?.font_size ?? 11));
  const lineHeight = Math.min(30, Math.max(10, config?.line_spacing ?? 18));
  const headerHeight = Math.min(200, Math.max(0, config?.altura_cabecalho ?? 84));
  const footerHeight = Math.min(150, Math.max(0, config?.altura_rodape ?? 51));
  const justify = config?.justificacao ?? true;
  const lineWidth = PAGE_WIDTH - 2 * MARGIN;
  const textEndY = MARGIN + footerHeight;
  const dataHoje = formatDateBR(new Date().toISOString());

  const headerImg = await loadImage(doc, "termo-cabecalho");
  const footerImg = await loadImage(doc, "termo-rodape");

  const actualHeaderHeight = headerImg
    ? headerImg.height * (PAGE_WIDTH / headerImg.width)
    : headerHeight;
  const effectiveTextStartY = PAGE_HEIGHT - MARGIN - Math.max(headerHeight, actualHeaderHeight);

  const lines = getTemplateLines(membro, config, dataHoje, fontSize);
  const linesPerPage = Math.floor((effectiveTextStartY - textEndY) / lineHeight);
  const pageChunks: string[][] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pageChunks.push(lines.slice(i, i + linesPerPage));
  }
  if (pageChunks.length === 0) pageChunks.push([]);

  const firstPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let inParagrafoUnicoBlock = false;

  for (let p = 0; p < pageChunks.length; p++) {
    const page = p === 0 ? firstPage : doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let y = effectiveTextStartY;

    if (headerImg) {
      const scale = PAGE_WIDTH / headerImg.width;
      const w = PAGE_WIDTH;
      const h = headerImg.height * scale;
      page.drawImage(headerImg.image, {
        x: 0,
        y: PAGE_HEIGHT - h,
        width: w,
        height: h,
      });
    }

    const spaceWidth = font.widthOfTextAtSize(" ", fontSize);
    let lineIndex = p * linesPerPage;
    for (const line of pageChunks[p]) {
      const fmt = getLineFormat(line);
      const leadingSpaceCount = getLeadingSpaces(line);
      const leadingIndent = leadingSpaceCount * spaceWidth;
      // Indentação: prioriza espaços do template, senão usa formato (cláusula, subponto, etc.)
      const useIndent =
        leadingIndent ||
        (fmt.indent ??
          (fmt.type === "normal" && inParagrafoUnicoBlock ? INDENT_PARAGRAFO : 0));
      const baseX = MARGIN + useIndent;
      const effLineWidth = lineWidth - useIndent;

      if (fmt.type === "empty") {
        inParagrafoUnicoBlock = false;
        y -= lineHeight * PARAGRAPH_SPACING;
        lineIndex++;
        continue;
      }

      if (fmt.type === "title") {
        inParagrafoUnicoBlock = false;
        const titleSize = fontSize + 2;
        const textWidth = fontBold.widthOfTextAtSize(line.trim(), titleSize);
        page.drawText(line.trim(), {
          x: (PAGE_WIDTH - textWidth) / 2,
          y,
          size: titleSize,
          font: fontBold,
          color: rgb(0, 0, 0),
        });
      } else if (fmt.type === "clausula" && fmt.boldPrefix && fmt.rest !== undefined) {
        inParagrafoUnicoBlock = false;
        const boldW = fontBold.widthOfTextAtSize(fmt.boldPrefix, fontSize);
        const spaceW = font.widthOfTextAtSize(" ", fontSize);
        page.drawText(fmt.boldPrefix, { x: baseX, y, size: fontSize, font: fontBold, color: rgb(0, 0, 0) });
        if (fmt.rest) {
          const restX = baseX + boldW + spaceW;
          const restWidth = effLineWidth - boldW - spaceW;
          if (justify && shouldJustifyLine(fmt.rest, font, fontSize, restWidth)) {
            drawJustified(page, fmt.rest, restX, y, fontSize, font, restWidth);
          } else {
            page.drawText(fmt.rest, { x: restX, y, size: fontSize, font, color: rgb(0, 0, 0) });
          }
        }
      } else if (fmt.type === "paragrafo_unico" && fmt.boldPrefix && fmt.rest !== undefined) {
        inParagrafoUnicoBlock = true;
        const boldW = fontBold.widthOfTextAtSize(fmt.boldPrefix, fontSize);
        const spaceW = font.widthOfTextAtSize(" ", fontSize);
        page.drawText(fmt.boldPrefix, { x: baseX, y, size: fontSize, font: fontBold, color: rgb(0, 0, 0) });
        if (fmt.rest) {
          const restX = baseX + boldW + spaceW;
          const restWidth = effLineWidth - boldW - spaceW;
          if (justify && shouldJustifyLine(fmt.rest, font, fontSize, restWidth)) {
            drawJustified(page, fmt.rest, restX, y, fontSize, font, restWidth);
          } else {
            page.drawText(fmt.rest, { x: restX, y, size: fontSize, font, color: rgb(0, 0, 0) });
          }
        }
      } else if (fmt.type === "right_align") {
        inParagrafoUnicoBlock = false;
        const content = line.trim();
        const textW = font.widthOfTextAtSize(content, fontSize);
        page.drawText(content, {
          x: PAGE_WIDTH - MARGIN - textW,
          y,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        });
      } else if (fmt.type === "subponto" || fmt.type === "signature") {
        inParagrafoUnicoBlock = false;
        page.drawText(line.trim(), { x: baseX, y, size: fontSize, font, color: rgb(0, 0, 0) });
      } else if (justify && shouldJustifyLine(line, font, fontSize, effLineWidth)) {
        drawJustified(page, line.trim(), baseX, y, fontSize, font, effLineWidth);
      } else {
        page.drawText(line.trim(), { x: baseX, y, size: fontSize, font, color: rgb(0, 0, 0) });
      }

      y -= lineHeight;
      lineIndex++;
    }

    if (footerImg && footerHeight > 0) {
      const scale = Math.min(
        (PAGE_WIDTH - 2 * MARGIN) / footerImg.width,
        footerHeight / footerImg.height
      );
      const w = footerImg.width * scale;
      const h = footerImg.height * scale;
      page.drawImage(footerImg.image, {
        x: 0,
        y: 15,
        width: w,
        height: h,
      });
    }
  }

  const pdfBytes = await doc.save();
  return pdfBytes;
}

const DEFAULT_TEMPLATE_REEMBOLSO = `DECLARAÇÃO PARA REEMBOLSO

Eu, {{NOME_DIRETORA}}, CPF nº {{CPF_DIRETORA}}, {{CARGO_DIRETORA}} da empresa júnior {{NOME_ORGANIZACAO}}, CNPJ nº {{CNPJ}}, venho, por meio desta, declarar o reembolso/ressarcimento no valor total de R$ {{VALOR}}, pelas seguintes atividades/serviços prestados:
{{VALOR}} pago à {{NOME_BENEFICIARIO}}, CPF Nº {{CPF_BENEFICIARIO}}, o qual declara a impossibilidade de emissão de nota fiscal de tal valor para fins fiscais e assina ciência para comprovação do recebimento do valor em questão.

{{CIDADE}}, {{DATA_HOJE}}


_______________________________________
{{NOME_DIRETORA}}


___________________________________________________
{{NOME_BENEFICIARIO}}`;

function replacePlaceholdersReembolso(
  text: string,
  reembolso: Reembolso,
  config: Configuracoes | null,
  dataHoje: string
): string {
  const hojeIso = new Date().toISOString().slice(0, 10);
  const map: Record<string, string> = {
    NOME_DIRETORA: config?.nome_diretora_financeira ?? config?.nome_presidente ?? "[Nome da Diretora]",
    CPF_DIRETORA: config?.cpf_diretora_financeira ?? config?.cpf_presidente ?? "[CPF]",
    CARGO_DIRETORA: config?.cargo_diretora ?? "diretora de administração",
    NOME_ORGANIZACAO: config?.nome_organizacao ?? "[Nome da Organização]",
    CNPJ: config?.cnpj ?? "[CNPJ]",
    ENDERECO_ORGANIZACAO: config?.endereco_organizacao ?? "[Endereço]",
    CIDADE: config?.cidade ?? "",
    ESTADO: config?.estado ?? "",
    NOME_BENEFICIARIO: reembolso.nome,
    CPF_BENEFICIARIO: formatCPF(reembolso.cpf.replace(/\D/g, "")),
    DESCRICAO: reembolso.descricao,
    VALOR: reembolso.valor || "0,00",
    DATA: formatDateBR(reembolso.data),
    DATA_HOJE: formatDateLongBR(hojeIso),
  };
  let out = text;
  for (const [key, value] of Object.entries(map)) {
    out = out.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
  }
  return out;
}

export async function generateTermoReembolso(
  reembolso: Reembolso,
  config: Configuracoes | null
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = 11;
  const lineHeight = 18;
  const headerHeight = 84;
  const footerHeight = 51;
  const lineWidth = PAGE_WIDTH - 2 * MARGIN;
  const textStartY = PAGE_HEIGHT - MARGIN - headerHeight;
  const dataHoje = formatDateBR(new Date().toISOString());

  const raw = (config?.template_reembolso?.trim() || DEFAULT_TEMPLATE_REEMBOLSO).trim();
  const content = replacePlaceholdersReembolso(raw, reembolso, config, dataHoje);
  const maxChars = getMaxCharsPerLine(fontSize);
  const lines: string[] = [];
  for (const line of content.split(/\r?\n/)) {
    lines.push(...wrapLine(line, maxChars));
  }

  const headerImg = await loadImage(doc, "termo-cabecalho");
  const footerImg = await loadImage(doc, "termo-rodape");

  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = textStartY;

  if (headerImg) {
    const scale = PAGE_WIDTH / headerImg.width;
    const h = headerImg.height * scale;
    page.drawImage(headerImg.image, { x: 0, y: PAGE_HEIGHT - h, width: PAGE_WIDTH, height: h });
  }

  let inSignatureBlock = false;
  for (const line of lines) {
    const t = line.trim();
    if (!t) {
      y -= lineHeight * 0.5;
      continue;
    }
    if (t.startsWith("_")) inSignatureBlock = true;
    if (t === "DECLARAÇÃO PARA REEMBOLSO" || t === "Termo de Reembolso" || t === "TERMO DE REEMBOLSO") {
      const w = fontBold.widthOfTextAtSize(t, fontSize + 2);
      page.drawText(t, {
        x: (PAGE_WIDTH - w) / 2,
        y,
        size: fontSize + 2,
        font: fontBold,
        color: rgb(0, 0, 0),
      });
    } else if (inSignatureBlock) {
      const w = font.widthOfTextAtSize(t, fontSize);
      page.drawText(t, { x: (PAGE_WIDTH - w) / 2, y, size: fontSize, font, color: rgb(0, 0, 0) });
    } else if (shouldJustifyLine(t, font, fontSize, lineWidth)) {
      drawJustified(page, t, MARGIN, y, fontSize, font, lineWidth);
    } else {
      page.drawText(t, { x: MARGIN, y, size: fontSize, font, color: rgb(0, 0, 0) });
    }
    y -= lineHeight;
  }

  if (footerImg) {
    const scale = Math.min(
      (PAGE_WIDTH - 2 * MARGIN) / footerImg.width,
      footerHeight / footerImg.height
    );
    const w = footerImg.width * scale;
    const h = footerImg.height * scale;
    page.drawImage(footerImg.image, { x: 0, y: 15, width: w, height: h });
  }

  return doc.save();
}
