"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

interface ExcluirMembroProps {
  membroId: string;
  nome: string;
}

export default function ExcluirMembro({ membroId, nome }: ExcluirMembroProps) {
  const router = useRouter();
  const [confirmando, setConfirmando] = useState(false);
  const [loading, setLoading] = useState(false);

  async function excluir() {
    setLoading(true);
    try {
      const res = await fetch(`/api/membros/${membroId}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/membros");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Erro ao excluir.");
      }
    } finally {
      setLoading(false);
      setConfirmando(false);
    }
  }

  if (confirmando) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-black/80">
          Excluir &quot;{nome}&quot;?
        </span>
        <Button
          variant="danger"
          onClick={excluir}
          loading={loading}
          disabled={loading}
        >
          Confirmar
        </Button>
        <Button
          variant="ghost"
          onClick={() => setConfirmando(false)}
          disabled={loading}
        >
          Cancelar
        </Button>
      </div>
    );
  }

  return (
    <Button variant="ghost" onClick={() => setConfirmando(true)}>
      Excluir
    </Button>
  );
}
