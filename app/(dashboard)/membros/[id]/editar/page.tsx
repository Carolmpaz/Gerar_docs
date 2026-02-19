import { notFound } from "next/navigation";
import Link from "next/link";
import { getMembroById } from "@/services/membros";
import { Card, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import FormMembro from "../../FormMembro";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export default async function EditarMembroPage({ params }: PageProps) {
  const { id } = await params;
  const membro = await getMembroById(id).catch(() => null);
  if (!membro) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-black">Editar membro</h1>
        <Link href={`/membros/${id}`}>
          <Button variant="ghost">Voltar</Button>
        </Link>
      </div>
      <Card>
        <CardTitle className="mb-4">Dados do membro</CardTitle>
        <FormMembro membro={membro} />
      </Card>
    </div>
  );
}
