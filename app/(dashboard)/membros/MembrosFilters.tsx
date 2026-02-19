"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Label from "@/components/ui/Label";

interface MembrosFiltersProps {
  cargos: string[];
}

export default function MembrosFilters({ cargos }: MembrosFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete("page");
      router.push(`/membros?${next.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border border-black/10 bg-white p-4">
      <div className="min-w-[200px] flex-1">
        <Label className="mb-1">Buscar por nome</Label>
        <Input
          placeholder="Nome do membro"
          defaultValue={searchParams.get("search") ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            const next = new URLSearchParams(searchParams.toString());
            if (v) next.set("search", v);
            else next.delete("search");
            next.delete("page");
            const timeout = (globalThis as unknown as { _searchTimeout?: ReturnType<typeof setTimeout> })._searchTimeout;
            if (timeout) clearTimeout(timeout);
            (globalThis as unknown as { _searchTimeout?: ReturnType<typeof setTimeout> })._searchTimeout = setTimeout(
              () => router.push(`/membros?${next.toString()}`),
              300
            );
          }}
        />
      </div>
      <div className="w-40">
        <Label className="mb-1">Status</Label>
        <Select
          value={searchParams.get("status") ?? ""}
          onChange={(e) => setParam("status", e.target.value)}
        >
          <option value="">Todos</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </Select>
      </div>
      <div className="w-48">
        <Label className="mb-1">Cargo</Label>
        <Select
          value={searchParams.get("cargo") ?? ""}
          onChange={(e) => setParam("cargo", e.target.value)}
        >
          <option value="">Todos</option>
          {cargos.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
