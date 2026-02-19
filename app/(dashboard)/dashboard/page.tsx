import Link from "next/link";
import { getTotaisMembros, getUltimosMembros } from "@/services/membros";
import { Card, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatDateBR } from "@/utils/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [totais, ultimos] = await Promise.all([
    getTotaisMembros(),
    getUltimosMembros(5),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-black">Dashboard</h1>
        <Link href="/membros/novo">
          <Button>Cadastrar novo membro</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardTitle className="mb-1 text-black/70">Total de membros</CardTitle>
          <p className="text-2xl font-semibold text-black">{totais.total}</p>
        </Card>
        <Card>
          <CardTitle className="mb-1 text-black/70">Membros ativos</CardTitle>
          <p className="text-2xl font-semibold text-black">{totais.ativos}</p>
        </Card>
        <Card>
          <CardTitle className="mb-1 text-black/70">Membros inativos</CardTitle>
          <p className="text-2xl font-semibold text-black">{totais.inativos}</p>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between border-b border-black/10 pb-3">
          <CardTitle>Ultimos membros cadastrados</CardTitle>
          <Link href="/membros">
            <Button variant="ghost">Ver todos</Button>
          </Link>
        </div>
        {ultimos.length === 0 ? (
          <p className="py-6 text-sm text-black/60">Nenhum membro cadastrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 text-black/70">
                  <th className="pb-2 pr-4 font-medium">Nome</th>
                  <th className="pb-2 pr-4 font-medium">Cargo</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 font-medium">Entrada</th>
                </tr>
              </thead>
              <tbody>
                {ultimos.map((m) => (
                  <tr key={m.id} className="border-b border-black/5">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/membros/${m.id}`}
                        className="text-primary hover:underline"
                      >
                        {m.nome}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{m.cargo}</td>
                    <td className="py-3 pr-4 capitalize">{m.status}</td>
                    <td className="py-3">{formatDateBR(m.data_entrada)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
