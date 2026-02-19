import { Suspense } from "react";
import Link from "next/link";
import { getMembros, getCargosUnicos } from "@/services/membros";
import { Card, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatDateBR } from "@/utils/format";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import MembrosFilters from "./MembrosFilters";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string; status?: string; cargo?: string }>;
}

export default async function MembrosPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const { data: membros, count } = await getMembros({
    search: params.search,
    status: params.status,
    cargo: params.cargo,
    page,
    pageSize: PAGE_SIZE,
  });
  const cargos = await getCargosUnicos();
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-black">Membros</h1>
        <div className="flex gap-2">
          <Link href="/membros/importar">
            <Button variant="secondary">Importar em massa</Button>
          </Link>
          <Link href="/membros/novo">
            <Button>Cadastrar novo membro</Button>
          </Link>
        </div>
      </div>

      <MembrosFilters cargos={cargos} />

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 bg-black/5 text-black/80">
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Cargo</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Entrada</th>
                <th className="px-4 py-3 font-medium">Termo</th>
                <th className="px-4 py-3 text-right font-medium">Acoes</th>
              </tr>
            </thead>
            <tbody>
              <Suspense
                fallback={
                  <>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <TableRowSkeleton key={i} cols={6} />
                    ))}
                  </>
                }
              >
                {membros.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-black/60">
                      Nenhum membro encontrado.
                    </td>
                  </tr>
                ) : (
                  membros.map((m) => (
                    <tr key={m.id} className="border-b border-black/5 hover:bg-black/[0.02]">
                      <td className="px-4 py-3">
                        <Link
                          href={`/membros/${m.id}`}
                          className="text-primary hover:underline"
                        >
                          {m.nome}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{m.cargo}</td>
                      <td className="px-4 py-3 capitalize">{m.status}</td>
                      <td className="px-4 py-3">{formatDateBR(m.data_entrada)}</td>
                      <td className="px-4 py-3">
                        {m.termo_url ? (
                          <a
                            href={m.termo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            Baixar
                          </a>
                        ) : (
                          <span className="text-black/50">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/membros/${m.id}`}>
                          <Button variant="ghost">Editar</Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </Suspense>
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-black/10 px-4 py-3">
            <p className="text-sm text-black/60">
              {count} resultado(s) | Pagina {page} de {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/membros?${new URLSearchParams({
                    ...(params.search && { search: params.search }),
                    ...(params.status && { status: params.status }),
                    ...(params.cargo && { cargo: params.cargo }),
                    page: String(page - 1),
                  }).toString()}`}
                >
                  <Button variant="secondary">Anterior</Button>
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/membros?${new URLSearchParams({
                    ...(params.search && { search: params.search }),
                    ...(params.status && { status: params.status }),
                    ...(params.cargo && { cargo: params.cargo }),
                    page: String(page + 1),
                  }).toString()}`}
                >
                  <Button variant="secondary">Proxima</Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
