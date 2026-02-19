import { Card, CardTitle } from "@/components/ui/Card";
import FormMembro from "../FormMembro";

export default function NovoMembroPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-black">Cadastrar novo membro</h1>
      <Card>
        <CardTitle className="mb-4">Dados do membro</CardTitle>
        <FormMembro />
      </Card>
    </div>
  );
}
