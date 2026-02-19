"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/membros", label: "Membros" },
  { href: "/reembolso", label: "Declaração para Reembolso" },
  { href: "/configuracoes", label: "Configuracoes" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-black text-white shadow-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          Gestao de Membros
        </Link>
        <nav className="flex items-center gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded px-3 py-2 text-sm transition ${
                pathname === item.href ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <form action="/auth/logout" method="post" className="ml-2">
            <button type="submit" className="rounded px-3 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
              Sair
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
