import { notFound } from "next/navigation";
import Link from "next/link";
import { getMembroById } from "@/services/membros";
import { Card, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatDateBR } from "@/utils/format";
import FormMembro from "../FormMembro";
import AcaoTermo from "./AcaoTermo";
import ExcluirMembro from "./ExcluirMembro";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ criado?: string; atualizado?: string; termo?: string }>;
}

export const dynamic = "force-dynamic";

export default async function MembroPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const membro = await getMembroById(id).catch(() => null);
  if (!membro) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-black">{membro.nome}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <AcaoTermo membro={membro} />
          <Link href={`/membros/${id}/editar`}>
            <Button variant="secondary">Editar</Button>
          </Link>
          <ExcluirMembro membroId={membro.id} nome={membro.nome} />
        </div>
      </div>

      {sp.criado && (
        <div className="rounded border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
          Membro cadastrado com sucesso.
          {sp.termo && " Termo de voluntariado gerado e disponivel para download."}
        </div>
      )}
      {sp.atualizado && (
        <div className="rounded border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
          Dados atualizados com sucesso. Clique em Regerar termo para gerar um novo PDF com as informacoes atuais.
        </div>
      )}

      <p className="text-sm text-black/60">
        Para alterar nome, CPF, cargo ou outros dados que aparecem no termo: use Editar abaixo. Depois clique em Regerar termo para gerar um novo documento.
      </p>

      <Card>
        <CardTitle className="mb-4">Dados cadastrais</CardTitle>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-black/60">CPF</dt>
            <dd className="font-medium">{membro.cpf}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">RG</dt>
            <dd className="font-medium">{membro.rg}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">Data de nascimento</dt>
            <dd className="font-medium">{formatDateBR(membro.data_nascimento)}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">Data de entrada</dt>
            <dd className="font-medium">{formatDateBR(membro.data_entrada)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-black/60">Endereco</dt>
            <dd className="font-medium">{membro.endereco}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">Telefone</dt>
            <dd className="font-medium">{membro.telefone}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">E-mail</dt>
            <dd className="font-medium">{membro.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">Cargo</dt>
            <dd className="font-medium">{membro.cargo}</dd>
          </div>
          <div>
            <dt className="text-sm text-black/60">Status</dt>
            <dd className="font-medium capitalize">{membro.status}</dd>
          </div>
          {membro.observacoes && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-black/60">Observacoes</dt>
              <dd className="font-medium">{membro.observacoes}</dd>
            </div>
          )}
        </dl>
      </Card>
    </div>
  );
}
