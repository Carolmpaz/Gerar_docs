"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Membro } from "@/types";
import Button from "@/components/ui/Button";

interface AcaoTermoProps {
  membro: Membro;
}

export default function AcaoTermo({ membro }: AcaoTermoProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function regerar() {
    setLoading(true);
    try {
      const res = await fetch("/api/termo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ membroId: membro.id }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  if (membro.termo_url) {
    return (
      <>
        <a
          href={membro.termo_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded border border-primary bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Baixar termo
        </a>
        <Button
          variant="secondary"
          onClick={regerar}
          loading={loading}
          disabled={loading}
        >
          Regerar termo
        </Button>
      </>
    );
  }

  return (
    <Button
      onClick={regerar}
      loading={loading}
      disabled={loading}
    >
      Gerar termo de voluntariado
    </Button>
  );
}
