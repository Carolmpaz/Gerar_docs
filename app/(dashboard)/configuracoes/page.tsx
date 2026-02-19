import { getConfiguracoes } from "@/services/configuracoes";
import { Card, CardTitle } from "@/components/ui/Card";
import FormConfiguracoes from "./FormConfiguracoes";

export const dynamic = "force-dynamic";

export default async function ConfiguracoesPage() {
  const config = await getConfiguracoes();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-black">Configuracoes</h1>
      <p className="text-sm text-black/70">
        Dados do presidente e da organizacao utilizados no termo de voluntariado. Altere aqui nome, CPF, nome da organizacao, CNPJ, endereco etc. Apos salvar, gere novamente o termo do membro (Regerar termo na ficha do membro) para o PDF usar os dados atualizados.
      </p>
      <Card>
        <CardTitle className="mb-4">Dados do presidente e organizacao</CardTitle>
        <FormConfiguracoes config={config} />
      </Card>
    </div>
  );
}
